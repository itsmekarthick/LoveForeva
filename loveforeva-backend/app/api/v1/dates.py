"""Date Ideas API endpoints"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from uuid import UUID

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.couple import Couple
from app.services.date_service import date_service
from sqlalchemy import select, or_

logger_name = __name__

router = APIRouter()


class GenerateDateIdeasRequest(BaseModel):
    """Request to generate date ideas"""
    budget_min: float = 50
    budget_max: float = 300
    category: Optional[str] = None
    location: Optional[str] = None
    duration_minutes: Optional[int] = None

    class Config:
        json_schema_extra = {
            "example": {
                "budget_min": 75,
                "budget_max": 200,
                "category": "romantic",
                "location": "San Francisco",
                "duration_minutes": 180
            }
        }


class DateIdeaResponse(BaseModel):
    """Date idea response"""
    title: str
    description: str
    category: str
    estimatedCost: float
    durationMinutes: int
    itinerary: List[dict]
    whatToBring: List[str]
    tips: str

    class Config:
        json_schema_extra = {
            "example": {
                "title": "Sunset Picnic at the Beach",
                "description": "A romantic evening with sunset views",
                "category": "romantic",
                "estimatedCost": 85,
                "durationMinutes": 180,
                "itinerary": [
                    {"step": 1, "time": "17:00", "activity": "Drive to beach"}
                ],
                "whatToBring": ["Blanket", "Wine", "Food"],
                "tips": "Arrive 30 minutes early to secure parking"
            }
        }


class CreateDateIdeaRequest(BaseModel):
    """Create date idea request"""
    title: str
    description: Optional[str] = None
    category: str = "custom"
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    estimated_cost: Optional[float] = None
    location: Optional[str] = None
    itinerary: Optional[List[dict]] = None
    what_to_bring: Optional[List[str]] = None
    tips: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "title": "Home Cooking Date",
                "description": "Cook Italian dinner together",
                "category": "cozy",
                "estimated_cost": 35,
                "what_to_bring": ["Apron"]
            }
        }


class DateStatsResponse(BaseModel):
    """Date statistics"""
    total_dates_completed: int
    total_dates_planned: int
    average_rating: Optional[float]
    average_cost: Optional[float]
    average_days_between_dates: Optional[float]

    class Config:
        json_schema_extra = {
            "example": {
                "total_dates_completed": 12,
                "total_dates_planned": 3,
                "average_rating": 4.5,
                "average_cost": 95.50,
                "average_days_between_dates": 14.5
            }
        }


@router.post("/generate-ideas", response_model=dict)
async def generate_date_ideas(
    request: GenerateDateIdeasRequest,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Generate AI-powered date ideas for current couple

    **Endpoint**: `POST /api/v1/dates/generate-ideas`

    Returns creative, personalized date ideas with full itineraries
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

        # Generate ideas
        ideas = await date_service.generate_date_ideas(
            couple_id=str(couple.id),
            db=db,
            budget_min=request.budget_min,
            budget_max=request.budget_max,
            category=request.category,
            location=request.location,
            duration_minutes=request.duration_minutes,
        )

        return ideas

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Date generation failed: {str(e)}"
        )


@router.get("/history", response_model=List[dict])
async def get_date_history(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Get date history for current couple

    **Endpoint**: `GET /api/v1/dates/history`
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

        # Get date ideas
        ideas = await date_service.get_couple_date_ideas(
            db=db,
            couple_id=str(couple.id),
        )

        return [
            {
                "id": str(i.id),
                "title": i.title,
                "category": i.category,
                "estimated_cost": i.estimated_cost,
                "created_at": i.created_at.isoformat() if i.created_at else None,
            }
            for i in ideas
        ]

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_date_idea(
    request: CreateDateIdeaRequest,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Create a new date idea

    **Endpoint**: `POST /api/v1/dates`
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

        # Create idea
        idea = await date_service.create_date_idea(
            db=db,
            couple_id=str(couple.id),
            created_by_user_id=user_id,
            **request.dict()
        )

        return {
            "id": str(idea.id),
            "title": idea.title,
            "category": idea.category,
            "estimated_cost": idea.estimated_cost,
            "created_at": idea.created_at.isoformat() if idea.created_at else None,
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/stats", response_model=DateStatsResponse)
async def get_date_stats(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Get date statistics for current couple

    **Endpoint**: `GET /api/v1/dates/stats`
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
        stats = await date_service.get_date_stats(
            db=db,
            couple_id=str(couple.id),
        )

        return stats

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
