"""Couple model"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey, Index, Integer
from sqlalchemy.dialects.postgresql import ARRAY
from datetime import datetime
import uuid

from app.core.database import Base
from app.core.types import JSONType, UUIDType


class Couple(Base):
    """Couple model - represents a relationship between two users"""
    __tablename__ = "couples"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)

    # User IDs - both must be unique
    user1_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    user2_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    # Couple information
    couple_name = Column(String(255), nullable=True)  # Couple nickname (e.g., "Sarah & Mike")
    relationship_status = Column(String(50), default="dating", nullable=False)  # dating, engaged, married, etc.
    first_date = Column(DateTime, nullable=True)  # When the couple started dating
    engagement_date = Column(DateTime, nullable=True)  # When engagement happened
    wedding_date = Column(DateTime, nullable=True)  # When married

    # Couple preferences
    currency = Column(String(3), default="USD", nullable=False)
    timezone = Column(String(50), default="UTC", nullable=False)
    language = Column(String(10), default="en", nullable=False)

    # Budget tracking
    monthly_budget = Column(JSONType, default={
        "dates": 200,
        "gifts": 150,
        "experiences": 300,
        "proposal": 0
    }, nullable=False)

    # Auto-reminder settings
    auto_reminder_settings = Column(JSONType, default={
        "anniversary_reminder": True,
        "monthiversary_reminder": False,
        "birthday_reminders": True,
        "gift_occasion_reminders": True,
        "date_night_reminders": True
    }, nullable=False)

    # Partner profiles (stores info about each other)
    user1_profile = Column(JSONType, default={}, nullable=False)  # Info user2 shared about themselves
    user2_profile = Column(JSONType, default={}, nullable=False)  # Info user1 shared about themselves

    # Shared settings
    is_private = Column(Boolean, default=True, nullable=False)  # Private to couple or share publicly
    allow_public_timeline = Column(Boolean, default=False, nullable=False)
    allow_public_milestones = Column(Boolean, default=False, nullable=False)
    allow_proposal_sharing = Column(Boolean, default=True, nullable=False)  # Share proposal if happens

    # Relationship stats
    total_dates = Column(Integer, default=0, nullable=False)
    total_gifts_exchanged = Column(Integer, default=0, nullable=False)
    longest_date_streak = Column(Integer, default=0, nullable=False)  # Days

    # Couple preferences
    preferred_date_frequency_days = Column(Integer, default=7, nullable=False)  # Preferred gap between dates
    preferred_anniversary_celebration = Column(String(100), default="gift_and_dinner", nullable=False)

    # Dates
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    deleted_at = Column(DateTime, nullable=True)

    # Indexes
    __table_args__ = (
        Index('idx_couple_users', 'user1_id', 'user2_id', unique=True),
        Index('idx_couple_status', 'relationship_status'),
        Index('idx_couple_first_date', 'first_date'),
    )

    def __repr__(self):
        return f"<Couple {self.id}>"

    @property
    def days_together(self) -> int:
        """Get number of days couple has been together"""
        if not self.first_date:
            return 0
        return (datetime.utcnow() - self.first_date).days

    @property
    def years_together(self) -> float:
        """Get number of years couple has been together"""
        return self.days_together / 365.25
