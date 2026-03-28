"""Group and GroupMember models - replaces Couple for universal group support"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey, Integer, Index, Float
from datetime import datetime
import uuid

from app.core.database import Base
from app.core.types import JSONType, UUIDType


class Group(Base):
    """Universal group model - couples, trip groups, friend groups, family, etc."""
    __tablename__ = "groups"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)

    # Group metadata
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    group_type = Column(String(50), nullable=False)  # couple, trip, friends, family, custom
    avatar_url = Column(String(500), nullable=True)
    cover_image_url = Column(String(500), nullable=True)

    # Couple-specific fields (nullable for non-couple groups)
    relationship_status = Column(String(50), nullable=True)  # dating, engaged, married
    first_date = Column(DateTime, nullable=True)
    engagement_date = Column(DateTime, nullable=True)
    wedding_date = Column(DateTime, nullable=True)

    # Trip-specific fields (nullable for non-trip groups)
    trip_destination = Column(String(255), nullable=True)
    trip_start_date = Column(DateTime, nullable=True)
    trip_end_date = Column(DateTime, nullable=True)

    # Group preferences
    currency = Column(String(3), default="USD", nullable=False)
    timezone = Column(String(50), default="UTC", nullable=False)
    language = Column(String(10), default="en", nullable=False)

    # Budget tracking
    monthly_budget = Column(JSONType, default={}, nullable=False)

    # Auto-reminder settings
    auto_reminder_settings = Column(JSONType, default={}, nullable=False)

    # Privacy
    is_private = Column(Boolean, default=True, nullable=False)
    allow_public_posts = Column(Boolean, default=False, nullable=False)

    # Stats
    member_count = Column(Integer, default=0, nullable=False)

    # Legacy migration reference
    legacy_couple_id = Column(UUIDType, nullable=True, index=True)

    # Dates
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    deleted_at = Column(DateTime, nullable=True)

    __table_args__ = (
        Index('idx_group_type', 'group_type'),
    )

    def __repr__(self):
        return f"<Group {self.id} ({self.name})>"

    @property
    def days_together(self) -> int:
        """For couple groups: days since first date"""
        if not self.first_date:
            return 0
        return (datetime.utcnow() - self.first_date).days

    @property
    def years_together(self) -> float:
        """For couple groups: years since first date"""
        return self.days_together / 365.25


class GroupMember(Base):
    """Group membership - links users to groups with roles"""
    __tablename__ = "group_members"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    group_id = Column(UUIDType, ForeignKey("groups.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    # Role and permissions
    role = Column(String(20), default="member", nullable=False)  # owner, admin, member
    nickname = Column(String(100), nullable=True)

    # Member-specific profile data shared with the group
    member_profile = Column(JSONType, default={}, nullable=False)

    # Status
    status = Column(String(20), default="active", nullable=False)  # active, invited, left, removed
    invited_by_user_id = Column(UUIDType, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    invited_at = Column(DateTime, nullable=True)
    joined_at = Column(DateTime, default=datetime.utcnow, nullable=True)

    # Dates
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    __table_args__ = (
        Index('idx_gm_group_user', 'group_id', 'user_id', unique=True),
        Index('idx_gm_user_status', 'user_id', 'status'),
    )

    def __repr__(self):
        return f"<GroupMember {self.id} (group={self.group_id}, user={self.user_id}, role={self.role})>"
