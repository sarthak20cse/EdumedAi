from __future__ import annotations

import asyncio
import json
import os
import re
import logging
import random
import time
from typing import List, Set, Optional, Dict

import httpx
from bs4 import BeautifulSoup
from dotenv import load_dotenv

# Load env variables at the very beginning to ensure SECRET_KEY etc. are set
load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

from duckduckgo_search import DDGS
from duckduckgo_search.exceptions import RatelimitException
from fastapi import FastAPI, HTTPException, Depends, status, Request, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field, ValidationError
from sqlalchemy.orm import Session
from sqlalchemy import func
from google.oauth2 import id_token
from google.auth.transport import requests

import models, schemas, auth, database

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Search Results Cache (In-memory for dev)
SEARCH_CACHE: Dict[str, Dict] = {}
CACHE_TTL = 3600  # 1 hour

# Create tables if they don't exist
models.Base.metadata.create_all(bind=database.engine)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

if not OPENROUTER_API_KEY:
    raise RuntimeError("OPENROUTER_API_KEY is not set. Add it to a .env file.")

# OpenRouter Configuration
OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions"
# Using the model requested by the user
MODEL_NAME = "deepseek/deepseek-r1:free"

# Groq Configuration for Fallback & Whisper
GROQ_AUDIO_URL = "https://api.groq.com/openai/v1/audio/transcriptions"
GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions"
WHISPER_MODEL = "whisper-large-v3-turbo"
GROQ_FALLBACK_MODEL = "llama-3.3-70b-versatile"

MAX_FETCH_CHARS = 8000  # Reduced to prevent context overflow
MAX_RESULTS = 3
CONTEXT_MAX_CHARS = 4000


app = FastAPI(title="Local Medicine Info AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


MEDICINE_DB: List[schemas.LocalMedicine] = []


def _normalize(text: str) -> str:
    return "".join(ch.lower() if ch.isalnum() or ch.isspace() else " " for ch in text).strip()


def _ingredient_set(med: schemas.LocalMedicine) -> Set[str]:
    return { _normalize(ing) for ing in med.composition if ing.strip() }


def _token_set(text: str) -> Set[str]:
    return {tok for tok in _normalize(text).split() if tok}


def _get_medicine_by_id(medicine_id: str) -> schemas.LocalMedicine | None:
    for med in MEDICINE_DB:
        if med.id == medicine_id:
            return med
    return None


def _match_medicine_by_name(name: str) -> schemas.LocalMedicine | None:
    target = _normalize(name)
    if not target:
        return None

    for med in MEDICINE_DB:
        if target == _normalize(med.id):
            return med

    for med in MEDICINE_DB:
        if target in _normalize(med.brand_name) or target in _normalize(med.generic_name):
            return med

    for med in MEDICINE_DB:
        if _normalize(med.brand_name) in target or _normalize(med.generic_name) in target:
            return med

    return None


def _ingredient_similarity(a: schemas.LocalMedicine, b: schemas.LocalMedicine):
    set_a = _ingredient_set(a)
    set_b = _ingredient_set(b)
    shared = [ing for ing in set_a if ing in set_b]
    union_size = len(set_a.union(set_b))
    score = 0.0 if union_size == 0 else (len(shared) / union_size) * 100
    return score, shared


def _price_min(med: schemas.LocalMedicine) -> float | None:
    in_stock_prices = [p.price for p in med.prices if p.in_stock]
    if in_stock_prices:
        return min(in_stock_prices)
    if med.prices:
        return min(p.price for p in med.prices)
    return None


def get_similar_medicines(medicine_id: str, limit: int = 6) -> List[schemas.SimilarMedicine]:
    target = _get_medicine_by_id(medicine_id)
    if not target:
        return []

    results: List[schemas.SimilarMedicine] = []
    target_class = _normalize(target.drug_class)
    target_class_tokens = _token_set(target.drug_class)
    target_generic = _normalize(target.generic_name)

    for med in MEDICINE_DB:
        if med.id == target.id:
            continue

        ingredient_score, shared = _ingredient_similarity(target, med)
        med_class_norm = _normalize(med.drug_class)
        same_class = target_class == med_class_norm
        class_tokens = _token_set(med.drug_class)
        shared_class_tokens = len(target_class_tokens.intersection(class_tokens))
        class_union = len(target_class_tokens.union(class_tokens)) or 1
        class_score = (shared_class_tokens / class_union) * 100

        generic = _normalize(med.generic_name)
        generic_match = 0
        if target_generic and generic:
            if target_generic == generic:
                generic_match = 20
            elif target_generic in generic or generic in target_generic:
                generic_match = 10

        blended = (ingredient_score * 0.6) + (class_score * 0.3) + generic_match
        similarity = min(100, max(1, round(blended if blended > 0 else (10 if same_class else 0))))

        results.append(
            schemas.SimilarMedicine(
                id=med.id,
                brand_name=med.brand_name,
                generic_name=med.generic_name,
                drug_class=med.drug_class,
                similarity=similarity,
                shared_ingredients=shared,
                shared_drug_class=same_class,
                price_min=_price_min(med),
            )
        )

    results.sort(key=lambda x: x.similarity, reverse=True)
    return results[:limit]


def scrape_text_from_html(html: str) -> str:
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup(["script", "style", "noscript", "header", "footer"]):
        tag.decompose()
    text = " ".join(s.strip() for s in soup.get_text(" ").split())
    return text[:MAX_FETCH_CHARS]


async def search_duckduckgo(query: str) -> List[str]:
    urls: List[str] = []
    attempts = [
        {"backend": "lite", "min_sleep": 2.0, "max_sleep": 4.0},
        {"backend": "api", "min_sleep": 3.0, "max_sleep": 6.0},
    ]

    for idx, attempt in enumerate(attempts):
        try:
            sleep_time = random.uniform(attempt["min_sleep"], attempt["max_sleep"])
            if idx > 0:
                await asyncio.sleep(sleep_time)

            with DDGS() as ddgs:
                results = list(ddgs.text(query, max_results=5, backend=attempt["backend"]))
                for result in results:
                    href = result.get("href")
                    if href and href not in urls:
                        urls.append(href)
                    if len(urls) >= MAX_RESULTS:
                        break
            if urls:
                break
        except Exception:
            continue
    return urls

async def get_medicine_image(medicine_name: str) -> str:
    """Find a professional image URL for the medicine."""
    try:
        query = f"{medicine_name} medicine product image"
        with DDGS() as ddgs:
            results = list(ddgs.images(query, max_results=1))
            if results:
                return results[0].get("image") or ""
    except:
        pass
    return f"https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=500&auto=format&fit=crop"

async def fetch_urls(urls: List[str]) -> List[str]:
    texts: List[str] = []
    timeout = httpx.Timeout(15.0, connect=5.0)
    async with httpx.AsyncClient(timeout=timeout, follow_redirects=True) as client:
        for url in urls:
            try:
                resp = await client.get(url)
                if resp.status_code < 400:
                    texts.append(scrape_text_from_html(resp.text))
            except Exception:
                continue
    return texts


def build_prompt(name: str, context: str, language: str = "English") -> str:
    return (
        f"You are a clinical pharmacist providing a detailed medical report for '{name}'."
        f" Use the context provided to answer in {language}."
        f"\n\nSTRICT RULES:"
        f"\n1. RETURN ONLY VALID JSON."
        f"\n2. Focus exclusively on '{name}'."
        f"\n3. Section requirements:"
        f"\n   - uses: 5 detailed items."
        f"\n   - side_effects: 5 items."
        f"\n   - body_impact: list of objects with 'area' and 'effect'."
        f"\n   - similar_medicines: list of objects with full data."
        f"\n\nCONTEXT:\n{context[:CONTEXT_MAX_CHARS]}"
    )


async def generate_ai_response(name: str, context: str, language: str = "English") -> schemas.MedicineResponse:
    # 1. Try OpenRouter (User Primary Choice)
    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://medsense.ai",
        "X-Title": "MedSense AI",
    }
    payload = {
        "model": MODEL_NAME,
        "messages": [
            {
                "role": "system",
                "content": (
                    f"You are a medical data server. Return ONLY JSON matching this structure: "
                    f"{{ 'name': '...', 'what_is_it': '...', 'uses': [], 'pros': [], 'cons': [], 'side_effects': [], "
                    f"'interactions': [], 'warnings': [], 'summary': '...', 'body_impact': [{{'area': '...', 'effect': '...'}}], "
                    f"'similar_medicines': [{{'id': '...', 'brand_name': '...', 'generic_name': '...', 'drug_class': '...', 'similarity': 90, 'shared_ingredients': [], 'shared_drug_class': true}}] }} "
                    f"All text must be in {language}."
                ),
            },
            {"role": "user", "content": build_prompt(name, context, language)},
        ],
        "temperature": 0.2,
        "response_format": {"type": "json_object"},
    }

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            resp = await client.post(OPENROUTER_API_URL, headers=headers, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                return _process_ai_data(data, language)
            else:
                logger.warning(f"OpenRouter Failed (Status {resp.status_code}): {resp.text}")
    except Exception as exc:
        logger.error(f"OpenRouter Error: {exc}")

    # 2. Try Groq (Fallback using the second API key)
    if GROQ_API_KEY:
        logger.info("Switching to Groq fallback...")
        groq_headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json",
        }
        groq_payload = {
            "model": GROQ_FALLBACK_MODEL,
            "messages": payload["messages"],
            "temperature": 0.2,
            "response_format": {"type": "json_object"},
        }
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                resp = await client.post(GROQ_CHAT_URL, headers=groq_headers, json=groq_payload)
                if resp.status_code == 200:
                    data = resp.json()
                    return _process_ai_data(data, language)
                else:
                    logger.error(f"Groq Fallback Failed: {resp.text}")
        except Exception as exc:
            logger.error(f"Groq Fallback Error: {exc}")

    raise HTTPException(status_code=502, detail="Medical AI services currently overloaded. Please try again in 30 seconds.")


def _process_ai_data(data: dict, language: str) -> schemas.MedicineResponse:
    try:
        content = data["choices"][0]["message"]["content"]
        # Handle cases where model might return markdown
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()
            
        parsed = json.loads(content)
        
        # Resilient parsing
        parsed["body_impact"] = [
            {"area": str(i.get("area", "General")), "effect": str(i.get("effect", ""))}
            if isinstance(i, dict) else {"area": "General", "effect": str(i)}
            for i in parsed.get("body_impact", [])
        ]
        
        parsed["similar_medicines"] = [
            {
                "id": str(i.get("id") or i.get("brand_name", "").lower().replace(" ", "-") or os.urandom(2).hex()),
                "brand_name": str(i.get("brand_name") or "Similar"),
                "generic_name": str(i.get("generic_name") or ""),
                "drug_class": str(i.get("drug_class") or "Similar"),
                "similarity": int(i.get("similarity") or 80),
                "shared_ingredients": list(i.get("shared_ingredients") or []),
                "shared_drug_class": bool(i.get("shared_drug_class") or False)
            }
            for i in parsed.get("similar_medicines", []) if isinstance(i, dict)
        ]

        return schemas.MedicineResponse(**parsed)
    except Exception as exc:
        logger.error(f"Parsing Failure: {exc}")
        raise HTTPException(status_code=500, detail="AI data malformed")


def _parse_json_content(content: str) -> dict:
    try:
        return json.loads(content)
    except:
        return {}


@app.post("/api/audio/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    if not GROQ_API_KEY:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY not configured")
    
    try:
        # Read file content
        content = await file.read()
        filename = file.filename or "audio.webm"
        
        # Prepare the request to Groq
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
        }
        
        files = {
            "file": (filename, content, file.content_type or "audio/webm"),
            "model": (None, WHISPER_MODEL),
        }
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(GROQ_AUDIO_URL, headers=headers, files=files)
            resp.raise_for_status()
            return resp.json()
            
    except Exception as e:
        logger.error(f"Transcription error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/medicine", response_model=schemas.MedicineResponse)
async def analyze_medicine(payload: schemas.MedicineRequest, db: Session = Depends(database.get_db), current_user: Optional[models.User] = Depends(auth.get_current_user_optional)) -> schemas.MedicineResponse:
    medicine_name = re.sub(r'^\d{10,}\s*', '', payload.name.strip())
    target_language = payload.language or "English"
    
    if not medicine_name:
        raise HTTPException(status_code=400, detail="Name required")

    # Check search limit if user is logged in
    if current_user:
        if current_user.search_count >= current_user.max_searches:
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED, 
                detail="Search limit reached. Please pay to get 10 more searches."
            )

    cache_key = f"{_normalize(medicine_name)}_{target_language}"
    if cache_key in SEARCH_CACHE:
        entry = SEARCH_CACHE[cache_key]
        if time.time() - entry["timestamp"] < CACHE_TTL:
            combined_context = "\n\n".join(entry["texts"])
            ai_response = await generate_ai_response(medicine_name, combined_context, target_language)
            ai_response.image_url = await get_medicine_image(medicine_name)
            
            # Increment search count on successful AI response
            if current_user:
                current_user.search_count += 1
                db.commit()
                
            return ai_response

    matched = _match_medicine_by_name(medicine_name)
    search_query = f'"{medicine_name}" pharmacology official uses side effects'
    urls = await search_duckduckgo(search_query)
    
    if not urls:
        urls = await search_duckduckgo(f'"{medicine_name}" drug information')

    if not urls:
        raise HTTPException(status_code=404, detail="Medicine not found in global database")

    texts = await fetch_urls(urls)
    if not texts:
        raise HTTPException(status_code=502, detail="Source data unavailable")

    SEARCH_CACHE[cache_key] = {"timestamp": time.time(), "texts": texts}
    
    combined_context = "\n\n".join(texts)
    ai_response = await generate_ai_response(medicine_name, combined_context, target_language)
    ai_response.image_url = await get_medicine_image(medicine_name)

    if matched:
        ai_response.matched_local_id = matched.id
        db_similar = get_similar_medicines(matched.id)
        if db_similar:
            ai_response.similar_medicines = db_similar
    
    if current_user:
        # Increment search count
        current_user.search_count += 1
        
        session_id = payload.session_id
        if not session_id:
            db_session = models.ChatSession(user_id=current_user.id, title=f"Search: {medicine_name}")
            db.add(db_session)
            db.commit()
            db.refresh(db_session)
            session_id = db_session.id
        
        user_msg = models.ChatMessage(session_id=session_id, role="user", content=f"Search: {medicine_name}", medicine_name=medicine_name)
        assistant_msg = models.ChatMessage(session_id=session_id, role="assistant", content=ai_response.summary, medicine_name=medicine_name)
        db.add(user_msg)
        db.add(assistant_msg)
        
        db_session = db.query(models.ChatSession).filter(models.ChatSession.id == session_id).first()
        if db_session:
            db_session.title = f"About {medicine_name}"
            db_session.updated_at = func.now()
        db.commit()

    return ai_response

@app.post("/api/payment/mock")
def mock_payment(current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    # Add 10 searches for 10 rupees
    current_user.max_searches += 10
    current_user.total_paid += 10
    db.commit()
    db.refresh(current_user)
    return {"message": "Payment successful! 10 searches added.", "max_searches": current_user.max_searches}


@app.get("/api/medicine/{medicine_id}/similar", response_model=List[schemas.SimilarMedicine])
async def similar_medicines(medicine_id: str) -> List[schemas.SimilarMedicine]:
    results = get_similar_medicines(medicine_id)
    return results


# --- Chat History Routes ---

@app.post("/api/chat/sessions", response_model=schemas.ChatSessionResponse)
def create_chat_session(session: schemas.ChatSessionCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_session = models.ChatSession(user_id=current_user.id, title=session.title)
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    return db_session

@app.get("/api/chat/sessions", response_model=List[schemas.ChatHistoryResponse])
def list_chat_sessions(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.ChatSession).filter(models.ChatSession.user_id == current_user.id).order_by(models.ChatSession.updated_at.desc()).all()

@app.get("/api/chat/sessions/{session_id}", response_model=schemas.ChatSessionResponse)
def get_chat_session(session_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_session = db.query(models.ChatSession).filter(models.ChatSession.id == session_id, models.ChatSession.user_id == current_user.id).first()
    if not db_session:
        raise HTTPException(status_code=404, detail="Chat session not found")
    return db_session

@app.post("/api/chat/messages", response_model=schemas.ChatMessageResponse)
def create_chat_message(message: schemas.ChatMessageCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Verify session belongs to user
    db_session = db.query(models.ChatSession).filter(models.ChatSession.id == message.session_id, models.ChatSession.user_id == current_user.id).first()
    if not db_session:
        raise HTTPException(status_code=404, detail="Chat session not found")
    
    db_message = models.ChatMessage(**message.dict())
    db.add(db_message)
    # Update session's updated_at
    db_session.updated_at = func.now()
    db.commit()
    db.refresh(db_message)
    return db_message


# --- Auth Routes ---
@app.post("/api/auth/register", response_model=schemas.UserResponse)
def register_user(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    db_user = auth.get_user_by_username(db, username=user.username)
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    db_email = auth.get_user_by_email(db, email=user.email)
    if db_email:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(username=user.username, email=user.email, hashed_password=hashed_password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    # Create profile
    db_profile = models.UserProfile(user_id=db_user.id, full_name=user.username)
    db.add(db_profile)
    db.commit()
    
    return db_user

@app.post("/api/auth/login", response_model=schemas.Token)
def login_for_access_token(form_data: schemas.UserLogin, db: Session = Depends(database.get_db)):
    user = auth.get_user_by_username(db, username=form_data.username)
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = auth.create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/auth/profile", response_model=schemas.UserResponse)
def read_users_me(current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    # Ensure profile exists
    if not current_user.profile:
        db_profile = models.UserProfile(user_id=current_user.id, full_name=current_user.username)
        db.add(db_profile)
        db.commit()
        db.refresh(current_user)
    return current_user

@app.patch("/api/auth/profile", response_model=schemas.UserResponse)
def update_profile(payload: schemas.ProfileUpdate, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    if payload.username:
        # Check if username already exists
        existing_user = db.query(models.User).filter(models.User.username == payload.username, models.User.id != current_user.id).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="Username already taken")
        current_user.username = payload.username
    
    if payload.email:
        existing_user = db.query(models.User).filter(models.User.email == payload.email, models.User.id != current_user.id).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already taken")
        current_user.email = payload.email
        
    if not current_user.profile:
        current_user.profile = models.UserProfile(user_id=current_user.id)
        
    if payload.full_name is not None:
        current_user.profile.full_name = payload.full_name
        
    if payload.preferences is not None:
        current_user.profile.preferences = payload.preferences
        
    db.commit()
    db.refresh(current_user)
    return current_user

@app.post("/api/auth/password", status_code=status.HTTP_200_OK)
def update_password(payload: schemas.PasswordUpdate, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    if not auth.verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect current password")
    
    current_user.hashed_password = auth.get_password_hash(payload.new_password)
    db.commit()
    return {"message": "Password updated successfully"}

@app.post("/api/auth/avatar")
async def upload_avatar(file: UploadFile = File(...), current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    avatar_url = f"https://api.dicebear.com/7.x/avataaars/svg?seed={current_user.username}_{os.urandom(2).hex()}"
    
    if not current_user.profile:
        current_user.profile = models.UserProfile(user_id=current_user.id)
        
    current_user.profile.avatar_url = avatar_url
    db.commit()
    return {"avatar_url": avatar_url}

@app.post("/api/auth/google", response_model=schemas.Token)
def login_google(token_data: dict, db: Session = Depends(database.get_db)):
    email = token_data.get("email")
    username = token_data.get("name", email.split('@')[0])
    
    if not email:
        raise HTTPException(status_code=400, detail="Invalid Google token data")

    user = auth.get_user_by_email(db, email=email)
    if not user:
        hashed_password = auth.get_password_hash(os.urandom(24).hex())
        user = models.User(username=username, email=email, hashed_password=hashed_password)
        db.add(user)
        try:
            db.commit()
        except:
            db.rollback()
            user.username = f"{username}_{os.urandom(2).hex()}"
            db.add(user)
            db.commit()
        db.refresh(user)
        
        db_profile = models.UserProfile(user_id=user.id, full_name=username)
        db.add(db_profile)
        db.commit()
    
    access_token = auth.create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/api/auth/forgot-password")
def forgot_password(payload: schemas.ForgotPasswordRequest):
    return {"message": "If that email is in our system, we have sent a password recovery link."}

# SPA routing: Serve index.html for any frontend route
# Mount static assets if the dist directory exists
dist_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "dist")
if os.path.exists(os.path.join(dist_path, "assets")):
    app.mount("/assets", StaticFiles(directory=os.path.join(dist_path, "assets")), name="assets")
if os.path.exists(os.path.join(dist_path, "vite.svg")):
    app.mount("/vite.svg", StaticFiles(directory=dist_path, html=True), name="vite_svg")

@app.get("/{full_path:path}")
async def serve_spa(request: Request, full_path: str):
    if full_path.startswith("api") or full_path.startswith("docs") or full_path.startswith("redoc") or full_path.startswith("openapi.json"):
        raise HTTPException(status_code=404)
    
    # Check if the requested file exists in dist
    file_path = os.path.join(dist_path, full_path)
    if os.path.isfile(file_path):
        return FileResponse(file_path)

    # Otherwise, serve index.html for SPA routing
    index_path = os.path.join(dist_path, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)

    return {"message": "SPA Route (Frontend build not found)", "path": full_path}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
