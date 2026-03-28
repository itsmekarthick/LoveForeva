"""User model"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, Integer
from datetime import datetime
import uuid

from app.core.database import Base
from app.core.types import JSONType, UUIDType


class User(Base):
    """User model"""
    __tablename__ = "users"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    first_name = Column(String(255), nullable=True)
    last_name = Column(String(255), nullable=True)
    phone = Column(String(20), nullable=True)
    avatar_url = Column(String(500), nullable=True)
    bio = Column(Text, nullable=True)
    username = Column(String(50), unique=True, nullable=True, index=True)
    is_public_profile = Column(Boolean, default=False, nullable=False)

    # Account settings
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    email_verified_at = Column(DateTime, nullable=True)

    # Push notifications
    fcm_token = Column(String(500), nullable=True)  # Firebase Cloud Messaging token
    fcm_tokens = Column(JSONType, default=list, nullable=False)  # Multiple tokens (mobile/web)

    # User preferences
    reminder_preferences = Column(JSONType, default={
        "default_lead_time_days": 7,
        "quiet_hours": {"start": "22:00", "end": "08:00"},
        "preferred_notification_time": "09:00",
        "enable_smart_suggestions": True,
        "auto_create_milestone_reminders": True,
        "auto_create_gift_reminders": True
    }, nullable=False)

    notification_settings = Column(JSONType, default={
        "push": True,
        "email": True,
        "sms": False
    }, nullable=False)

    # Metadata
    profile_complete = Column(Boolean, default=False)
    interests = Column(JSONType, default=list, nullable=False)  # User's interests
    hobbies = Column(JSONType, default=list, nullable=False)  # User's hobbies
    favorite_colors = Column(JSONType, default=list, nullable=False)
    wish_list = Column(JSONType, default=list, nullable=False)

    # Dates
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    last_login = Column(DateTime, nullable=True)
    deleted_at = Column(DateTime, nullable=True)

    def __repr__(self):
        return f"<User {self.id} ({self.email})>"

    def full_name(self) -> str:
        """Get user's full name"""
        if self.first_name and self.last_name:
            return f"{self.first_name} {self.last_name}"
        return self.first_name or self.last_name or self.email.split("@")[0]

    @property
    def initials(self) -> str:
        """Get user's initials"""
        names = self.full_name().split()
        return "".join([name[0].upper() for name in names])[:2]
