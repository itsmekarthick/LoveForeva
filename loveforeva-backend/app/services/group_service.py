"""Group service - handles group CRUD, member management"""
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from uuid import UUID
from datetime import datetime
import logging

from app.models.group import Group, GroupMember
from app.models.user import User

logger = logging.getLogger(__name__)


class GroupService:

    @staticmethod
    async def create_group(
        db: AsyncSession,
        user_id: str,
        name: str,
        group_type: str,
        description: str = None,
        avatar_url: str = None,
        cover_image_url: str = None,
        relationship_status: str = None,
        first_date: datetime = None,
        trip_destination: str = None,
        trip_start_date: datetime = None,
        trip_end_date: datetime = None,
        currency: str = "USD",
        timezone: str = "UTC",
        is_private: bool = True,
    ) -> Group:
        """Create a new group and add creator as owner."""
        group = Group(
            name=name,
            description=description,
            group_type=group_type,
            avatar_url=avatar_url,
            cover_image_url=cover_image_url,
            relationship_status=relationship_status,
            first_date=first_date,
            trip_destination=trip_destination,
            trip_start_date=trip_start_date,
            trip_end_date=trip_end_date,
            currency=currency,
            timezone=timezone,
            is_private=is_private,
            member_count=1,
        )
        db.add(group)
        await db.flush()

        # Add creator as owner
        member = GroupMember(
            group_id=group.id,
            user_id=user_id,
            role="owner",
            status="active",
            joined_at=datetime.utcnow(),
        )
        db.add(member)
        await db.commit()
        await db.refresh(group)

        logger.info(f"Group created: {group.id} ({group.name}) by user {user_id}")
        return group

    @staticmethod
    async def get_user_groups(db: AsyncSession, user_id: str) -> list[Group]:
        """Get all active groups for a user."""
        result = await db.execute(
            select(Group)
            .join(GroupMember, GroupMember.group_id == Group.id)
            .where(
                GroupMember.user_id == user_id,
                GroupMember.status == "active",
                Group.deleted_at.is_(None),
            )
            .order_by(Group.updated_at.desc())
        )
        return result.scalars().all()

    @staticmethod
    async def get_group_by_id(db: AsyncSession, group_id: UUID) -> Group | None:
        """Get a single group by ID."""
        result = await db.execute(
            select(Group).where(Group.id == group_id, Group.deleted_at.is_(None))
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def update_group(db: AsyncSession, group: Group, **kwargs) -> Group:
        """Update group fields."""
        for key, value in kwargs.items():
            if value is not None and hasattr(group, key):
                setattr(group, key, value)
        group.updated_at = datetime.utcnow()
        await db.commit()
        await db.refresh(group)
        return group

    @staticmethod
    async def delete_group(db: AsyncSession, group: Group):
        """Soft delete a group."""
        group.deleted_at = datetime.utcnow()
        await db.commit()

    @staticmethod
    async def get_group_members(db: AsyncSession, group_id: UUID) -> list[dict]:
        """Get all active members of a group with user info."""
        result = await db.execute(
            select(
                GroupMember,
                User.first_name,
                User.last_name,
                User.email,
                User.avatar_url,
            )
            .join(User, User.id == GroupMember.user_id)
            .where(
                GroupMember.group_id == group_id,
                GroupMember.status.in_(["active", "invited"]),
            )
            .order_by(GroupMember.role, GroupMember.joined_at)
        )
        rows = result.all()
        members = []
        for member, first_name, last_name, email, avatar_url in rows:
            members.append({
                "id": member.id,
                "group_id": member.group_id,
                "user_id": member.user_id,
                "role": member.role,
                "nickname": member.nickname,
                "status": member.status,
                "joined_at": member.joined_at,
                "first_name": first_name,
                "last_name": last_name,
                "email": email,
                "avatar_url": avatar_url,
            })
        return members

    @staticmethod
    async def invite_member(
        db: AsyncSession,
        group_id: UUID,
        inviter_user_id: str,
        target_user_id: UUID = None,
        target_email: str = None,
        role: str = "member",
    ) -> GroupMember:
        """Invite a user to a group by user_id or email."""
        # Find target user
        if target_user_id:
            result = await db.execute(select(User).where(User.id == target_user_id))
        elif target_email:
            result = await db.execute(select(User).where(User.email == target_email))
        else:
            raise ValueError("Either user_id or email must be provided")

        user = result.scalar_one_or_none()
        if not user:
            raise ValueError("User not found")

        # Check if already a member
        result = await db.execute(
            select(GroupMember).where(
                GroupMember.group_id == group_id,
                GroupMember.user_id == user.id,
            )
        )
        existing = result.scalar_one_or_none()
        if existing:
            if existing.status == "active":
                raise ValueError("User is already a member")
            # Re-invite if they left or were removed
            existing.status = "active"
            existing.role = role
            existing.joined_at = datetime.utcnow()
            await db.flush()
            member = existing
        else:
            member = GroupMember(
                group_id=group_id,
                user_id=user.id,
                role=role,
                status="active",
                invited_by_user_id=inviter_user_id,
                invited_at=datetime.utcnow(),
                joined_at=datetime.utcnow(),
            )
            db.add(member)
            await db.flush()

        # Update member count
        count_result = await db.execute(
            select(func.count(GroupMember.id)).where(
                GroupMember.group_id == group_id,
                GroupMember.status == "active",
            )
        )
        count = count_result.scalar()
        group_result = await db.execute(select(Group).where(Group.id == group_id))
        group = group_result.scalar_one()
        group.member_count = count

        await db.commit()
        await db.refresh(member)
        return member

    @staticmethod
    async def remove_member(db: AsyncSession, group_id: UUID, member_id: UUID):
        """Remove a member from a group."""
        result = await db.execute(
            select(GroupMember).where(
                GroupMember.id == member_id,
                GroupMember.group_id == group_id,
            )
        )
        member = result.scalar_one_or_none()
        if not member:
            raise ValueError("Member not found")

        if member.role == "owner":
            raise ValueError("Cannot remove the group owner")

        member.status = "removed"
        member.updated_at = datetime.utcnow()

        # Update member count
        count_result = await db.execute(
            select(func.count(GroupMember.id)).where(
                GroupMember.group_id == group_id,
                GroupMember.status == "active",
            )
        )
        count = count_result.scalar()
        group_result = await db.execute(select(Group).where(Group.id == group_id))
        group = group_result.scalar_one()
        group.member_count = count

        await db.commit()

    @staticmethod
    async def leave_group(db: AsyncSession, group_id: UUID, user_id: str):
        """User leaves a group."""
        result = await db.execute(
            select(GroupMember).where(
                GroupMember.group_id == group_id,
                GroupMember.user_id == user_id,
                GroupMember.status == "active",
            )
        )
        member = result.scalar_one_or_none()
        if not member:
            raise ValueError("Not a member of this group")

        if member.role == "owner":
            raise ValueError("Owner cannot leave. Transfer ownership or delete the group.")

        member.status = "left"
        member.updated_at = datetime.utcnow()

        # Update member count
        count_result = await db.execute(
            select(func.count(GroupMember.id)).where(
                GroupMember.group_id == group_id,
                GroupMember.status == "active",
            )
        )
        count = count_result.scalar()
        group_result = await db.execute(select(Group).where(Group.id == group_id))
        group = group_result.scalar_one()
        group.member_count = count

        await db.commit()

    @staticmethod
    async def update_member_role(db: AsyncSession, group_id: UUID, member_id: UUID, role: str):
        """Update a member's role."""
        result = await db.execute(
            select(GroupMember).where(
                GroupMember.id == member_id,
                GroupMember.group_id == group_id,
                GroupMember.status == "active",
            )
        )
        member = result.scalar_one_or_none()
        if not member:
            raise ValueError("Member not found")

        if member.role == "owner":
            raise ValueError("Cannot change owner's role")

        member.role = role
        member.updated_at = datetime.utcnow()
        await db.commit()
        await db.refresh(member)
        return member
