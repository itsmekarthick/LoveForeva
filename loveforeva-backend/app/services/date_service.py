"""Date Ideas Service"""
from typing import Optional, List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from datetime import datetime
from app.models.date_idea import DateIdea, DateExecution
from app.models.couple import Couple
from app.schemas.common import ErrorResponse
from app.services.ai_service import ai_service
import logging

logger = logging.getLogger(__name__)


class DateService:
    """Service for date ideas and date planning"""

    async def generate_date_ideas(
        self,
        couple_id: str,
        db: AsyncSession,
        budget_min: float = 50,
        budget_max: float = 300,
        category: Optional[str] = None,
        location: Optional[str] = None,
        duration_minutes: Optional[int] = None,
    ) -> Dict[str, Any]:
        """Generate AI date ideas for a couple"""

        try:
            # Get couple profile
            result = await db.execute(select(Couple).where(Couple.id == couple_id))
            couple = result.scalar_one_or_none()

            if not couple:
                raise ValueError("Couple not found")

            # Get previous dates
            prev_dates_result = await db.execute(
                select(DateExecution)
                .where(DateExecution.couple_id == couple_id)
                .where(DateExecution.status == "completed")
                .order_by(DateExecution.actual_date.desc())
                .limit(5)
            )
            previous_dates = [
                {
                    "title": d.title,
                    "category": d.date_idea_id,
                    "rating": 4.5  # Would come from user feedback
                }
                for d in prev_dates_result.scalars().all()
            ]

            # Extract partner interests from couple data
            partner_interests = couple.user2_profile.get("interests", []) if couple.user2_profile else []
            partner_hobbies = couple.user2_profile.get("hobbies", []) if couple.user2_profile else []

            # Generate using AI
            idea = ai_service.generate_date_ideas(
                budget_min=budget_min,
                budget_max=budget_max,
                category=category,
                location=location,
                duration_minutes=duration_minutes,
                partner_interests=partner_interests,
                partner_hobbies=partner_hobbies,
                previous_dates=previous_dates,
            )

            logger.info(f"Generated date idea for couple {couple_id}")
            return {
                "success": True,
                "idea": idea,
                "cached": False
            }

        except Exception as e:
            logger.error(f"Date idea generation failed: {e}")
            raise

    async def create_date_idea(
        self,
        db: AsyncSession,
        couple_id: str,
        created_by_user_id: str,
        title: str,
        description: Optional[str] = None,
        category: str = "custom",
        budget_min: Optional[float] = None,
        budget_max: Optional[float] = None,
        estimated_cost: Optional[float] = None,
        itinerary: Optional[List[Dict]] = None,
        location: Optional[str] = None,
        what_to_bring: Optional[List[str]] = None,
        tips: Optional[str] = None,
    ) -> DateIdea:
        """Create a date idea"""

        date_idea = DateIdea(
            couple_id=couple_id,
            created_by_user_id=created_by_user_id,
            title=title,
            description=description,
            category=category,
            budget_min=budget_min,
            budget_max=budget_max,
            estimated_cost=estimated_cost,
            itinerary=itinerary or [],
            location=location,
            what_to_bring=what_to_bring or [],
            tips=tips,
            source="user_created",
            is_ai_generated=False,
        )

        db.add(date_idea)
        await db.commit()
        await db.refresh(date_idea)

        logger.info(f"Created date idea: {date_idea.id}")
        return date_idea

    async def get_couple_date_ideas(
        self,
        db: AsyncSession,
        couple_id: str,
        limit: int = 20,
    ) -> List[DateIdea]:
        """Get all date ideas for a couple"""

        result = await db.execute(
            select(DateIdea)
            .where(DateIdea.couple_id == couple_id)
            .order_by(DateIdea.created_at.desc())
            .limit(limit)
        )

        return result.scalars().all()

    async def get_date_idea(
        self,
        db: AsyncSession,
        date_idea_id: str,
    ) -> Optional[DateIdea]:
        """Get a specific date idea"""

        result = await db.execute(
            select(DateIdea).where(DateIdea.id == date_idea_id)
        )

        return result.scalar_one_or_none()

    async def track_completed_date(
        self,
        db: AsyncSession,
        couple_id: str,
        date_idea_id: Optional[str] = None,
        title: str = "Date",
        planned_date: Optional[datetime] = None,
        actual_date: Optional[datetime] = None,
        rating: Optional[float] = None,
        feedback: Optional[str] = None,
        actual_cost: Optional[float] = None,
        photos: Optional[List[str]] = None,
    ) -> DateExecution:
        """Track a completed date"""

        execution = DateExecution(
            couple_id=couple_id,
            date_idea_id=date_idea_id,
            title=title,
            planned_date=planned_date,
            actual_date=actual_date or datetime.utcnow(),
            status="completed",
            rating=rating,
            feedback=feedback,
            actual_cost=actual_cost,
            photos=photos or [],
            completed_at=datetime.utcnow(),
        )

        db.add(execution)
        await db.commit()
        await db.refresh(execution)

        logger.info(f"Tracked date execution: {execution.id}")
        return execution

    async def get_date_stats(
        self,
        db: AsyncSession,
        couple_id: str,
    ) -> Dict[str, Any]:
        """Get date statistics for a couple"""

        # Get all date executions
        result = await db.execute(
            select(DateExecution)
            .where(DateExecution.couple_id == couple_id)
        )
        executions = result.scalars().all()

        completed = [e for e in executions if e.status == "completed"]
        planned = [e for e in executions if e.status == "planned"]

        # Calculate averages
        ratings = [e.rating for e in completed if e.rating]
        avg_rating = sum(ratings) / len(ratings) if ratings else None

        costs = [e.actual_cost for e in completed if e.actual_cost]
        avg_cost = sum(costs) / len(costs) if costs else None

        # Calculate frequency
        if len(completed) >= 2:
            dates_completed = sorted(
                [e.actual_date or e.created_at for e in completed]
            )
            intervals = [
                (dates_completed[i] - dates_completed[i-1]).days
                for i in range(1, len(dates_completed))
            ]
            avg_days_between = sum(intervals) / len(intervals)
        else:
            avg_days_between = None

        return {
            "total_dates_completed": len(completed),
            "total_dates_planned": len(planned),
            "average_rating": round(avg_rating, 2) if avg_rating else None,
            "average_cost": round(avg_cost, 2) if avg_cost else None,
            "average_days_between_dates": round(avg_days_between, 1) if avg_days_between else None,
            "date_count_by_category": self._count_by_category(completed),
        }

    def _count_by_category(self, executions: List[DateExecution]) -> Dict[str, int]:
        """Count dates by category"""
        counts = {}
        for execution in executions:
            # Would need to join with DateIdea to get category
            # For now, return empty
            pass
        return counts


# Singleton instance
date_service = DateService()
