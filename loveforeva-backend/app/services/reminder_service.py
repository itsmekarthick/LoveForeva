"""Reminder Service for smart reminders and suggestions"""
from typing import Optional, List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from datetime import datetime, timedelta
from app.models.reminder import Reminder, ReminderSuggestion, ReminderTemplate
from app.models.couple import Couple
from app.models.milestone import Milestone
from app.models.gift import Gift
from app.models.date_idea import DateExecution
from app.services.ai_service import ai_service
import logging

logger = logging.getLogger(__name__)


class ReminderService:
    """Service for managing reminders and AI suggestions"""

    async def create_reminder(
        self,
        db: AsyncSession,
        user_id: str,
        title: str,
        couple_id: Optional[str] = None,
        group_id: Optional[str] = None,
        description: Optional[str] = None,
        reminder_type: str = "custom",
        event_date: Optional[datetime] = None,
        event_time: Optional[str] = None,
        is_all_day: bool = True,
        is_recurring: bool = False,
        recurrence_type: Optional[str] = None,
        alert_times: Optional[List[Dict]] = None,
        notify_via_push: bool = True,
        notify_via_email: bool = False,
        notify_via_sms: bool = False,
    ) -> Reminder:
        """Create a reminder"""

        reminder = Reminder(
            couple_id=couple_id,
            group_id=group_id,
            user_id=user_id,
            title=title,
            description=description,
            reminder_type=reminder_type,
            event_date=event_date.date() if event_date else datetime.utcnow().date(),
            event_time=event_time,
            is_all_day=is_all_day,
            is_recurring=is_recurring,
            recurrence_type=recurrence_type,
            alert_times=alert_times or [{"days_before": 7, "time": "09:00"}],
            notify_via_push=notify_via_push,
            notify_via_email=notify_via_email,
            notify_via_sms=notify_via_sms,
            status="active",
        )

        db.add(reminder)
        await db.commit()
        await db.refresh(reminder)

        logger.info(f"Created reminder: {reminder.id}")
        return reminder

    async def get_upcoming_reminders(
        self,
        db: AsyncSession,
        user_id: str,
        days_ahead: int = 30,
    ) -> List[Reminder]:
        """Get upcoming reminders for user"""

        end_date = datetime.utcnow() + timedelta(days=days_ahead)

        result = await db.execute(
            select(Reminder).where(
                and_(
                    Reminder.user_id == user_id,
                    Reminder.status == "active",
                    Reminder.event_date <= end_date.date()
                )
            ).order_by(Reminder.event_date)
        )

        return result.scalars().all()

    async def get_reminder(
        self,
        db: AsyncSession,
        reminder_id: str,
    ) -> Optional[Reminder]:
        """Get a specific reminder"""

        result = await db.execute(
            select(Reminder).where(Reminder.id == reminder_id)
        )

        return result.scalar_one_or_none()

    async def snooze_reminder(
        self,
        db: AsyncSession,
        reminder_id: str,
        snooze_until: datetime,
    ) -> Reminder:
        """Snooze a reminder"""

        result = await db.execute(
            select(Reminder).where(Reminder.id == reminder_id)
        )
        reminder = result.scalar_one_or_none()

        if not reminder:
            raise ValueError("Reminder not found")

        reminder.snoozed_until = snooze_until
        reminder.status = "snoozed"

        db.add(reminder)
        await db.commit()
        await db.refresh(reminder)

        logger.info(f"Snoozed reminder: {reminder_id}")
        return reminder

    async def complete_reminder(
        self,
        db: AsyncSession,
        reminder_id: str,
    ) -> Reminder:
        """Mark reminder as completed"""

        result = await db.execute(
            select(Reminder).where(Reminder.id == reminder_id)
        )
        reminder = result.scalar_one_or_none()

        if not reminder:
            raise ValueError("Reminder not found")

        reminder.status = "completed"
        reminder.completed_at = datetime.utcnow()

        db.add(reminder)
        await db.commit()
        await db.refresh(reminder)

        logger.info(f"Completed reminder: {reminder_id}")
        return reminder

    async def generate_smart_suggestions(
        self,
        db: AsyncSession,
        couple_id: str,
        user_id: str,
    ) -> List[ReminderSuggestion]:
        """Generate AI-powered reminder suggestions"""

        try:
            # Get couple's history
            couple_result = await db.execute(
                select(Couple).where(Couple.id == couple_id)
            )
            couple = couple_result.scalar_one_or_none()

            if not couple:
                raise ValueError("Couple not found")

            milestones = await self._get_couple_milestones(db, couple_id)
            gifts = await self._get_couple_gifts(db, couple_id)
            dates = await self._get_couple_dates(db, couple_id)

            # Generate suggestions based on patterns
            suggestions = []

            # 1. Anniversary suggestions
            anniversary_sugg = await self._suggest_anniversaries(db, couple, milestones)
            suggestions.extend(anniversary_sugg)

            # 2. Gift timing suggestions
            gift_sugg = await self._suggest_gift_dates(gifts)
            suggestions.extend(gift_sugg)

            # 3. Date night suggestions
            date_sugg = await self._suggest_date_nights(dates)
            suggestions.extend(date_sugg)

            # 4. AI-generated custom suggestions
            ai_sugg = await self._generate_ai_suggestions(
                couple_id=couple_id,
                milestones=milestones,
                gifts=gifts,
                dates=dates,
            )
            suggestions.extend(ai_sugg)

            # Save to database
            for sugg_data in suggestions:
                suggestion = ReminderSuggestion(
                    couple_id=couple_id,
                    user_id=user_id,
                    **sugg_data
                )
                db.add(suggestion)

            await db.commit()

            logger.info(f"Generated {len(suggestions)} reminder suggestions")
            return suggestions

        except Exception as e:
            logger.error(f"Suggestion generation failed: {e}")
            raise

    async def _suggest_anniversaries(
        self,
        db: AsyncSession,
        couple: Couple,
        milestones: List[Milestone],
    ) -> List[Dict[str, Any]]:
        """Suggest anniversary reminders"""

        suggestions = []

        if couple.first_date:
            today = datetime.utcnow().date()
            next_anniversary = couple.first_date.replace(year=today.year + 1).date()

            # Check if reminder already exists
            existing = await db.execute(
                select(Reminder).where(
                    and_(
                        Reminder.couple_id == couple.id,
                        Reminder.event_date == next_anniversary,
                        Reminder.reminder_type == "anniversary"
                    )
                )
            )

            if not existing.scalar_one_or_none():
                years = (today - couple.first_date.date()).days // 365

                suggestions.append({
                    "suggested_title": f"{years + 1} Year Anniversary",
                    "suggested_description": "Celebrate your relationship milestone",
                    "suggested_date": next_anniversary,
                    "suggested_type": "milestone",
                    "reasoning": f"You've been together for {years} years",
                    "confidence_score": 0.95,
                    "source": "anniversary_pattern"
                })

        return suggestions

    async def _suggest_gift_dates(
        self,
        gifts: List[Gift],
    ) -> List[Dict[str, Any]]:
        """Suggest gift reminders based on patterns"""

        suggestions = []

        # Group by occasion
        occasions = {}
        for gift in gifts:
            occasion = gift.occasion or "other"
            if occasion not in occasions:
                occasions[occasion] = []
            occasions[occasion].append(gift.occasion_date)

        # For recurring occasions, suggest reminder
        today = datetime.utcnow().date()

        for occasion, dates in occasions.items():
            if len(dates) >= 2:
                # Get last occurrence
                sorted_dates = sorted([d.date() if hasattr(d, 'date') else d for d in dates])
                last_date = sorted_dates[-1]

                # Same date next year
                next_reminder = last_date.replace(year=today.year + 1)

                if next_reminder > today:
                    suggestions.append({
                        "suggested_title": f"{occasion} Gift Reminder",
                        "suggested_description": f"Time to shop for {occasion}",
                        "suggested_date": next_reminder,
                        "suggested_type": "gift",
                        "reasoning": f"You regularly give gifts for {occasion}",
                        "confidence_score": 0.85,
                        "source": "gift_history_pattern"
                    })

        return suggestions

    async def _suggest_date_nights(
        self,
        dates: List[DateExecution],
    ) -> List[Dict[str, Any]]:
        """Suggest date night reminders"""

        suggestions = []

        completed_dates = [d for d in dates if d.status == "completed" and d.actual_date]

        if len(completed_dates) >= 3:
            sorted_dates = sorted(completed_dates, key=lambda d: d.actual_date)

            # Calculate average interval
            intervals = []
            for i in range(1, len(sorted_dates)):
                days = (sorted_dates[i].actual_date - sorted_dates[i-1].actual_date).days
                intervals.append(days)

            if intervals:
                avg_interval = sum(intervals) / len(intervals)
                last_date = sorted_dates[-1].actual_date.date()
                next_suggestion = last_date + timedelta(days=int(avg_interval))

                today = datetime.utcnow().date()
                if next_suggestion > today:
                    suggestions.append({
                        "suggested_title": "Plan a Date Night",
                        "suggested_description": "It's been a while since your last date",
                        "suggested_date": next_suggestion,
                        "suggested_type": "date",
                        "reasoning": f"You typically date every {int(avg_interval)} days",
                        "confidence_score": 0.75,
                        "source": "date_frequency_pattern"
                    })

        return suggestions

    async def _generate_ai_suggestions(
        self,
        couple_id: str,
        milestones: List[Milestone],
        gifts: List[Gift],
        dates: List[DateExecution],
    ) -> List[Dict[str, Any]]:
        """Generate AI-powered suggestions"""

        try:
            relationship_data = {
                "milestones": [
                    {"title": m.title, "date": str(m.milestone_date)}
                    for m in milestones[:10]
                ],
                "gifts": [
                    {"name": g.gift_name, "occasion": g.occasion}
                    for g in gifts[:10]
                ],
                "dates": len([d for d in dates if d.status == "completed"])
            }

            result = ai_service.generate_reminder_suggestions(relationship_data)

            suggestions = []
            for sugg in result.get("suggestions", []):
                suggestions.append({
                    "suggested_title": sugg.get("title"),
                    "suggested_description": sugg.get("description"),
                    "suggested_date": datetime.fromisoformat(sugg.get("suggestedDate")).date(),
                    "suggested_type": sugg.get("type"),
                    "reasoning": sugg.get("reasoning"),
                    "confidence_score": float(sugg.get("confidenceScore", 0.7)),
                    "source": "ai_generated"
                })

            return suggestions

        except Exception as e:
            logger.error(f"AI suggestion generation failed: {e}")
            return []

    async def _get_couple_milestones(
        self,
        db: AsyncSession,
        couple_id: str,
    ) -> List[Milestone]:
        """Get couple's milestones"""

        result = await db.execute(
            select(Milestone).where(Milestone.couple_id == couple_id)
        )
        return result.scalars().all()

    async def _get_couple_gifts(
        self,
        db: AsyncSession,
        couple_id: str,
    ) -> List[Gift]:
        """Get couple's gifts"""

        result = await db.execute(
            select(Gift).where(Gift.couple_id == couple_id)
        )
        return result.scalars().all()

    async def _get_couple_dates(
        self,
        db: AsyncSession,
        couple_id: str,
    ) -> List[DateExecution]:
        """Get couple's dates"""

        result = await db.execute(
            select(DateExecution).where(DateExecution.couple_id == couple_id)
        )
        return result.scalars().all()


# Singleton instance
reminder_service = ReminderService()
