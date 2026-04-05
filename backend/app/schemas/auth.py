from pydantic import BaseModel, EmailStr
from typing import Optional
from app.models.enums import UserRole

class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role: UserRole = UserRole.USER
    experience_years: Optional[int] = None
    bio: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: UserRole
    experience_years: Optional[int] = None
    bio: Optional[str] = None
    created_at: str

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    user: UserResponse
    token: str
