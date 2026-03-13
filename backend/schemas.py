from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    username: str
    email: EmailStr
    mobile_number: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class UserProfileBase(BaseModel):
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    preferences: Optional[dict] = {}

class UserProfileResponse(UserProfileBase):
    user_id: int
    class Config:
        from_attributes = True

class UserResponse(UserBase):
    id: int
    created_at: datetime
    search_count: int
    max_searches: int
    total_paid: int
    profile: Optional[UserProfileBase] = None

    class Config:
        from_attributes = True

class ProfileUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    mobile_number: Optional[str] = None
    full_name: Optional[str] = None
    preferences: Optional[dict] = None

class PasswordUpdate(BaseModel):
    current_password: str
    new_password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Feedback related schemas
class FeedbackBase(BaseModel):
    rating: int
    comment: str

class FeedbackCreate(FeedbackBase):
    pass

class FeedbackResponse(FeedbackBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Chat related schemas
class ChatMessageBase(BaseModel):
    role: str
    content: str
    medicine_name: Optional[str] = None

class ChatMessageCreate(ChatMessageBase):
    session_id: int

class ChatMessageResponse(ChatMessageBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class ChatSessionBase(BaseModel):
    title: Optional[str] = "New Chat"

class ChatSessionCreate(ChatSessionBase):
    pass

class ChatSessionResponse(ChatSessionBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    messages: List[ChatMessageResponse] = []

    class Config:
        from_attributes = True

class ChatHistoryResponse(ChatSessionBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Medicine-related schemas
class SimilarMedicine(BaseModel):
    id: str
    brand_name: str
    generic_name: str
    drug_class: str
    similarity: int
    shared_ingredients: List[str]
    shared_drug_class: bool
    price_min: Optional[float] = None

class MedicineRequest(BaseModel):
    name: str
    session_id: Optional[int] = None
    language: Optional[str] = "English"

class BodyImpact(BaseModel):
    area: str
    effect: str

class MedicineResponse(BaseModel):
    name: str
    what_is_it: str
    uses: List[str]
    pros: List[str]
    cons: List[str]
    side_effects: List[str]
    interactions: List[str]
    warnings: List[str]
    summary: str
    body_impact: List[BodyImpact] = []
    matched_local_id: Optional[str] = None
    similar_medicines: List[SimilarMedicine] = []
    image_url: Optional[str] = None
