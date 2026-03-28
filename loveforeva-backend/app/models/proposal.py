"""Proposal planning models"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey, Float, Integer, Index
from datetime import datetime
import uuid

from app.core.database import Base
from app.core.types import JSONType, UUIDType


class Proposal(Base):
    """Proposal planning and execution"""
    __tablename__ = "proposals"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    couple_id = Column(UUIDType, ForeignKey("couples.id", ondelete="CASCADE"), nullable=True, index=True)
    group_id = Column(UUIDType, ForeignKey("groups.id", ondelete="CASCADE"), nullable=True, index=True)
    planner_user_id = Column(UUIDType, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    recipient_user_id = Column(UUIDType, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    # Proposal details
    title = Column(String(255), nullable=False, default="The Proposal")
    vision = Column(Text, nullable=True)  # Overall vision for the proposal

    # Planning stage
    planning_stage = Column(String(50), default="initial", nullable=False)
    # initial, planning, executing, completed, postponed

    # Proposal preferences
    proposal_type = Column(String(50), nullable=True)  # public, private, surprise, adventure, etc.
    location_preference = Column(String(100), nullable=True)  # beach, mountain, city, home, custom
    location_description = Column(Text, nullable=True)
    budget = Column(Float, nullable=True)
    currency = Column(String(3), default="USD", nullable=False)

    # Timeline
    planned_proposal_date = Column(DateTime, nullable=True)
    actual_proposal_date = Column(DateTime, nullable=True)
    proposed_in_advance_days = Column(Integer, nullable=True)

    # Ring details
    ring_details = Column(JSONType, default={}, nullable=False)
    # {"budget": 5000, "style": "classic", "metal": "white gold", "saved_rings": []}
    ring_purchase_link = Column(String(500), nullable=True)
    ring_vendor = Column(String(255), nullable=True)
    ring_cost = Column(Float, nullable=True)

    # Vendor details
    photographer_id = Column(String(255), nullable=True)
    photographer_details = Column(JSONType, default={}, nullable=False)
    venue_id = Column(String(255), nullable=True)
    venue_details = Column(JSONType, default={}, nullable=False)

    # Planning checklist
    checklist_items = Column(JSONType, default=[], nullable=False)
    # [{"task": "Buy ring", "completed": true, "due_date": "2026-01-15"}]
    completion_percentage = Column(Float, default=0, nullable=False)

    # Guest list (if applicable)
    invite_guests = Column(Boolean, default=False, nullable=False)
    guest_list = Column(JSONType, default=[], nullable=False)
    # [{"name": "John", "email": "john@email.com", "status": "invited"}]

    # Proposal outcome
    she_said_yes = Column(Boolean, nullable=True)
    said_yes_date = Column(DateTime, nullable=True)

    # Media
    proposal_photos = Column(JSONType, default=[], nullable=False)
    proposal_videos = Column(JSONType, default=[], nullable=False)
    engagement_announcement_text = Column(Text, nullable=True)

    # Post-engagement
    engagement_ring_insurance = Column(Boolean, default=False, nullable=False)
    insurance_details = Column(JSONType, default={}, nullable=False)
    engagement_photo_shoot_booked = Column(Boolean, default=False, nullable=False)

    # Reminder link
    has_reminder = Column(Boolean, default=False, nullable=False)
    reminder_id = Column(UUIDType, nullable=True)

    # Auto-adds to timeline
    auto_added_to_milestone = Column(Boolean, default=False, nullable=False)
    created_milestone_id = Column(UUIDType, ForeignKey("milestones.id", ondelete="SET NULL"), nullable=True)

    # Public sharing
    is_public = Column(Boolean, default=False, nullable=False)
    share_story = Column(Boolean, default=False, nullable=False)
    featured_proposal = Column(Boolean, default=False, nullable=False)

    # Metadata
    tags = Column(JSONType, default=[], nullable=False)
    custom_data = Column(JSONType, default={}, nullable=False)

    # Dates
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Indexes
    __table_args__ = (
        Index('idx_proposal_couple', 'couple_id'),
        Index('idx_proposal_stage', 'planning_stage'),
        Index('idx_proposal_date', 'planned_proposal_date'),
    )

    def __repr__(self):
        return f"<Proposal {self.id}>"

    @property
    def is_completed(self) -> bool:
        """Check if proposal has been executed"""
        return self.planning_stage == "completed" or self.she_said_yes is not None

    @property
    def days_until_proposal(self) -> int | None:
        """Get days until planned proposal"""
        if not self.planned_proposal_date:
            return None
        from datetime import datetime
        return (self.planned_proposal_date - datetime.utcnow()).days
