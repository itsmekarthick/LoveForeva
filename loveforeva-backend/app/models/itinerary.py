"""Itinerary models - multi-day, group-aware trip/activity planning"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey, Float, Integer, Index, Date
from datetime import datetime
import uuid

from app.core.database import Base
from app.core.types import JSONType, UUIDType


class Itinerary(Base):
    """Generalized itinerary/plan - replaces DateIdea for multi-group, multi-day support"""
    __tablename__ = "itineraries"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    group_id = Column(UUIDType, ForeignKey("groups.id", ondelete="CASCADE"), nullable=False, index=True)
    created_by_user_id = Column(UUIDType, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    # Details
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(100), nullable=False)  # date_night, trip, adventure, food_tour, group_hangout, custom
    itinerary_type = Column(String(50), default="single_day", nullable=False)  # single_day, multi_day

    # Budget
    budget_min = Column(Float, nullable=True)
    budget_max = Column(Float, nullable=True)
    estimated_cost = Column(Float, nullable=True)
    currency = Column(String(3), default="USD", nullable=False)

    # Duration
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    duration_minutes = Column(Integer, nullable=True)

    # Location
    location = Column(String(255), nullable=True)
    location_lat = Column(String(20), nullable=True)
    location_lng = Column(String(20), nullable=True)

    # AI
    is_ai_generated = Column(Boolean, default=False, nullable=False)
    ai_model = Column(String(100), nullable=True)
    ai_prompt = Column(Text, nullable=True)
    source = Column(String(50), default="user_created", nullable=False)

    # Community
    is_public = Column(Boolean, default=False, nullable=False)
    is_featured = Column(Boolean, default=False, nullable=False)
    likes_count = Column(Integer, default=0, nullable=False)
    shares_count = Column(Integer, default=0, nullable=False)

    # Status
    status = Column(String(50), default="draft", nullable=False)  # draft, planned, in_progress, completed, cancelled

    # Metadata
    tags = Column(JSONType, default=[], nullable=False)
    what_to_bring = Column(JSONType, default=[], nullable=False)
    tips = Column(Text, nullable=True)
    booking_links = Column(JSONType, default=[], nullable=False)

    # Dates
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    __table_args__ = (
        Index('idx_itinerary_group', 'group_id', 'status'),
        Index('idx_itinerary_public', 'is_public', 'created_at'),
    )

    def __repr__(self):
        return f"<Itinerary {self.id} ({self.title})>"


class ItineraryDay(Base):
    """Day within a multi-day itinerary"""
    __tablename__ = "itinerary_days"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    itinerary_id = Column(UUIDType, ForeignKey("itineraries.id", ondelete="CASCADE"), nullable=False, index=True)

    day_number = Column(Integer, nullable=False)
    date = Column(Date, nullable=True)
    title = Column(String(255), nullable=True)
    notes = Column(Text, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    __table_args__ = (
        Index('idx_iday_itinerary', 'itinerary_id', 'day_number'),
    )

    def __repr__(self):
        return f"<ItineraryDay {self.id} (day {self.day_number})>"


class ItineraryActivity(Base):
    """Individual activity/step within an itinerary day"""
    __tablename__ = "itinerary_activities"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    itinerary_id = Column(UUIDType, ForeignKey("itineraries.id", ondelete="CASCADE"), nullable=False, index=True)
    day_id = Column(UUIDType, ForeignKey("itinerary_days.id", ondelete="CASCADE"), nullable=True)

    step_number = Column(Integer, nullable=False)
    time = Column(String(10), nullable=True)
    activity = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    location = Column(String(255), nullable=True)
    location_lat = Column(String(20), nullable=True)
    location_lng = Column(String(20), nullable=True)
    estimated_cost = Column(Float, nullable=True)
    duration_minutes = Column(Integer, nullable=True)
    booking_url = Column(String(500), nullable=True)
    notes = Column(Text, nullable=True)

    # Group voting
    votes = Column(JSONType, default={}, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    __table_args__ = (
        Index('idx_iact_itinerary', 'itinerary_id', 'step_number'),
    )

    def __repr__(self):
        return f"<ItineraryActivity {self.id} ({self.activity})>"


class ItineraryExecution(Base):
    """Execution tracking for itineraries"""
    __tablename__ = "itinerary_executions"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    itinerary_id = Column(UUIDType, ForeignKey("itineraries.id", ondelete="SET NULL"), nullable=True)
    group_id = Column(UUIDType, ForeignKey("groups.id", ondelete="CASCADE"), nullable=False, index=True)

    title = Column(String(255), nullable=False)
    planned_date = Column(DateTime, nullable=True)
    actual_date = Column(DateTime, nullable=True)
    status = Column(String(50), default="planned", nullable=False)

    rating = Column(Float, nullable=True)
    feedback = Column(Text, nullable=True)
    photos = Column(JSONType, default=[], nullable=False)
    actual_cost = Column(Float, nullable=True)

    auto_added_to_milestone = Column(Boolean, default=False, nullable=False)
    created_milestone_id = Column(UUIDType, ForeignKey("milestones.id", ondelete="SET NULL"), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    completed_at = Column(DateTime, nullable=True)

    __table_args__ = (
        Index('idx_iexec_group', 'group_id', 'status'),
    )

    def __repr__(self):
        return f"<ItineraryExecution {self.id} ({self.status})>"
