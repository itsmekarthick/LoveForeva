"""Groups API v2 endpoints"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
import logging

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.core.authorization import get_user_group_membership, require_group_admin, require_group_owner
from app.models.group import Group, GroupMember
from app.schemas.group import (
    GroupCreate, GroupUpdate, GroupResponse, GroupListResponse,
    InviteMemberRequest, MemberResponse, UpdateMemberRoleRequest,
)
from app.services.group_service import GroupService

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("", response_model=GroupResponse, status_code=status.HTTP_201_CREATED)
async def create_group(
    request: GroupCreate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Create a new group. Creator becomes the owner."""
    group = await GroupService.create_group(
        db=db,
        user_id=user_id,
        name=request.name,
        group_type=request.group_type,
        description=request.description,
        avatar_url=request.avatar_url,
        cover_image_url=request.cover_image_url,
        relationship_status=request.relationship_status,
        first_date=request.first_date,
        trip_destination=request.trip_destination,
        trip_start_date=request.trip_start_date,
        trip_end_date=request.trip_end_date,
        currency=request.currency,
        timezone=request.timezone,
        is_private=request.is_private,
    )
    return GroupResponse.model_validate(group)


@router.get("", response_model=list[GroupListResponse])
async def list_my_groups(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """List all groups the current user belongs to."""
    groups = await GroupService.get_user_groups(db, user_id)
    return [GroupListResponse.model_validate(g) for g in groups]


@router.get("/{group_id}", response_model=GroupResponse)
async def get_group(
    group_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    db: AsyncSession = Depends(get_db),
):
    """Get group details with members."""
    group = await GroupService.get_group_by_id(db, group_id)
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")

    members = await GroupService.get_group_members(db, group_id)

    response = GroupResponse.model_validate(group)
    response.members = [MemberResponse(**m) for m in members]
    return response


@router.put("/{group_id}", response_model=GroupResponse)
async def update_group(
    group_id: UUID,
    request: GroupUpdate,
    membership: GroupMember = Depends(require_group_admin),
    db: AsyncSession = Depends(get_db),
):
    """Update group details. Requires admin or owner role."""
    group = await GroupService.get_group_by_id(db, group_id)
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")

    update_data = request.model_dump(exclude_unset=True)
    group = await GroupService.update_group(db, group, **update_data)
    return GroupResponse.model_validate(group)


@router.delete("/{group_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_group(
    group_id: UUID,
    membership: GroupMember = Depends(require_group_owner),
    db: AsyncSession = Depends(get_db),
):
    """Delete a group. Requires owner role."""
    group = await GroupService.get_group_by_id(db, group_id)
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    await GroupService.delete_group(db, group)


# ─── Members ────────────────────────────────────────────────────────────────

@router.get("/{group_id}/members", response_model=list[MemberResponse])
async def list_members(
    group_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    db: AsyncSession = Depends(get_db),
):
    """List all members of a group."""
    members = await GroupService.get_group_members(db, group_id)
    return [MemberResponse(**m) for m in members]


@router.post("/{group_id}/members", response_model=MemberResponse, status_code=status.HTTP_201_CREATED)
async def invite_member(
    group_id: UUID,
    request: InviteMemberRequest,
    membership: GroupMember = Depends(require_group_admin),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Invite a member to the group. Requires admin or owner role."""
    if not request.email and not request.user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Either email or user_id is required"
        )
    try:
        member = await GroupService.invite_member(
            db=db,
            group_id=group_id,
            inviter_user_id=user_id,
            target_user_id=request.user_id,
            target_email=request.email,
            role=request.role,
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    # Fetch user info for response
    members = await GroupService.get_group_members(db, group_id)
    for m in members:
        if m["id"] == member.id:
            return MemberResponse(**m)

    return MemberResponse.model_validate(member)


@router.put("/{group_id}/members/{member_id}", response_model=MemberResponse)
async def update_member_role(
    group_id: UUID,
    member_id: UUID,
    request: UpdateMemberRoleRequest,
    membership: GroupMember = Depends(require_group_owner),
    db: AsyncSession = Depends(get_db),
):
    """Update a member's role. Requires owner role."""
    try:
        await GroupService.update_member_role(db, group_id, member_id, request.role)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    members = await GroupService.get_group_members(db, group_id)
    for m in members:
        if m["id"] == member_id:
            return MemberResponse(**m)

    raise HTTPException(status_code=404, detail="Member not found")


@router.delete("/{group_id}/members/{member_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_member(
    group_id: UUID,
    member_id: UUID,
    membership: GroupMember = Depends(require_group_admin),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Remove a member from the group. Requires admin or owner role."""
    try:
        await GroupService.remove_member(db, group_id, member_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/{group_id}/leave", status_code=status.HTTP_204_NO_CONTENT)
async def leave_group(
    group_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Leave a group. Owner cannot leave."""
    try:
        await GroupService.leave_group(db, group_id, user_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
