"""Album and photo models for group media sharing"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey, Integer, Index
from datetime import datetime
import uuid

from app.core.database import Base
from app.core.types import JSONType, UUIDType


class GroupAlbum(Base):
    """Group photo albums"""
    __tablename__ = "group_albums"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    group_id = Column(UUIDType, ForeignKey("groups.id", ondelete="CASCADE"), nullable=False, index=True)
    created_by_user_id = Column(UUIDType, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    cover_image_url = Column(String(500), nullable=True)

    album_type = Column(String(50), default="general", nullable=False)  # general, trip, event

    related_itinerary_id = Column(UUIDType, nullable=True)
    related_milestone_id = Column(UUIDType, nullable=True)

    photo_count = Column(Integer, default=0, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    __table_args__ = (
        Index('idx_album_group', 'group_id'),
    )

    def __repr__(self):
        return f"<GroupAlbum {self.id} ({self.title})>"


class AlbumPhoto(Base):
    """Photos within group albums"""
    __tablename__ = "album_photos"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    album_id = Column(UUIDType, ForeignKey("group_albums.id", ondelete="CASCADE"), nullable=False, index=True)
    uploaded_by_user_id = Column(UUIDType, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    # Storage
    image_url = Column(String(500), nullable=False)
    thumbnail_url = Column(String(500), nullable=True)
    storage_path = Column(String(500), nullable=False)

    # Metadata
    caption = Column(Text, nullable=True)
    width = Column(Integer, nullable=True)
    height = Column(Integer, nullable=True)
    file_size_bytes = Column(Integer, nullable=True)
    mime_type = Column(String(50), nullable=True)

    # Location
    location = Column(String(255), nullable=True)
    taken_at = Column(DateTime, nullable=True)

    # Cross-post to feed
    shared_as_post_id = Column(UUIDType, ForeignKey("posts.id", ondelete="SET NULL"), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    __table_args__ = (
        Index('idx_photo_album', 'album_id', 'created_at'),
    )

    def __repr__(self):
        return f"<AlbumPhoto {self.id}>"
