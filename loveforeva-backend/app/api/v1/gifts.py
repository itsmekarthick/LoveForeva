"""Gifts API endpoints"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy import select, or_

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.couple import Couple
from app.services.gift_service import gift_service

router = APIRouter()


class GenerateGiftRecommendationsRequest(BaseModel):
    """Request for gift recommendations"""
    occasion: str
    budget_min: float = 30
    budget_max: float = 200
    recipient_id: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "occasion": "birthday",
                "budget_min": 50,
                "budget_max": 150,
                "recipient_id": "550e8400-e29b-41d4-a716-446655440001"
            }
        }


class GiftRecommendationResponse(BaseModel):
    """Gift recommendation response"""
    giftIdea: str
    category: str
    estimatedPrice: float
    reasoning: str
    searchTerms: List[str]
    personalizationTips: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "giftIdea": "Luxury Watch",
                "category": "accessories",
                "estimatedPrice": 120,
                "reasoning": "They love watches and appreciate quality items",
                "searchTerms": ["luxury watch", "automatic watch"],
                "personalizationTips": "Engrave their initials on the case"
            }
        }


class CreateGiftRequest(BaseModel):
    """Create gift request"""
    recipient_user_id: str
    gift_name: str
    description: Optional[str] = None
    category: str = "general"
    occasion: str = "other"
    occasion_date: Optional[str] = None
    price: Optional[float] = None
    vendor: Optional[str] = None
    status: str = "wishlist"

    class Config:
        json_schema_extra = {
            "example": {
                "recipient_user_id": "550e8400-e29b-41d4-a716-446655440001",
                "gift_name": "Apple Watch Series 9",
                "description": "Perfect for fitness tracking",
                "category": "electronics",
                "occasion": "birthday",
                "price": 399,
                "vendor": "Apple Store",
                "status": "purchased"
            }
        }


class GiftStatsResponse(BaseModel):
    """Gift statistics"""
    total_gifts_given: int
    total_gifts_planned: int
    average_rating: Optional[float]
    total_spending: float
    spending_by_occasion: dict
    top_occasions: List[tuple]

    class Config:
        json_schema_extra = {
            "example": {
                "total_gifts_given": 8,
                "total_gifts_planned": 2,
                "average_rating": 4.5,
                "total_spending": 850.00,
                "spending_by_occasion": {
                    "birthday": 250,
                    "anniversary": 400,
                    "christmas": 200
                },
                "top_occasions": [
                    ["birthday", 3],
                    ["anniversary", 2],
                    ["christmas", 1]
                ]
            }
        }


@router.post("/recommend", response_model=dict)
async def generate_gift_recommendations(
    request: GenerateGiftRecommendationsRequest,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Generate AI-powered gift recommendations

    **Endpoint**: `POST /api/v1/gifts/recommend`

    Returns personalized gift suggestions based on recipient profile and occasion
    """
    try:
        # Get user's couple
        result = await db.execute(
            select(Couple).where(
                or_(Couple.user1_id == user_id, Couple.user2_id == user_id)
            )
        )
        couple = result.scalar_one_or_none()

        if not couple:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Couple not found. Please create a couple first."
            )

        # Generate recommendations
        recommendations = await gift_service.generate_gift_recommendations(
            couple_id=str(couple.id),
            db=db,
            occasion=request.occasion,
            budget_min=request.budget_min,
            budget_max=request.budget_max,
            recipient_id=request.recipient_id,
        )

        return recommendations

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Gift recommendation failed: {str(e)}"
        )


@router.get("", response_model=List[dict])
async def get_gifts(
    status: Optional[str] = None,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Get gifts for current couple

    **Endpoint**: `GET /api/v1/gifts`

    Optional query params:
    - status: Filter by status (wishlist, purchased, delivered, etc.)
    """
    try:
        # Get user's couple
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

        # Get gifts
        gifts = await gift_service.get_couple_gifts(
            db=db,
            couple_id=str(couple.id),
            status=status,
        )

        return [
            {
                "id": str(g.id),
                "gift_name": g.gift_name,
                "occasion": g.occasion,
                "category": g.category,
                "price": g.price,
                "status": g.status,
                "recipient_rating": g.recipient_rating,
                "occasion_date": g.occasion_date.isoformat() if g.occasion_date else None,
            }
            for g in gifts
        ]

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_gift(
    request: CreateGiftRequest,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Create a new gift

    **Endpoint**: `POST /api/v1/gifts`
    """
    try:
        # Get user's couple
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

        # Create gift
        gift = await gift_service.create_gift(
            db=db,
            couple_id=str(couple.id),
            gifter_user_id=user_id,
            **request.dict()
        )

        return {
            "id": str(gift.id),
            "gift_name": gift.gift_name,
            "status": gift.status,
            "created_at": gift.created_at.isoformat() if gift.created_at else None,
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.put("/{gift_id}", status_code=status.HTTP_200_OK)
async def update_gift(
    gift_id: str,
    request: CreateGiftRequest,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Update a gift

    **Endpoint**: `PUT /api/v1/gifts/{gift_id}`
    """
    try:
        from app.models.gift import Gift
        from uuid import UUID

        result = await db.execute(
            select(Gift).where(Gift.id == UUID(gift_id))
        )
        gift = result.scalar_one_or_none()

        if not gift:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Gift not found")

        for key, value in request.dict(exclude_unset=True).items():
            setattr(gift, key, value)

        db.add(gift)
        await db.commit()
        await db.refresh(gift)

        return {
            "id": str(gift.id),
            "gift_name": gift.gift_name,
            "occasion": gift.occasion,
            "category": gift.category,
            "price": gift.price,
            "status": gift.status,
            "recipient_rating": gift.recipient_rating,
            "occasion_date": gift.occasion_date.isoformat() if gift.occasion_date else None,
        }

    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.delete("/{gift_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_gift(
    gift_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Delete a gift

    **Endpoint**: `DELETE /api/v1/gifts/{gift_id}`
    """
    try:
        from app.models.gift import Gift
        from uuid import UUID

        result = await db.execute(
            select(Gift).where(Gift.id == UUID(gift_id))
        )
        gift = result.scalar_one_or_none()

        if not gift:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Gift not found")

        await db.delete(gift)
        await db.commit()
        return None

    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/stats", response_model=GiftStatsResponse)
async def get_gift_stats(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Get gift statistics for current couple

    **Endpoint**: `GET /api/v1/gifts/stats`
    """
    try:
        # Get user's couple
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

        # Get stats
        stats = await gift_service.get_gift_stats(
            db=db,
            couple_id=str(couple.id),
        )

        return stats

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
