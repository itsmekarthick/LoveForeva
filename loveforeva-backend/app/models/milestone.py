"""Milestone model for Timeline pillar"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey, Date, Integer, Index
from sqlalchemy.dialects.postgresql import  ARRAY
from datetime import datetime
import uuid

from app.core.database import Base
from app.core.types import JSONType, UUIDType


class Milestone(Base):
    """Milestones and memories in the relationship timeline"""
    __tablename__ = "milestones"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    couple_id = Column(UUIDType, ForeignKey("couples.id", ondelete="CASCADE"), nullable=True, index=True)
    group_id = Column(UUIDType, ForeignKey("groups.id", ondelete="CASCADE"), nullable=True, index=True)
    created_by_user_id = Column(UUIDType, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    # Milestone details
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    milestone_type = Column(String(50), nullable=False)  # first_date, anniversary, engagement, marriage, custom, etc.
    category = Column(String(100), nullable=True)  # For custom categorization

    # Date & Location
    milestone_date = Column(Date, nullable=False, index=True)
    location = Column(String(255), nullable=True)
    location_lat = Column(String(20), nullable=True)
    location_lng = Column(String(20), nullable=True)

    # Media
    photos = Column(JSONType, default=[], nullable=False)  # Array of photo URLs
    videos = Column(JSONType, default=[], nullable=False)  # Array of video URLs
    photo_count = Column(Integer, default=0, nullable=False)

    # Engagement
    notes = Column(Text, nullable=True)
    emoji_reactions = Column(JSONType, default={}, nullable=False)  # {"👍": 2, "❤️": 5}
    reaction_count = Column(Integer, default=0, nullable=False)

    # Visibility
    is_public = Column(Boolean, default=False, nullable=False)
    is_featured = Column(Boolean, default=False, nullable=False)
    is_shared = Column(Boolean, default=False, nullable=False)

    # Reminder link
    has_reminder = Column(Boolean, default=False, nullable=False)
    reminder_id = Column(UUIDType, nullable=True)

    # Metadata
    tags = Column(JSONType, default=[], nullable=False)
    custom_data = Column(JSONType, default={}, nullable=False)

    # Dates
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Indexes
    __table_args__ = (
        Index('idx_milestone_couple', 'couple_id', 'milestone_date'),
        Index('idx_milestone_type', 'milestone_type'),
        Index('idx_milestone_public', 'is_public'),
    )

    def __repr__(self):
        return f"<Milestone {self.id} ({self.title})>"

    @property
    def anniversary_years(self) -> int | None:
        """Get anniversary year number if applicable"""
        if self.milestone_type == "anniversary":
            # This would need couple's first_date to calculate
            return None
        return None
