"""Dashboard API endpoints - aggregated stats for the home screen"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, func
from datetime import datetime, date
from typing import List

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.couple import Couple
from app.models.milestone import Milestone
from app.models.proposal import Proposal
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


def _upcoming_anniversary(first_date: datetime) -> dict | None:
    """Compute the next anniversary date from first_date."""
    today = date.today()
    try:
        next_ann = first_date.date().replace(year=today.year)
    except ValueError:
        # Feb 29 edge case
        next_ann = first_date.date().replace(year=today.year, day=28)

    if next_ann < today:
        try:
            next_ann = first_date.date().replace(year=today.year + 1)
        except ValueError:
            next_ann = first_date.date().replace(year=today.year + 1, day=28)

    days_away = (next_ann - today).days
    years = today.year - first_date.year if next_ann >= today else today.year - first_date.year + 1

    return {
        "title": f"Anniversary ({years} {'year' if years == 1 else 'years'})",
        "date": next_ann.isoformat(),
        "days_away": days_away,
        "icon": "💕",
        "type": "anniversary",
    }


@router.get("/stats")
async def get_dashboard_stats(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Get aggregated dashboard statistics for the current user's couple.

    **Endpoint**: `GET /api/v1/dashboard/stats`

    Returns:
    - days_together / years_together (from couple.first_date)
    - total_milestones
    - upcoming_events (next anniversary, proposal date if set)
    """
    # Get couple
    couple_result = await db.execute(
        select(Couple).where(
            or_(Couple.user1_id == user_id, Couple.user2_id == user_id)
        )
    )
    couple = couple_result.scalar_one_or_none()

    if not couple:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Couple not found. Please create a couple first.",
        )

    # Count milestones
    count_result = await db.execute(
        select(func.count()).where(Milestone.couple_id == couple.id)
    )
    total_milestones = count_result.scalar() or 0

    # Build upcoming events
    upcoming_events: List[dict] = []
    today = date.today()

    if couple.first_date:
        ann = _upcoming_anniversary(couple.first_date)
        if ann:
            upcoming_events.append(ann)

    # Proposal date
    proposal_result = await db.execute(
        select(Proposal)
        .where(Proposal.couple_id == couple.id)
        .order_by(Proposal.created_at.desc())
    )
    proposal = proposal_result.scalar_one_or_none()

    if proposal and proposal.planned_proposal_date and not proposal.she_said_yes:
        days_away = (proposal.planned_proposal_date.date() - today).days
        if days_away >= 0:
            upcoming_events.append({
                "title": "Proposal Day",
                "date": proposal.planned_proposal_date.date().isoformat(),
                "days_away": days_away,
                "icon": "💍",
                "type": "proposal",
            })

    # Sort by days_away
    upcoming_events.sort(key=lambda e: e["days_away"])

    return {
        "days_together": couple.days_together,
        "years_together": round(couple.years_together, 2),
        "total_milestones": total_milestones,
        "upcoming_events": upcoming_events[:5],  # max 5
    }
