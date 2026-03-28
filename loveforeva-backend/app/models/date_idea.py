"""Date idea and planning models"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey, Date, Float, Integer, Index
from datetime import datetime
import uuid

from app.core.database import Base
from app.core.types import JSONType, UUIDType


class DateIdea(Base):
    """Date ideas with detailed planning"""
    __tablename__ = "date_ideas"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    couple_id = Column(UUIDType, ForeignKey("couples.id", ondelete="CASCADE"), nullable=True, index=True)
    group_id = Column(UUIDType, ForeignKey("groups.id", ondelete="CASCADE"), nullable=True, index=True)
    created_by_user_id = Column(UUIDType, nullable=True)

    # Date details
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(100), nullable=False)  # adventure, romantic, fun, unique, budget-friendly, etc.

    # Planning
    budget_min = Column(Float, nullable=True)
    budget_max = Column(Float, nullable=True)
    estimated_cost = Column(Float, nullable=True)
    duration_minutes = Column(Integer, nullable=True)

    # Itinerary
    itinerary = Column(JSONType, default=[], nullable=False)
    # [{"step": 1, "time": "19:00", "activity": "...", "location": "...", "cost": 50}]

    # Location & Booking
    location = Column(String(255), nullable=True)
    location_lat = Column(String(20), nullable=True)
    location_lng = Column(String(20), nullable=True)
    booking_links = Column(JSONType, default=[], nullable=False)  # Affiliate links
    # [{"provider": "openTable", "url": "...", "commission": "5%"}]

    # Details
    what_to_bring = Column(JSONType, default=[], nullable=False)  # ["umbrella", "comfortable shoes"]
    tips = Column(Text, nullable=True)

    # AI Generated
    is_ai_generated = Column(Boolean, default=False, nullable=False)
    ai_model = Column(String(100), nullable=True)  # claude-3-sonnet, etc.
    ai_prompt = Column(Text, nullable=True)

    # Source
    source = Column(String(50), default="user_created", nullable=False)  # user_created, ai_generated, community

    # Reminder
    has_reminder = Column(Boolean, default=False, nullable=False)
    reminder_id = Column(UUIDType, nullable=True)

    # Community features
    likes_count = Column(Integer, default=0, nullable=False)
    shares_count = Column(Integer, default=0, nullable=False)
    is_public = Column(Boolean, default=False, nullable=False)
    is_featured = Column(Boolean, default=False, nullable=False)

    # Metadata
    tags = Column(JSONType, default=[], nullable=False)
    custom_data = Column(JSONType, default={}, nullable=False)

    # Dates
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Indexes
    __table_args__ = (
        Index('idx_date_couple', 'couple_id'),
        Index('idx_date_category', 'category'),
        Index('idx_date_public', 'is_public'),
    )

    def __repr__(self):
        return f"<DateIdea {self.id} ({self.title})>"


class DateExecution(Base):
    """Tracking of actual dates and outcomes"""
    __tablename__ = "date_executions"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    couple_id = Column(UUIDType, ForeignKey("couples.id", ondelete="CASCADE"), nullable=True, index=True)
    group_id = Column(UUIDType, ForeignKey("groups.id", ondelete="CASCADE"), nullable=True, index=True)
    date_idea_id = Column(UUIDType, ForeignKey("date_ideas.id", ondelete="SET NULL"), nullable=True)

    # Execution details
    title = Column(String(255), nullable=False)
    planned_date = Column(DateTime, nullable=True)
    actual_date = Column(DateTime, nullable=True)

    # Outcome
    status = Column(String(50), default="planned", nullable=False)  # planned, completed, cancelled, rescheduled
    rating = Column(Float, nullable=True)  # 1-5 stars
    feedback = Column(Text, nullable=True)

    # Media from the date
    photos = Column(JSONType, default=[], nullable=False)
    videos = Column(JSONType, default=[], nullable=False)

    # Actual cost
    actual_cost = Column(Float, nullable=True)

    # Auto-adds to timeline
    auto_added_to_milestone = Column(Boolean, default=False, nullable=False)
    created_milestone_id = Column(UUIDType, ForeignKey("milestones.id", ondelete="SET NULL"), nullable=True)

    # Dates
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    completed_at = Column(DateTime, nullable=True)

    # Indexes
    __table_args__ = (
        Index('idx_execution_couple', 'couple_id', 'status'),
        Index('idx_execution_date', 'actual_date'),
    )

    def __repr__(self):
        return f"<DateExecution {self.id} ({self.status})>"
