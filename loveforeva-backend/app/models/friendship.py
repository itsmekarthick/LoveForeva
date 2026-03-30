"""Friendship model - user-to-user connections"""
from sqlalchemy import Column, String, DateTime, ForeignKey, Index, UniqueConstraint
from datetime import datetime
import uuid

from app.core.database import Base
from app.core.types import UUIDType


class Friendship(Base):
    """Tracks friend requests and accepted friendships between users.
    Single-row-per-friendship: user_id is requester, friend_id is recipient."""
    __tablename__ = "friendships"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    user_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    friend_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    status = Column(String(20), default="pending", nullable=False)  # pending, accepted, declined

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    __table_args__ = (
        UniqueConstraint("user_id", "friend_id", name="uq_friendship_pair"),
        Index("idx_friendship_friend_status", "friend_id", "status"),
        Index("idx_friendship_user_status", "user_id", "status"),
    )
