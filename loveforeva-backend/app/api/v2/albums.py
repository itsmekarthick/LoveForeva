"""Albums API v2 endpoints"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from uuid import UUID
import logging

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.core.authorization import get_user_group_membership
from app.models.group import GroupMember
from app.models.album import GroupAlbum, AlbumPhoto

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/{group_id}/albums")
async def list_albums(
    group_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    db: AsyncSession = Depends(get_db),
):
    """List all albums for a group."""
    result = await db.execute(
        select(GroupAlbum)
        .where(GroupAlbum.group_id == group_id)
        .order_by(GroupAlbum.created_at.desc())
    )
    albums = result.scalars().all()
    return [
        {
            "id": str(a.id),
            "title": a.title,
            "description": a.description,
            "cover_image_url": a.cover_image_url,
            "album_type": a.album_type,
            "photo_count": a.photo_count,
            "created_at": a.created_at.isoformat(),
        }
        for a in albums
    ]


@router.post("/{group_id}/albums", status_code=status.HTTP_201_CREATED)
async def create_album(
    group_id: UUID,
    request: dict,
    membership: GroupMember = Depends(get_user_group_membership),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Create a new album in a group."""
    album = GroupAlbum(
        group_id=group_id,
        created_by_user_id=user_id,
        title=request["title"],
        description=request.get("description"),
        album_type=request.get("album_type", "general"),
    )
    db.add(album)
    await db.commit()
    await db.refresh(album)
    return {"id": str(album.id), "title": album.title}


@router.get("/{group_id}/albums/{album_id}")
async def get_album(
    group_id: UUID,
    album_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    db: AsyncSession = Depends(get_db),
):
    """Get album with all photos."""
    result = await db.execute(
        select(GroupAlbum).where(GroupAlbum.id == album_id, GroupAlbum.group_id == group_id)
    )
    album = result.scalar_one_or_none()
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")

    photos_result = await db.execute(
        select(AlbumPhoto)
        .where(AlbumPhoto.album_id == album_id)
        .order_by(AlbumPhoto.created_at.desc())
    )
    photos = photos_result.scalars().all()

    return {
        "id": str(album.id),
        "title": album.title,
        "description": album.description,
        "cover_image_url": album.cover_image_url,
        "photo_count": album.photo_count,
        "photos": [
            {
                "id": str(p.id),
                "image_url": p.image_url,
                "thumbnail_url": p.thumbnail_url,
                "caption": p.caption,
                "uploaded_by_user_id": str(p.uploaded_by_user_id) if p.uploaded_by_user_id else None,
                "created_at": p.created_at.isoformat(),
            }
            for p in photos
        ],
        "created_at": album.created_at.isoformat(),
    }


@router.post("/{group_id}/albums/{album_id}/photos", status_code=status.HTTP_201_CREATED)
async def add_photo(
    group_id: UUID,
    album_id: UUID,
    request: dict,
    membership: GroupMember = Depends(get_user_group_membership),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Add a photo to an album. Image URL comes from Supabase Storage (uploaded client-side)."""
    result = await db.execute(
        select(GroupAlbum).where(GroupAlbum.id == album_id, GroupAlbum.group_id == group_id)
    )
    album = result.scalar_one_or_none()
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")

    photo = AlbumPhoto(
        album_id=album_id,
        uploaded_by_user_id=user_id,
        image_url=request["image_url"],
        thumbnail_url=request.get("thumbnail_url"),
        storage_path=request.get("storage_path", request["image_url"]),
        caption=request.get("caption"),
        width=request.get("width"),
        height=request.get("height"),
        file_size_bytes=request.get("file_size_bytes"),
        mime_type=request.get("mime_type"),
    )
    db.add(photo)
    album.photo_count += 1
    if not album.cover_image_url:
        album.cover_image_url = request["image_url"]

    await db.commit()
    await db.refresh(photo)
    return {"id": str(photo.id), "image_url": photo.image_url}


@router.delete("/{group_id}/albums/{album_id}/photos/{photo_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_photo(
    group_id: UUID,
    album_id: UUID,
    photo_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    db: AsyncSession = Depends(get_db),
):
    """Delete a photo from an album."""
    result = await db.execute(
        select(AlbumPhoto).where(AlbumPhoto.id == photo_id, AlbumPhoto.album_id == album_id)
    )
    photo = result.scalar_one_or_none()
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")

    await db.delete(photo)

    # Update album count
    album_result = await db.execute(select(GroupAlbum).where(GroupAlbum.id == album_id))
    album = album_result.scalar_one_or_none()
    if album:
        album.photo_count = max(0, album.photo_count - 1)

    await db.commit()


@router.delete("/{group_id}/albums/{album_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_album(
    group_id: UUID,
    album_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    db: AsyncSession = Depends(get_db),
):
    """Delete an album and all its photos."""
    result = await db.execute(
        select(GroupAlbum).where(GroupAlbum.id == album_id, GroupAlbum.group_id == group_id)
    )
    album = result.scalar_one_or_none()
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")
    await db.delete(album)
    await db.commit()
