"""Friends API v2 - friend requests, friend list, user search"""
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, and_, func
from uuid import UUID
from datetime import datetime
import logging

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.friendship import Friendship
from app.models.user import User

logger = logging.getLogger(__name__)
router = APIRouter()


def _user_dict(u):
    return {
        "id": str(u.id),
        "first_name": u.first_name,
        "last_name": u.last_name,
        "username": u.username,
        "email": u.email,
        "avatar_url": u.avatar_url,
    }


# ─── Friend List ───────────────────────────────────────────────────────────────

@router.get("")
async def list_friends(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """List all accepted friends."""
    result = await db.execute(
        select(Friendship)
        .where(
            or_(Friendship.user_id == user_id, Friendship.friend_id == user_id),
            Friendship.status == "accepted",
        )
        .order_by(Friendship.updated_at.desc())
    )
    friendships = result.scalars().all()

    friends = []
    for f in friendships:
        other_id = f.friend_id if str(f.user_id) == user_id else f.user_id
        u_result = await db.execute(select(User).where(User.id == other_id))
        u = u_result.scalar_one_or_none()
        if u:
            friends.append({
                "id": str(f.id),
                "friend": _user_dict(u),
                "created_at": f.created_at.isoformat(),
            })

    return friends


# ─── Friend Requests ───────────────────────────────────────────────────────────

@router.get("/requests")
async def list_pending_requests(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """List incoming pending friend requests."""
    result = await db.execute(
        select(Friendship, User.id, User.first_name, User.last_name, User.username, User.email, User.avatar_url)
        .join(User, User.id == Friendship.user_id)
        .where(Friendship.friend_id == user_id, Friendship.status == "pending")
        .order_by(Friendship.created_at.desc())
    )
    rows = result.all()
    return [
        {
            "id": str(f.id),
            "from": {
                "id": str(uid), "first_name": fn, "last_name": ln,
                "username": un, "email": em, "avatar_url": av,
            },
            "created_at": f.created_at.isoformat(),
        }
        for f, uid, fn, ln, un, em, av in rows
    ]


@router.get("/requests/sent")
async def list_sent_requests(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """List outgoing pending friend requests."""
    result = await db.execute(
        select(Friendship, User.id, User.first_name, User.last_name, User.username, User.email, User.avatar_url)
        .join(User, User.id == Friendship.friend_id)
        .where(Friendship.user_id == user_id, Friendship.status == "pending")
        .order_by(Friendship.created_at.desc())
    )
    rows = result.all()
    return [
        {
            "id": str(f.id),
            "to": {
                "id": str(uid), "first_name": fn, "last_name": ln,
                "username": un, "email": em, "avatar_url": av,
            },
            "created_at": f.created_at.isoformat(),
        }
        for f, uid, fn, ln, un, em, av in rows
    ]


@router.post("/requests", status_code=status.HTTP_201_CREATED)
async def send_friend_request(
    request: dict,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Send a friend request to another user."""
    friend_id = request.get("user_id")
    if not friend_id:
        raise HTTPException(status_code=400, detail="user_id is required")

    if str(friend_id) == user_id:
        raise HTTPException(status_code=400, detail="Cannot send friend request to yourself")

    # Check target user exists
    target = await db.execute(select(User).where(User.id == friend_id))
    if not target.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="User not found")

    # Check for existing friendship in either direction
    existing = await db.execute(
        select(Friendship).where(
            or_(
                and_(Friendship.user_id == user_id, Friendship.friend_id == friend_id),
                and_(Friendship.user_id == friend_id, Friendship.friend_id == user_id),
            )
        )
    )
    existing_row = existing.scalar_one_or_none()

    if existing_row:
        if existing_row.status == "accepted":
            raise HTTPException(status_code=400, detail="Already friends")
        if existing_row.status == "pending":
            # If the other person sent us a request, auto-accept
            if str(existing_row.user_id) == str(friend_id):
                existing_row.status = "accepted"
                existing_row.updated_at = datetime.utcnow()
                await db.commit()
                return {"id": str(existing_row.id), "status": "accepted", "message": "Friend request accepted"}
            raise HTTPException(status_code=400, detail="Friend request already sent")
        if existing_row.status == "declined":
            # Reactivate as pending
            existing_row.status = "pending"
            existing_row.user_id = user_id
            existing_row.friend_id = friend_id
            existing_row.updated_at = datetime.utcnow()
            await db.commit()
            return {"id": str(existing_row.id), "status": "pending"}

    friendship = Friendship(user_id=user_id, friend_id=friend_id, status="pending")
    db.add(friendship)
    await db.commit()
    await db.refresh(friendship)
    return {"id": str(friendship.id), "status": "pending"}


@router.post("/requests/{friendship_id}/accept")
async def accept_request(
    friendship_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Accept a friend request. Only the recipient can accept."""
    result = await db.execute(select(Friendship).where(Friendship.id == friendship_id))
    f = result.scalar_one_or_none()
    if not f:
        raise HTTPException(status_code=404, detail="Request not found")
    if str(f.friend_id) != user_id:
        raise HTTPException(status_code=403, detail="Only the recipient can accept")
    if f.status != "pending":
        raise HTTPException(status_code=400, detail="Request is not pending")

    f.status = "accepted"
    f.updated_at = datetime.utcnow()
    await db.commit()
    return {"id": str(f.id), "status": "accepted"}


@router.post("/requests/{friendship_id}/decline")
async def decline_request(
    friendship_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Decline a friend request or cancel a sent request."""
    result = await db.execute(select(Friendship).where(Friendship.id == friendship_id))
    f = result.scalar_one_or_none()
    if not f:
        raise HTTPException(status_code=404, detail="Request not found")
    if str(f.friend_id) != user_id and str(f.user_id) != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    if f.status != "pending":
        raise HTTPException(status_code=400, detail="Request is not pending")

    f.status = "declined"
    f.updated_at = datetime.utcnow()
    await db.commit()
    return {"id": str(f.id), "status": "declined"}


# ─── Unfriend ──────────────────────────────────────────────────────────────────

@router.delete("/{friendship_id}", status_code=status.HTTP_204_NO_CONTENT)
async def unfriend(
    friendship_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Remove a friendship."""
    result = await db.execute(select(Friendship).where(Friendship.id == friendship_id))
    f = result.scalar_one_or_none()
    if not f:
        raise HTTPException(status_code=404, detail="Friendship not found")
    if str(f.user_id) != user_id and str(f.friend_id) != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    await db.delete(f)
    await db.commit()


# ─── User Search ───────────────────────────────────────────────────────────────

@router.get("/search")
async def search_users(
    q: str = Query(..., min_length=1, max_length=100),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Search users by name, username, or email. Returns friendship status for each result."""
    search = f"%{q}%"
    result = await db.execute(
        select(User)
        .where(
            User.id != user_id,
            User.is_active == True,
            or_(
                User.first_name.ilike(search),
                User.last_name.ilike(search),
                User.username.ilike(search),
                User.email.ilike(search),
            ),
        )
        .limit(20)
    )
    users = result.scalars().all()

    # Batch-fetch friendship statuses for all result user IDs
    user_ids = [u.id for u in users]
    if user_ids:
        fs_result = await db.execute(
            select(Friendship).where(
                or_(
                    and_(Friendship.user_id == user_id, Friendship.friend_id.in_(user_ids)),
                    and_(Friendship.friend_id == user_id, Friendship.user_id.in_(user_ids)),
                )
            )
        )
        friendships = fs_result.scalars().all()
    else:
        friendships = []

    # Map: other_user_id -> (friendship_id, status_label)
    fs_map = {}
    for f in friendships:
        other = str(f.friend_id) if str(f.user_id) == user_id else str(f.user_id)
        if f.status == "accepted":
            fs_map[other] = (str(f.id), "accepted")
        elif f.status == "pending":
            if str(f.user_id) == user_id:
                fs_map[other] = (str(f.id), "pending_sent")
            else:
                fs_map[other] = (str(f.id), "pending_received")

    results = []
    for u in users:
        uid = str(u.id)
        fid, fstatus = fs_map.get(uid, (None, None))
        results.append({
            "id": uid,
            "first_name": u.first_name,
            "last_name": u.last_name,
            "username": u.username,
            "avatar_url": u.avatar_url,
            "friendship_status": fstatus,
            "friendship_id": fid,
        })

    return results
