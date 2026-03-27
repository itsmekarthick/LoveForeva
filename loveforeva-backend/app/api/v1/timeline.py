"""Timeline/Milestones API endpoints"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from uuid import UUID

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.couple import Couple
from app.models.milestone import Milestone
from app.core.exceptions import CoupleNotFound, MilestoneNotFound
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


# ===== Pydantic Schemas =====

class MilestoneCreate(BaseModel):
    """Create milestone request"""
    title: str
    description: Optional[str] = None
    milestone_type: str
    category: Optional[str] = None
    milestone_date: datetime
    location: Optional[str] = None
    location_lat: Optional[str] = None
    location_lng: Optional[str] = None
    tags: Optional[List[str]] = None

    class Config:
        json_schema_extra = {
            "example": {
                "title": "First Date",
                "description": "Our first date at the park",
                "milestone_type": "first_date",
                "milestone_date": "2023-06-15T19:00:00Z",
                "location": "Central Park, NYC"
            }
        }


class MilestoneResponse(BaseModel):
    """Milestone response schema"""
    id: UUID
    title: str
    description: Optional[str]
    milestone_type: str
    milestone_date: datetime
    location: Optional[str]
    photo_count: int
    reaction_count: int
    is_public: bool
    is_featured: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ===== Endpoints =====

@router.get("/milestones", response_model=List[MilestoneResponse])
async def get_couple_milestones(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Get all milestones for current user's couple

    **Endpoint**: `GET /api/v1/timeline/milestones`
    """
    # Get user's couple
    result = await db.execute(
        select(Couple).where(
            or_(Couple.user1_id == user_id, Couple.user2_id == user_id)
        )
    )
    couple = result.scalar_one_or_none()

    if not couple:
        raise CoupleNotFound()

    # Get milestones
    result = await db.execute(
        select(Milestone)
        .where(Milestone.couple_id == couple.id)
        .order_by(Milestone.milestone_date.desc())
    )
    milestones = result.scalars().all()

    return [MilestoneResponse.model_validate(m) for m in milestones]


@router.post("/milestones", response_model=MilestoneResponse, status_code=status.HTTP_201_CREATED)
async def create_milestone(
    request: MilestoneCreate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Create a new milestone

    **Endpoint**: `POST /api/v1/timeline/milestones`
    """
    # Get user's couple
    result = await db.execute(
        select(Couple).where(
            or_(Couple.user1_id == user_id, Couple.user2_id == user_id)
        )
    )
    couple = result.scalar_one_or_none()

    if not couple:
        raise CoupleNotFound()

    # Create milestone
    milestone = Milestone(
        couple_id=couple.id,
        created_by_user_id=user_id,
        **request.model_dump()
    )

    db.add(milestone)
    await db.commit()
    await db.refresh(milestone)

    logger.info(f"Milestone created: {milestone.id}")

    return MilestoneResponse.model_validate(milestone)


@router.get("/milestones/{milestone_id}", response_model=MilestoneResponse)
async def get_milestone(
    milestone_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Get a specific milestone

    **Endpoint**: `GET /api/v1/timeline/milestones/{milestone_id}`
    """
    result = await db.execute(select(Milestone).where(Milestone.id == milestone_id))
    milestone = result.scalar_one_or_none()

    if not milestone:
        raise MilestoneNotFound()

    # Check authorization
    couple_result = await db.execute(
        select(Couple).where(Couple.id == milestone.couple_id)
    )
    couple = couple_result.scalar_one_or_none()

    if couple.user1_id != user_id and couple.user2_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )

    return MilestoneResponse.model_validate(milestone)


@router.put("/milestones/{milestone_id}", response_model=MilestoneResponse)
async def update_milestone(
    milestone_id: UUID,
    request: MilestoneCreate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Update a milestone

    **Endpoint**: `PUT /api/v1/timeline/milestones/{milestone_id}`
    """
    result = await db.execute(select(Milestone).where(Milestone.id == milestone_id))
    milestone = result.scalar_one_or_none()

    if not milestone:
        raise MilestoneNotFound()

    # Check authorization
    couple_result = await db.execute(select(Couple).where(Couple.id == milestone.couple_id))
    couple = couple_result.scalar_one_or_none()

    if couple.user1_id != user_id and couple.user2_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    for key, value in request.model_dump(exclude_unset=True).items():
        setattr(milestone, key, value)

    db.add(milestone)
    await db.commit()
    await db.refresh(milestone)

    return MilestoneResponse.model_validate(milestone)


@router.delete("/milestones/{milestone_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_milestone(
    milestone_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Delete a milestone

    **Endpoint**: `DELETE /api/v1/timeline/milestones/{milestone_id}`
    """
    result = await db.execute(select(Milestone).where(Milestone.id == milestone_id))
    milestone = result.scalar_one_or_none()

    if not milestone:
        raise MilestoneNotFound()

    # Check authorization
    couple_result = await db.execute(select(Couple).where(Couple.id == milestone.couple_id))
    couple = couple_result.scalar_one_or_none()

    if couple.user1_id != user_id and couple.user2_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    await db.delete(milestone)
    await db.commit()

    return None


@router.get("/stats", response_model=dict)
async def get_timeline_stats(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Get timeline statistics for couple

    **Endpoint**: `GET /api/v1/timeline/stats`
    """
    # Get user's couple
    result = await db.execute(
        select(Couple).where(
            or_(Couple.user1_id == user_id, Couple.user2_id == user_id)
        )
    )
    couple = result.scalar_one_or_none()

    if not couple:
        raise CoupleNotFound()

    # Get milestone count
    count_result = await db.execute(
        select(Milestone).where(Milestone.couple_id == couple.id)
    )
    milestones = count_result.scalars().all()

    return {
        "total_milestones": len(milestones),
        "total_photos": sum(m.photo_count for m in milestones),
        "total_reactions": sum(m.reaction_count for m in milestones),
        "days_together": couple.days_together,
        "years_together": couple.years_together
    }
