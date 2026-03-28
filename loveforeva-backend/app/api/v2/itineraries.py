"""Itinerary API v2 endpoints"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from datetime import datetime
import logging

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.core.authorization import get_user_group_membership
from app.models.group import GroupMember
from app.models.itinerary import Itinerary, ItineraryDay, ItineraryActivity

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/{group_id}/itineraries")
async def list_itineraries(
    group_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    db: AsyncSession = Depends(get_db),
):
    """List all itineraries for a group."""
    result = await db.execute(
        select(Itinerary)
        .where(Itinerary.group_id == group_id)
        .order_by(Itinerary.created_at.desc())
    )
    itineraries = result.scalars().all()
    return [
        {
            "id": str(i.id),
            "title": i.title,
            "description": i.description,
            "category": i.category,
            "itinerary_type": i.itinerary_type,
            "estimated_cost": i.estimated_cost,
            "location": i.location,
            "start_date": i.start_date.isoformat() if i.start_date else None,
            "end_date": i.end_date.isoformat() if i.end_date else None,
            "status": i.status,
            "is_ai_generated": i.is_ai_generated,
            "created_at": i.created_at.isoformat(),
        }
        for i in itineraries
    ]


@router.post("/{group_id}/itineraries", status_code=status.HTTP_201_CREATED)
async def create_itinerary(
    group_id: UUID,
    request: dict,
    membership: GroupMember = Depends(get_user_group_membership),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Create a new itinerary for a group."""
    itinerary = Itinerary(
        group_id=group_id,
        created_by_user_id=user_id,
        title=request["title"],
        description=request.get("description"),
        category=request.get("category", "custom"),
        itinerary_type=request.get("itinerary_type", "single_day"),
        budget_min=request.get("budget_min"),
        budget_max=request.get("budget_max"),
        estimated_cost=request.get("estimated_cost"),
        location=request.get("location"),
        start_date=request.get("start_date"),
        end_date=request.get("end_date"),
        duration_minutes=request.get("duration_minutes"),
        tags=request.get("tags", []),
        what_to_bring=request.get("what_to_bring", []),
        tips=request.get("tips"),
    )
    db.add(itinerary)
    await db.flush()

    # Create days and activities if provided
    days_data = request.get("days", [])
    for d in days_data:
        day = ItineraryDay(
            itinerary_id=itinerary.id,
            day_number=d["day_number"],
            date=d.get("date"),
            title=d.get("title"),
            notes=d.get("notes"),
        )
        db.add(day)
        await db.flush()

        for a in d.get("activities", []):
            activity = ItineraryActivity(
                itinerary_id=itinerary.id,
                day_id=day.id,
                step_number=a.get("step_number", 1),
                time=a.get("time"),
                activity=a["activity"],
                description=a.get("description"),
                location=a.get("location"),
                estimated_cost=a.get("estimated_cost"),
                duration_minutes=a.get("duration_minutes"),
            )
            db.add(activity)

    await db.commit()
    await db.refresh(itinerary)

    return {"id": str(itinerary.id), "title": itinerary.title, "status": itinerary.status}


@router.get("/{group_id}/itineraries/{itinerary_id}")
async def get_itinerary(
    group_id: UUID,
    itinerary_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    db: AsyncSession = Depends(get_db),
):
    """Get full itinerary with days and activities."""
    result = await db.execute(
        select(Itinerary).where(Itinerary.id == itinerary_id, Itinerary.group_id == group_id)
    )
    itinerary = result.scalar_one_or_none()
    if not itinerary:
        raise HTTPException(status_code=404, detail="Itinerary not found")

    # Get days
    days_result = await db.execute(
        select(ItineraryDay)
        .where(ItineraryDay.itinerary_id == itinerary_id)
        .order_by(ItineraryDay.day_number)
    )
    days = days_result.scalars().all()

    # Get activities
    acts_result = await db.execute(
        select(ItineraryActivity)
        .where(ItineraryActivity.itinerary_id == itinerary_id)
        .order_by(ItineraryActivity.step_number)
    )
    activities = acts_result.scalars().all()

    # Build response
    days_map = {}
    for d in days:
        days_map[str(d.id)] = {
            "id": str(d.id),
            "day_number": d.day_number,
            "date": d.date.isoformat() if d.date else None,
            "title": d.title,
            "notes": d.notes,
            "activities": [],
        }

    for a in activities:
        day_key = str(a.day_id) if a.day_id else None
        act = {
            "id": str(a.id),
            "step_number": a.step_number,
            "time": a.time,
            "activity": a.activity,
            "description": a.description,
            "location": a.location,
            "estimated_cost": a.estimated_cost,
            "duration_minutes": a.duration_minutes,
        }
        if day_key and day_key in days_map:
            days_map[day_key]["activities"].append(act)

    return {
        "id": str(itinerary.id),
        "title": itinerary.title,
        "description": itinerary.description,
        "category": itinerary.category,
        "itinerary_type": itinerary.itinerary_type,
        "budget_min": itinerary.budget_min,
        "budget_max": itinerary.budget_max,
        "estimated_cost": itinerary.estimated_cost,
        "location": itinerary.location,
        "start_date": itinerary.start_date.isoformat() if itinerary.start_date else None,
        "end_date": itinerary.end_date.isoformat() if itinerary.end_date else None,
        "status": itinerary.status,
        "is_ai_generated": itinerary.is_ai_generated,
        "tags": itinerary.tags,
        "what_to_bring": itinerary.what_to_bring,
        "tips": itinerary.tips,
        "days": list(days_map.values()),
        "created_at": itinerary.created_at.isoformat(),
    }


@router.delete("/{group_id}/itineraries/{itinerary_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_itinerary(
    group_id: UUID,
    itinerary_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    db: AsyncSession = Depends(get_db),
):
    """Delete an itinerary."""
    result = await db.execute(
        select(Itinerary).where(Itinerary.id == itinerary_id, Itinerary.group_id == group_id)
    )
    itinerary = result.scalar_one_or_none()
    if not itinerary:
        raise HTTPException(status_code=404, detail="Itinerary not found")
    await db.delete(itinerary)
    await db.commit()


@router.post("/{group_id}/itineraries/generate")
async def generate_itinerary(
    group_id: UUID,
    request: dict,
    membership: GroupMember = Depends(get_user_group_membership),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Generate AI-powered itinerary suggestions for the group."""
    from app.models.group import Group
    result = await db.execute(select(Group).where(Group.id == group_id))
    group = result.scalar_one_or_none()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")

    try:
        from app.services.itinerary_service import ItineraryService
        ideas = await ItineraryService.generate_itinerary(
            db=db,
            group=group,
            budget_min=request.get("budget_min"),
            budget_max=request.get("budget_max"),
            category=request.get("category"),
            location=request.get("location"),
            duration_days=request.get("duration_days", 1),
            preferences=request.get("preferences"),
        )
        return {"ideas": ideas}
    except Exception as e:
        logger.error(f"AI itinerary generation failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate itinerary")
