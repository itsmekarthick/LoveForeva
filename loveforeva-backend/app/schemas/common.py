"""Pydantic schemas for API validation"""
from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List
from datetime import datetime
from uuid import UUID


# ===== Authentication Schemas =====

class SignUpRequest(BaseModel):
    """User registration request"""
    email: EmailStr
    password: str = Field(..., min_length=8)
    password_confirm: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None

    @field_validator("password_confirm")
    def passwords_match(cls, v, info):
        if "password" in info.data and v != info.data["password"]:
            raise ValueError("Passwords do not match")
        return v

    class Config:
        json_schema_extra = {
            "example": {
                "email": "user@example.com",
                "password": "SecurePassword123!",
                "password_confirm": "SecurePassword123!",
                "first_name": "John",
                "last_name": "Doe"
            }
        }


class SignInRequest(BaseModel):
    """User login request"""
    email: EmailStr
    password: str

    class Config:
        json_schema_extra = {
            "example": {
                "email": "user@example.com",
                "password": "SecurePassword123!"
            }
        }


class TokenResponse(BaseModel):
    """Token response after authentication"""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: "UserResponse"

    class Config:
        json_schema_extra = {
            "example": {
                "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                "token_type": "bearer",
                "expires_in": 900,
                "user": {
                    "id": "550e8400-e29b-41d4-a716-446655440000",
                    "email": "user@example.com",
                    "first_name": "John",
                    "last_name": "Doe"
                }
            }
        }


class RefreshTokenRequest(BaseModel):
    """Refresh token request"""
    refresh_token: str

    class Config:
        json_schema_extra = {
            "example": {
                "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
            }
        }


# ===== User Schemas =====

class UserResponse(BaseModel):
    """User response schema"""
    id: UUID
    email: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    is_active: bool
    is_verified: bool
    profile_complete: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "email": "user@example.com",
                "first_name": "John",
                "last_name": "Doe",
                "avatar_url": "https://example.com/avatar.jpg",
                "bio": "I love travel and photography",
                "is_active": True,
                "is_verified": True,
                "profile_complete": True,
                "created_at": "2024-01-15T10:30:00Z",
                "updated_at": "2024-01-15T10:30:00Z"
            }
        }


class UserUpdateRequest(BaseModel):
    """User update request"""
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    interests: Optional[List[str]] = None
    hobbies: Optional[List[str]] = None
    favorite_colors: Optional[List[str]] = None

    class Config:
        json_schema_extra = {
            "example": {
                "first_name": "Jane",
                "last_name": "Smith",
                "bio": "Love hiking and cooking",
                "interests": ["travel", "photography", "cooking"],
                "hobbies": ["hiking", "reading", "painting"]
            }
        }


# ===== Couple Schemas =====

class CoupleCreate(BaseModel):
    """Create couple request"""
    partner_email: EmailStr
    couple_name: Optional[str] = None
    first_date: Optional[datetime] = None
    relationship_status: str = "dating"

    class Config:
        json_schema_extra = {
            "example": {
                "partner_email": "partner@example.com",
                "couple_name": "Sarah & Mike",
                "first_date": "2023-06-15T00:00:00Z",
                "relationship_status": "dating"
            }
        }


class CoupleResponse(BaseModel):
    """Couple response schema"""
    id: UUID
    couple_name: Optional[str]
    relationship_status: str
    first_date: Optional[datetime]
    engagement_date: Optional[datetime]
    wedding_date: Optional[datetime]
    days_together: int
    years_together: float
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "550e8400-e29b-41d4-a716-446655440001",
                "couple_name": "Sarah & Mike",
                "relationship_status": "dating",
                "first_date": "2023-06-15T00:00:00Z",
                "days_together": 580,
                "years_together": 1.59,
                "created_at": "2023-06-15T10:30:00Z",
                "updated_at": "2024-01-15T10:30:00Z"
            }
        }


# ===== Error Schemas =====

class ErrorResponse(BaseModel):
    """Standard error response"""
    detail: str
    status_code: int = 400

    class Config:
        json_schema_extra = {
            "example": {
                "detail": "Invalid request",
                "status_code": 400
            }
        }


# Re-use forward references
TokenResponse.model_rebuild()
