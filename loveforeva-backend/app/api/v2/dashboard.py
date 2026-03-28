"""Dashboard API v2 endpoints - group-based stats"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from uuid import UUID
import logging

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.core.authorization import get_user_groups, get_user_group_membership
from app.models.group import Group, GroupMember
from app.models.milestone import Milestone
from app.models.itinerary import Itinerary
from app.models.post import Post
from app.models.album import GroupAlbum, AlbumPhoto
from app.models.reminder import Reminder

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/stats")
async def get_dashboard_stats(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Aggregated dashboard stats across all user's groups."""
    groups = await get_user_groups(user_id, db)
    group_ids = [g.id for g in groups]

    if not group_ids:
        return {
            "total_groups": 0,
            "total_memories": 0,
            "total_itineraries": 0,
            "upcoming_reminders": 0,
            "total_photos": 0,
            "total_posts": 0,
            "groups": [],
        }

    # Count milestones across all groups
    milestones_count = await db.execute(
        select(func.count(Milestone.id)).where(Milestone.group_id.in_(group_ids))
    )
    total_memories = milestones_count.scalar() or 0

    # Count itineraries
    itineraries_count = await db.execute(
        select(func.count(Itinerary.id)).where(Itinerary.group_id.in_(group_ids))
    )
    total_itineraries = itineraries_count.scalar() or 0

    # Upcoming reminders
    from datetime import datetime, timedelta
    upcoming_date = datetime.utcnow() + timedelta(days=30)
    reminders_count = await db.execute(
        select(func.count(Reminder.id)).where(
            Reminder.user_id == user_id,
            Reminder.status == "active",
            Reminder.event_date <= upcoming_date.date(),
        )
    )
    upcoming_reminders = reminders_count.scalar() or 0

    # Total photos
    photos_count = await db.execute(
        select(func.count(AlbumPhoto.id))
        .join(GroupAlbum, GroupAlbum.id == AlbumPhoto.album_id)
        .where(GroupAlbum.group_id.in_(group_ids))
    )
    total_photos = photos_count.scalar() or 0

    # User's posts
    posts_count = await db.execute(
        select(func.count(Post.id)).where(Post.author_id == user_id, Post.deleted_at.is_(None))
    )
    total_posts = posts_count.scalar() or 0

    # Group summaries
    group_summaries = []
    for g in groups:
        group_summaries.append({
            "id": str(g.id),
            "name": g.name,
            "group_type": g.group_type,
            "member_count": g.member_count,
            "avatar_url": g.avatar_url,
        })

    return {
        "total_groups": len(groups),
        "total_memories": total_memories,
        "total_itineraries": total_itineraries,
        "upcoming_reminders": upcoming_reminders,
        "total_photos": total_photos,
        "total_posts": total_posts,
        "groups": group_summaries,
    }


@router.get("/groups/{group_id}/stats")
async def get_group_dashboard_stats(
    group_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    db: AsyncSession = Depends(get_db),
):
    """Dashboard stats for a specific group."""
    # Milestones
    milestones_count = await db.execute(
        select(func.count(Milestone.id)).where(Milestone.group_id == group_id)
    )

    # Itineraries
    itineraries_count = await db.execute(
        select(func.count(Itinerary.id)).where(Itinerary.group_id == group_id)
    )

    # Albums and photos
    albums_count = await db.execute(
        select(func.count(GroupAlbum.id)).where(GroupAlbum.group_id == group_id)
    )
    photos_count = await db.execute(
        select(func.count(AlbumPhoto.id))
        .join(GroupAlbum, GroupAlbum.id == AlbumPhoto.album_id)
        .where(GroupAlbum.group_id == group_id)
    )

    # Posts from this group
    posts_count = await db.execute(
        select(func.count(Post.id)).where(Post.group_id == group_id, Post.deleted_at.is_(None))
    )

    # Members
    members_count = await db.execute(
        select(func.count(GroupMember.id)).where(
            GroupMember.group_id == group_id, GroupMember.status == "active"
        )
    )

    return {
        "milestones": milestones_count.scalar() or 0,
        "itineraries": itineraries_count.scalar() or 0,
        "albums": albums_count.scalar() or 0,
        "photos": photos_count.scalar() or 0,
        "posts": posts_count.scalar() or 0,
        "members": members_count.scalar() or 0,
    }
