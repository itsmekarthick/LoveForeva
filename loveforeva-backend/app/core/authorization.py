"""Group authorization dependencies for FastAPI"""
from fastapi import Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.group import Group, GroupMember


async def get_user_group_membership(
    group_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> GroupMember:
    """Verify user is an active member of the specified group and return membership."""
    result = await db.execute(
        select(GroupMember).where(
            GroupMember.group_id == group_id,
            GroupMember.user_id == user_id,
            GroupMember.status == "active",
        )
    )
    membership = result.scalar_one_or_none()
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not a member of this group"
        )
    return membership


async def require_group_admin(
    membership: GroupMember = Depends(get_user_group_membership),
) -> GroupMember:
    """Require admin or owner role."""
    if membership.role not in ("admin", "owner"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return membership


async def require_group_owner(
    membership: GroupMember = Depends(get_user_group_membership),
) -> GroupMember:
    """Require owner role."""
    if membership.role != "owner":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Owner access required"
        )
    return membership


async def get_user_groups(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> list:
    """Get all active groups for the current user."""
    result = await db.execute(
        select(Group).join(GroupMember).where(
            GroupMember.user_id == user_id,
            GroupMember.status == "active",
            Group.deleted_at.is_(None),
        )
    )
    return result.scalars().all()
