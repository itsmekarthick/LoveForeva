"""Couples API endpoints"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.couple import Couple
from app.models.user import User
from app.schemas.common import CoupleCreate, CoupleResponse
from uuid import UUID
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("", response_model=CoupleResponse, status_code=status.HTTP_201_CREATED)
async def create_couple(
    request: CoupleCreate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Create a new couple relationship

    **Endpoint**: `POST /api/v1/couples`

    Invites a partner to join the couple
    """
    # Check if user already in a couple
    result = await db.execute(
        select(Couple).where(
            or_(Couple.user1_id == user_id, Couple.user2_id == user_id)
        )
    )
    existing_couple = result.scalar_one_or_none()
    if existing_couple:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="User already in a couple"
        )

    # Get partner user
    result = await db.execute(select(User).where(User.email == request.partner_email))
    partner = result.scalar_one_or_none()

    if not partner:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Partner user not found"
        )

    if partner.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot create couple with yourself"
        )

    # Create couple
    couple = Couple(
        user1_id=user_id,
        user2_id=partner.id,
        couple_name=request.couple_name,
        first_date=request.first_date,
        relationship_status=request.relationship_status
    )

    db.add(couple)
    await db.commit()
    await db.refresh(couple)

    logger.info(f"Couple created: {couple.id}")

    return CoupleResponse.model_validate(couple)


@router.get("", response_model=CoupleResponse)
async def get_current_couple(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Get current user's couple

    **Endpoint**: `GET /api/v1/couples`
    """
    result = await db.execute(
        select(Couple).where(
            or_(Couple.user1_id == user_id, Couple.user2_id == user_id)
        )
    )
    couple = result.scalar_one_or_none()

    if not couple:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Couple not found"
        )

    return CoupleResponse.model_validate(couple)


@router.get("/{couple_id}", response_model=CoupleResponse)
async def get_couple(
    couple_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Get couple by ID

    **Endpoint**: `GET /api/v1/couples/{couple_id}`
    """
    result = await db.execute(select(Couple).where(Couple.id == couple_id))
    couple = result.scalar_one_or_none()

    if not couple:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Couple not found"
        )

    # Check authorization
    if couple.user1_id != user_id and couple.user2_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this couple"
        )

    return CoupleResponse.model_validate(couple)
