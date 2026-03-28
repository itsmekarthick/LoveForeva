"""Pydantic schemas for Group API"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID


# ===== Group Schemas =====

class GroupCreate(BaseModel):
    """Create group request"""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    group_type: str = Field(..., pattern="^(couple|trip|friends|family|custom)$")
    avatar_url: Optional[str] = None
    cover_image_url: Optional[str] = None

    # Couple-specific
    relationship_status: Optional[str] = None
    first_date: Optional[datetime] = None

    # Trip-specific
    trip_destination: Optional[str] = None
    trip_start_date: Optional[datetime] = None
    trip_end_date: Optional[datetime] = None

    # Preferences
    currency: str = "USD"
    timezone: str = "UTC"
    is_private: bool = True


class GroupUpdate(BaseModel):
    """Update group request"""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    avatar_url: Optional[str] = None
    cover_image_url: Optional[str] = None
    relationship_status: Optional[str] = None
    first_date: Optional[datetime] = None
    trip_destination: Optional[str] = None
    trip_start_date: Optional[datetime] = None
    trip_end_date: Optional[datetime] = None
    currency: Optional[str] = None
    timezone: Optional[str] = None
    is_private: Optional[bool] = None
    allow_public_posts: Optional[bool] = None


class MemberResponse(BaseModel):
    """Group member response"""
    id: UUID
    group_id: UUID
    user_id: UUID
    role: str
    nickname: Optional[str] = None
    status: str
    joined_at: Optional[datetime] = None
    # User info (populated from join)
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None
    avatar_url: Optional[str] = None

    class Config:
        from_attributes = True


class GroupResponse(BaseModel):
    """Group response schema"""
    id: UUID
    name: str
    description: Optional[str] = None
    group_type: str
    avatar_url: Optional[str] = None
    cover_image_url: Optional[str] = None

    # Couple-specific
    relationship_status: Optional[str] = None
    first_date: Optional[datetime] = None
    engagement_date: Optional[datetime] = None
    wedding_date: Optional[datetime] = None
    days_together: Optional[int] = None
    years_together: Optional[float] = None

    # Trip-specific
    trip_destination: Optional[str] = None
    trip_start_date: Optional[datetime] = None
    trip_end_date: Optional[datetime] = None

    # Preferences
    currency: str = "USD"
    timezone: str = "UTC"
    is_private: bool = True
    allow_public_posts: bool = False

    # Stats
    member_count: int = 0

    # Members (optional, populated on detail view)
    members: Optional[List[MemberResponse]] = None

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class GroupListResponse(BaseModel):
    """Lightweight group for list views"""
    id: UUID
    name: str
    group_type: str
    avatar_url: Optional[str] = None
    cover_image_url: Optional[str] = None
    member_count: int = 0
    is_private: bool = True
    created_at: datetime

    class Config:
        from_attributes = True


class InviteMemberRequest(BaseModel):
    """Invite a member to a group"""
    email: Optional[EmailStr] = None
    user_id: Optional[UUID] = None
    role: str = "member"

    class Config:
        json_schema_extra = {
            "example": {
                "email": "friend@example.com",
                "role": "member"
            }
        }


class UpdateMemberRoleRequest(BaseModel):
    """Update a member's role"""
    role: str = Field(..., pattern="^(admin|member)$")
