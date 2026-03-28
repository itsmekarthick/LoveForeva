"""Feed API v2 endpoints - public and group feeds"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from uuid import UUID
from datetime import datetime
import logging

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.core.authorization import get_user_group_membership
from app.models.post import Post, PostLike
from app.models.user import User
from app.models.group import GroupMember

logger = logging.getLogger(__name__)
router = APIRouter()


async def _build_feed_response(posts_query, db, user_id=None):
    """Helper to build feed response with author info and like status."""
    result = await db.execute(posts_query)
    rows = result.all()

    feed = []
    for post, first_name, last_name, avatar_url in rows:
        is_liked = False
        if user_id:
            like_result = await db.execute(
                select(PostLike).where(PostLike.post_id == post.id, PostLike.user_id == user_id)
            )
            is_liked = like_result.scalar_one_or_none() is not None

        feed.append({
            "id": str(post.id),
            "author": {
                "id": str(post.author_id),
                "first_name": first_name,
                "last_name": last_name,
                "avatar_url": avatar_url,
            },
            "caption": post.caption,
            "media": post.media,
            "location": post.location,
            "likes_count": post.likes_count,
            "comments_count": post.comments_count,
            "is_liked": is_liked,
            "created_at": post.created_at.isoformat(),
        })
    return feed


@router.get("/public")
async def public_feed(
    limit: int = Query(20, le=50),
    before: str = Query(None, description="ISO datetime cursor for pagination"),
    db: AsyncSession = Depends(get_db),
):
    """Public feed - no auth required. Paginated by created_at cursor."""
    query = (
        select(Post, User.first_name, User.last_name, User.avatar_url)
        .join(User, User.id == Post.author_id)
        .where(Post.visibility == "public", Post.deleted_at.is_(None))
    )
    if before:
        query = query.where(Post.created_at < datetime.fromisoformat(before))

    query = query.order_by(desc(Post.created_at)).limit(limit)

    feed = await _build_feed_response(query, db)

    next_cursor = feed[-1]["created_at"] if feed else None
    return {"posts": feed, "next_cursor": next_cursor, "has_more": len(feed) == limit}


@router.get("/explore")
async def explore_feed(
    limit: int = Query(20, le=50),
    db: AsyncSession = Depends(get_db),
):
    """Explore/trending feed - public posts sorted by engagement."""
    query = (
        select(Post, User.first_name, User.last_name, User.avatar_url)
        .join(User, User.id == Post.author_id)
        .where(Post.visibility == "public", Post.deleted_at.is_(None))
        .order_by(desc(Post.likes_count + Post.comments_count), desc(Post.created_at))
        .limit(limit)
    )

    feed = await _build_feed_response(query, db)
    return {"posts": feed}


@router.get("/groups/{group_id}")
async def group_feed(
    group_id: UUID,
    limit: int = Query(20, le=50),
    before: str = Query(None),
    membership: GroupMember = Depends(get_user_group_membership),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Group feed - posts within a specific group."""
    query = (
        select(Post, User.first_name, User.last_name, User.avatar_url)
        .join(User, User.id == Post.author_id)
        .where(Post.group_id == group_id, Post.deleted_at.is_(None))
    )
    if before:
        query = query.where(Post.created_at < datetime.fromisoformat(before))

    query = query.order_by(desc(Post.created_at)).limit(limit)

    feed = await _build_feed_response(query, db, user_id)

    next_cursor = feed[-1]["created_at"] if feed else None
    return {"posts": feed, "next_cursor": next_cursor, "has_more": len(feed) == limit}
