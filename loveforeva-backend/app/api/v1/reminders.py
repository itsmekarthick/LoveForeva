"""Reminders API endpoints"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy import select, or_

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.couple import Couple
from app.services.reminder_service import reminder_service

router = APIRouter()


class CreateReminderRequest(BaseModel):
    """Create reminder request"""
    title: str
    description: Optional[str] = None
    reminder_type: str = "custom"  # milestone, gift, date, proposal, custom
    event_date: str  # ISO format YYYY-MM-DD
    event_time: Optional[str] = None  # HH:MM
    is_all_day: bool = True
    is_recurring: bool = False
    recurrence_type: Optional[str] = None  # daily, weekly, monthly, yearly
    alert_times: Optional[List[dict]] = None  # [{"days_before": 7, "time": "09:00"}]
    notify_via_push: bool = True
    notify_via_email: bool = False
    notify_via_sms: bool = False

    class Config:
        json_schema_extra = {
            "example": {
                "title": "Anniversary",
                "description": "5 year anniversary celebration",
                "reminder_type": "milestone",
                "event_date": "2026-06-15",
                "alert_times": [
                    {"days_before": 14, "time": "09:00"},
                    {"days_before": 1, "time": "18:00"}
                ]
            }
        }


class ReminderResponse(BaseModel):
    """Reminder response"""
    id: str
    title: str
    reminder_type: str
    event_date: str
    status: str
    created_at: str

    class Config:
        json_schema_extra = {
            "example": {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "title": "Anniversary",
                "reminder_type": "milestone",
                "event_date": "2026-06-15",
                "status": "active",
                "created_at": "2026-02-08T10:30:00"
            }
        }


class ReminderSuggestionResponse(BaseModel):
    """Reminder suggestion response"""
    id: str
    suggested_title: str
    suggested_description: str
    suggested_date: str
    suggested_type: str
    reasoning: str
    confidence_score: float
    source: str
    status: str

    class Config:
        json_schema_extra = {
            "example": {
                "id": "550e8400-e29b-41d4-a716-446655440001",
                "suggested_title": "3 Year Anniversary",
                "suggested_description": "Celebrate 3 years together",
                "suggested_date": "2026-06-15",
                "suggested_type": "milestone",
                "reasoning": "You started dating 3 years ago",
                "confidence_score": 0.95,
                "source": "anniversary_pattern",
                "status": "pending"
            }
        }


@router.post("", status_code=status.HTTP_201_CREATED, response_model=ReminderResponse)
async def create_reminder(
    request: CreateReminderRequest,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Create a new reminder

    **Endpoint**: `POST /api/v1/reminders`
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

        # Convert date string to datetime
        from datetime import datetime
        event_date = datetime.fromisoformat(request.event_date)

        # Create reminder
        reminder = await reminder_service.create_reminder(
            db=db,
            couple_id=str(couple.id),
            user_id=user_id,
            title=request.title,
            description=request.description,
            reminder_type=request.reminder_type,
            event_date=event_date,
            event_time=request.event_time,
            is_all_day=request.is_all_day,
            is_recurring=request.is_recurring,
            recurrence_type=request.recurrence_type,
            alert_times=request.alert_times,
            notify_via_push=request.notify_via_push,
            notify_via_email=request.notify_via_email,
            notify_via_sms=request.notify_via_sms,
        )

        return {
            "id": str(reminder.id),
            "title": reminder.title,
            "reminder_type": reminder.reminder_type,
            "event_date": reminder.event_date.isoformat(),
            "status": reminder.status,
            "created_at": reminder.created_at.isoformat(),
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("", response_model=List[ReminderResponse])
async def get_upcoming_reminders(
    days_ahead: int = 30,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Get upcoming reminders for current user

    **Endpoint**: `GET /api/v1/reminders`

    Query params:
    - days_ahead (default 30): Number of days to look ahead
    """
    try:
        reminders = await reminder_service.get_upcoming_reminders(
            db=db,
            user_id=user_id,
            days_ahead=days_ahead,
        )

        return [
            {
                "id": str(r.id),
                "title": r.title,
                "reminder_type": r.reminder_type,
                "event_date": r.event_date.isoformat(),
                "status": r.status,
                "created_at": r.created_at.isoformat(),
            }
            for r in reminders
        ]

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/suggestions", response_model=List[ReminderSuggestionResponse])
async def get_reminder_suggestions(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Get AI-powered reminder suggestions for current couple

    **Endpoint**: `GET /api/v1/reminders/suggestions`

    Returns smart suggestions based on relationship patterns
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

        # Generate suggestions
        suggestions = await reminder_service.generate_smart_suggestions(
            db=db,
            couple_id=str(couple.id),
            user_id=user_id,
        )

        return [
            {
                "id": str(s.id),
                "suggested_title": s.suggested_title,
                "suggested_description": s.suggested_description,
                "suggested_date": s.suggested_date.isoformat(),
                "suggested_type": s.suggested_type,
                "reasoning": s.reasoning,
                "confidence_score": float(s.confidence_score),
                "source": s.source,
                "status": s.status,
            }
            for s in suggestions
        ]

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Suggestion generation failed: {str(e)}"
        )


@router.post("/{reminder_id}/complete", status_code=status.HTTP_200_OK)
async def complete_reminder(
    reminder_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Mark a reminder as completed

    **Endpoint**: `POST /api/v1/reminders/{reminder_id}/complete`
    """
    try:
        reminder = await reminder_service.complete_reminder(db, reminder_id)

        return {
            "id": str(reminder.id),
            "status": reminder.status,
            "completed_at": reminder.completed_at.isoformat() if reminder.completed_at else None,
        }

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.post("/{reminder_id}/snooze", status_code=status.HTTP_200_OK)
async def snooze_reminder(
    reminder_id: str,
    snooze_minutes: int = 60,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Snooze a reminder

    **Endpoint**: `POST /api/v1/reminders/{reminder_id}/snooze`

    Query params:
    - snooze_minutes (default 60): Minutes to snooze for
    """
    try:
        from datetime import datetime, timedelta

        snooze_until = datetime.utcnow() + timedelta(minutes=snooze_minutes)

        reminder = await reminder_service.snooze_reminder(
            db=db,
            reminder_id=reminder_id,
            snooze_until=snooze_until,
        )

        return {
            "id": str(reminder.id),
            "status": reminder.status,
            "snoozed_until": reminder.snoozed_until.isoformat() if reminder.snoozed_until else None,
        }

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
