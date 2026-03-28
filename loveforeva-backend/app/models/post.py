"""Post and feed models for Instagram-like social features"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey, Integer, Index
from datetime import datetime
import uuid

from app.core.database import Base
from app.core.types import JSONType, UUIDType


class Post(Base):
    """Public/group posts with images"""
    __tablename__ = "posts"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    author_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    group_id = Column(UUIDType, ForeignKey("groups.id", ondelete="SET NULL"), nullable=True, index=True)

    # Content
    caption = Column(Text, nullable=True)
    post_type = Column(String(50), default="image", nullable=False)  # image, gallery, text

    # Media (stored in Supabase Storage)
    media = Column(JSONType, default=[], nullable=False)
    # [{"url": "...", "type": "image", "width": 1080, "height": 1080, "thumbnail_url": "..."}]

    # Location tagging
    location = Column(String(255), nullable=True)
    location_lat = Column(String(20), nullable=True)
    location_lng = Column(String(20), nullable=True)

    # Visibility
    visibility = Column(String(20), default="public", nullable=False)  # public, group, private
    is_featured = Column(Boolean, default=False, nullable=False)

    # Engagement counters (denormalized)
    likes_count = Column(Integer, default=0, nullable=False)
    comments_count = Column(Integer, default=0, nullable=False)

    # Cross-references
    related_milestone_id = Column(UUIDType, nullable=True)
    related_itinerary_id = Column(UUIDType, nullable=True)

    # Metadata
    tags = Column(JSONType, default=[], nullable=False)

    # Dates
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    deleted_at = Column(DateTime, nullable=True)

    __table_args__ = (
        Index('idx_post_author', 'author_id', 'created_at'),
        Index('idx_post_group', 'group_id', 'created_at'),
        Index('idx_post_visibility', 'visibility', 'created_at'),
    )

    def __repr__(self):
        return f"<Post {self.id}>"


class PostLike(Base):
    """Post likes"""
    __tablename__ = "post_likes"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    post_id = Column(UUIDType, ForeignKey("posts.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    __table_args__ = (
        Index('idx_like_post_user', 'post_id', 'user_id', unique=True),
    )

    def __repr__(self):
        return f"<PostLike {self.id}>"


class PostComment(Base):
    """Post comments with threading"""
    __tablename__ = "post_comments"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    post_id = Column(UUIDType, ForeignKey("posts.id", ondelete="CASCADE"), nullable=False, index=True)
    author_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    parent_comment_id = Column(UUIDType, ForeignKey("post_comments.id", ondelete="CASCADE"), nullable=True)

    content = Column(Text, nullable=False)
    likes_count = Column(Integer, default=0, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    deleted_at = Column(DateTime, nullable=True)

    __table_args__ = (
        Index('idx_comment_post', 'post_id', 'created_at'),
    )

    def __repr__(self):
        return f"<PostComment {self.id}>"
