"""Gift model for Gift Lab pillar"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, JSONB, ForeignKey, Float, Integer, Index
from sqlalchemy.dialects.postgresql import UUID
from datetime import datetime
import uuid

from app.core.database import Base


class Gift(Base):
    """Gift tracking and recommendations"""
    __tablename__ = "gifts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    couple_id = Column(UUID(as_uuid=True), ForeignKey("couples.id", ondelete="CASCADE"), nullable=False, index=True)
    gifter_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    recipient_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    # Gift details
    gift_name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(100), nullable=False)  # jewelry, tech, flowers, experience, personalized, etc.

    # Occasion & Timing
    occasion = Column(String(100), nullable=False)  # birthday, anniversary, valentine's, etc.
    occasion_date = Column(DateTime, nullable=False)
    is_surprise = Column(Boolean, default=True, nullable=False)

    # Cost & Sourcing
    price = Column(Float, nullable=True)
    currency = Column(String(3), default="USD", nullable=False)
    vendor = Column(String(255), nullable=True)
    affiliate_link = Column(String(500), nullable=True)
    affiliate_commission = Column(Float, nullable=True)

    # Personalization
    is_custom = Column(Boolean, default=False, nullable=False)
    customization_details = Column(JSONB, default={}, nullable=False)
    # {"engraving": "To Sarah & Mike", "colors": ["red", "gold"]}

    # AI Suggestion
    is_ai_suggested = Column(Boolean, default=False, nullable=False)
    ai_model = Column(String(100), nullable=True)
    relevance_score = Column(Float, nullable=True)  # 0.0-1.0

    # Delivery & Status
    status = Column(String(50), default="wishlist", nullable=False)
    # wishlist, purchased, shipped, delivered, gifted
    purchase_date = Column(DateTime, nullable=True)
    delivery_date = Column(DateTime, nullable=True)
    received_date = Column(DateTime, nullable=True)

    # Reaction
    reaction_photo_url = Column(String(500), nullable=True)
    reaction_video_url = Column(String(500), nullable=True)
    recipient_feedback = Column(Text, nullable=True)
    recipient_rating = Column(Float, nullable=True)  # 1-5 stars

    # Tracking
    tracking_number = Column(String(100), nullable=True)
    order_id = Column(String(100), nullable=True)

    # Reminder link
    has_reminder = Column(Boolean, default=False, nullable=False)
    reminder_id = Column(UUID(as_uuid=True), ForeignKey("reminders.id", ondelete="SET NULL"), nullable=True)

    # Auto-adds to timeline
    auto_added_to_milestone = Column(Boolean, default=False, nullable=False)
    created_milestone_id = Column(UUID(as_uuid=True), ForeignKey("milestones.id", ondelete="SET NULL"), nullable=True)

    # Metadata
    tags = Column(JSONB, default=[], nullable=False)
    custom_data = Column(JSONB, default={}, nullable=False)

    # Dates
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Indexes
    __table_args__ = (
        Index('idx_gift_couple', 'couple_id', 'occasion_date'),
        Index('idx_gift_status', 'status'),
        Index('idx_gift_occasion', 'occasion'),
    )

    def __repr__(self):
        return f"<Gift {self.id} ({self.gift_name})>"

    @property
    def is_delivered(self) -> bool:
        """Check if gift has been delivered"""
        return self.status == "delivered"

    @property
    def is_pending(self) -> bool:
        """Check if gift is still pending"""
        return self.status in ["wishlist", "purchased", "shipped"]
