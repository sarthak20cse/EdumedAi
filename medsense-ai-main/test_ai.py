import os
import httpx
import asyncio
from dotenv import load_dotenv

load_dotenv(os.path.join("medicine-ai", "backend", ".env"))

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

async def test_openrouter():
    print(f"Testing OpenRouter with key: {OPENROUTER_API_KEY[:10]}...")
    url = "https://openrouter.ai/api/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": "deepseek/deepseek-r1:free",
        "messages": [{"role": "user", "content": "Say hello"}],
    }
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(url, headers=headers, json=payload)
            print(f"OpenRouter Status: {resp.status_code}")
            print(f"OpenRouter Response: {resp.text[:200]}")
    except Exception as e:
        print(f"OpenRouter Exception: {e}")

async def test_groq():
    print(f"Testing Groq with key: {GROQ_API_KEY[:10]}...")
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": "deepseek-r1-distill-llama-70b",
        "messages": [{"role": "user", "content": "Say hello"}],
    }
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(url, headers=headers, json=payload)
            print(f"Groq Status: {resp.status_code}")
            print(f"Groq Response: {resp.text[:200]}")
    except Exception as e:
        print(f"Groq Exception: {e}")

async def main():
    await test_openrouter()
    print("-" * 20)
    await test_groq()

if __name__ == "__main__":
    asyncio.run(main())
