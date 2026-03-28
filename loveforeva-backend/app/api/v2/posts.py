"""Posts and Feed API v2 endpoints"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from uuid import UUID
from datetime import datetime
import logging

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.post import Post, PostLike, PostComment
from app.models.user import User

logger = logging.getLogger(__name__)
router = APIRouter()


# ─── Posts CRUD ──────────────────────────────────────────────────────────────

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_post(
    request: dict,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Create a new post."""
    post = Post(
        author_id=user_id,
        group_id=request.get("group_id"),
        caption=request.get("caption"),
        post_type=request.get("post_type", "image"),
        media=request.get("media", []),
        location=request.get("location"),
        visibility=request.get("visibility", "public"),
        tags=request.get("tags", []),
    )
    db.add(post)
    await db.commit()
    await db.refresh(post)

    return {
        "id": str(post.id),
        "caption": post.caption,
        "media": post.media,
        "visibility": post.visibility,
        "created_at": post.created_at.isoformat(),
    }


@router.get("/{post_id}")
async def get_post(
    post_id: UUID,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id),
):
    """Get a single post with author info."""
    result = await db.execute(
        select(Post, User.first_name, User.last_name, User.avatar_url)
        .join(User, User.id == Post.author_id)
        .where(Post.id == post_id, Post.deleted_at.is_(None))
    )
    row = result.one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail="Post not found")

    post, first_name, last_name, avatar_url = row

    # Check if current user liked this post
    like_result = await db.execute(
        select(PostLike).where(PostLike.post_id == post_id, PostLike.user_id == user_id)
    )
    is_liked = like_result.scalar_one_or_none() is not None

    return {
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
        "visibility": post.visibility,
        "likes_count": post.likes_count,
        "comments_count": post.comments_count,
        "is_liked": is_liked,
        "tags": post.tags,
        "created_at": post.created_at.isoformat(),
    }


@router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_post(
    post_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Delete a post (soft delete). Only the author can delete."""
    result = await db.execute(select(Post).where(Post.id == post_id))
    post = result.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    if str(post.author_id) != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    post.deleted_at = datetime.utcnow()
    await db.commit()


# ─── Likes ───────────────────────────────────────────────────────────────────

@router.post("/{post_id}/like")
async def toggle_like(
    post_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Toggle like on a post."""
    # Check post exists
    post_result = await db.execute(select(Post).where(Post.id == post_id, Post.deleted_at.is_(None)))
    post = post_result.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # Check existing like
    result = await db.execute(
        select(PostLike).where(PostLike.post_id == post_id, PostLike.user_id == user_id)
    )
    existing = result.scalar_one_or_none()

    if existing:
        await db.delete(existing)
        post.likes_count = max(0, post.likes_count - 1)
        liked = False
    else:
        like = PostLike(post_id=post_id, user_id=user_id)
        db.add(like)
        post.likes_count += 1
        liked = True

    await db.commit()
    return {"liked": liked, "likes_count": post.likes_count}


# ─── Comments ────────────────────────────────────────────────────────────────

@router.get("/{post_id}/comments")
async def list_comments(
    post_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """List comments for a post."""
    result = await db.execute(
        select(PostComment, User.first_name, User.last_name, User.avatar_url)
        .join(User, User.id == PostComment.author_id)
        .where(PostComment.post_id == post_id, PostComment.deleted_at.is_(None))
        .order_by(PostComment.created_at.asc())
    )
    rows = result.all()
    return [
        {
            "id": str(comment.id),
            "author": {
                "id": str(comment.author_id),
                "first_name": first_name,
                "last_name": last_name,
                "avatar_url": avatar_url,
            },
            "content": comment.content,
            "created_at": comment.created_at.isoformat(),
        }
        for comment, first_name, last_name, avatar_url in rows
    ]


@router.post("/{post_id}/comments", status_code=status.HTTP_201_CREATED)
async def add_comment(
    post_id: UUID,
    request: dict,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Add a comment to a post."""
    # Verify post exists
    post_result = await db.execute(select(Post).where(Post.id == post_id, Post.deleted_at.is_(None)))
    post = post_result.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    comment = PostComment(
        post_id=post_id,
        author_id=user_id,
        content=request["content"],
        parent_comment_id=request.get("parent_comment_id"),
    )
    db.add(comment)
    post.comments_count += 1
    await db.commit()
    await db.refresh(comment)

    return {"id": str(comment.id), "content": comment.content, "created_at": comment.created_at.isoformat()}


@router.delete("/{post_id}/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_comment(
    post_id: UUID,
    comment_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Delete a comment. Only the author can delete."""
    result = await db.execute(
        select(PostComment).where(PostComment.id == comment_id, PostComment.post_id == post_id)
    )
    comment = result.scalar_one_or_none()
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    if str(comment.author_id) != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    comment.deleted_at = datetime.utcnow()

    # Decrement post comment count
    post_result = await db.execute(select(Post).where(Post.id == post_id))
    post = post_result.scalar_one_or_none()
    if post:
        post.comments_count = max(0, post.comments_count - 1)

    await db.commit()
