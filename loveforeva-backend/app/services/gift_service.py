"""Gift Recommendations Service"""
from typing import Optional, List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime
from app.models.gift import Gift
from app.models.couple import Couple
from app.services.ai_service import ai_service
import logging

logger = logging.getLogger(__name__)


class GiftService:
    """Service for gift recommendations and tracking"""

    async def generate_gift_recommendations(
        self,
        db: AsyncSession,
        occasion: str,
        budget_min: float = 30,
        budget_max: float = 200,
        recipient_id: Optional[str] = None,
        couple_id: Optional[str] = None,
        group_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Generate AI gift recommendations for a couple or group"""

        try:
            recipient_interests = []
            recipient_hobbies = []
            previous_gifts = []

            # Try group-based lookup first, fall back to couple
            if group_id:
                from app.models.group import GroupMember
                member_result = await db.execute(
                    select(GroupMember).where(
                        GroupMember.group_id == group_id,
                        GroupMember.user_id == recipient_id,
                        GroupMember.status == "active",
                    )
                )
                member = member_result.scalar_one_or_none()
                if member and member.member_profile:
                    recipient_interests = member.member_profile.get("interests", [])
                    recipient_hobbies = member.member_profile.get("hobbies", [])

                prev_gifts_result = await db.execute(
                    select(Gift)
                    .where(Gift.group_id == group_id, Gift.recipient_user_id == recipient_id)
                    .order_by(Gift.occasion_date.desc())
                    .limit(10)
                )
                previous_gifts = [g.gift_name for g in prev_gifts_result.scalars().all()]
            elif couple_id:
                result = await db.execute(select(Couple).where(Couple.id == couple_id))
                couple = result.scalar_one_or_none()
                if couple:
                    if recipient_id == couple.user2_id:
                        profile = couple.user2_profile or {}
                    else:
                        profile = couple.user1_profile or {}
                    recipient_interests = profile.get("interests", [])
                    recipient_hobbies = profile.get("hobbies", [])

                prev_gifts_result = await db.execute(
                    select(Gift)
                    .where(Gift.couple_id == couple_id, Gift.recipient_user_id == recipient_id)
                    .order_by(Gift.occasion_date.desc())
                    .limit(10)
                )
                previous_gifts = [g.gift_name for g in prev_gifts_result.scalars().all()]

            recommendations = ai_service.generate_gift_recommendations(
                occasion=occasion,
                budget_min=budget_min,
                budget_max=budget_max,
                recipient_interests=recipient_interests,
                recipient_hobbies=recipient_hobbies,
                previous_gifts=previous_gifts,
            )

            enhanced_suggestions = await self._enhance_recommendations(recommendations)

            logger.info(f"Generated gift recommendations for group={group_id} couple={couple_id}")
            return {
                "success": True,
                "occasion": occasion,
                "suggestions": enhanced_suggestions,
                "cached": False
            }

        except Exception as e:
            logger.error(f"Gift recommendation generation failed: {e}")
            raise

    async def create_gift(
        self,
        db: AsyncSession,
        gifter_user_id: str,
        recipient_user_id: str,
        gift_name: str,
        couple_id: Optional[str] = None,
        group_id: Optional[str] = None,
        description: Optional[str] = None,
        category: str = "general",
        occasion: str = "other",
        occasion_date: Optional[datetime] = None,
        price: Optional[float] = None,
        vendor: Optional[str] = None,
        status: str = "wishlist",
    ) -> Gift:
        """Create a gift"""

        gift = Gift(
            couple_id=couple_id,
            group_id=group_id,
            gifter_user_id=gifter_user_id,
            recipient_user_id=recipient_user_id,
            gift_name=gift_name,
            description=description,
            category=category,
            occasion=occasion,
            occasion_date=occasion_date or datetime.utcnow(),
            price=price,
            vendor=vendor,
            status=status,
        )

        db.add(gift)
        await db.commit()
        await db.refresh(gift)

        logger.info(f"Created gift: {gift.id}")
        return gift

    async def get_couple_gifts(
        self,
        db: AsyncSession,
        couple_id: Optional[str] = None,
        group_id: Optional[str] = None,
        status: Optional[str] = None,
        limit: int = 50,
    ) -> List[Gift]:
        """Get gifts for a couple or group"""

        if group_id:
            query = select(Gift).where(Gift.group_id == group_id)
        else:
            query = select(Gift).where(Gift.couple_id == couple_id)

        if status:
            query = query.where(Gift.status == status)

        query = query.order_by(Gift.occasion_date.desc()).limit(limit)

        result = await db.execute(query)
        return result.scalars().all()

    async def get_gift(
        self,
        db: AsyncSession,
        gift_id: str,
    ) -> Optional[Gift]:
        """Get a specific gift"""

        result = await db.execute(select(Gift).where(Gift.id == gift_id))
        return result.scalar_one_or_none()

    async def update_gift_status(
        self,
        db: AsyncSession,
        gift_id: str,
        status: str,
        received_date: Optional[datetime] = None,
        reaction: Optional[str] = None,
    ) -> Gift:
        """Update gift status and reaction"""

        result = await db.execute(select(Gift).where(Gift.id == gift_id))
        gift = result.scalar_one_or_none()

        if not gift:
            raise ValueError("Gift not found")

        gift.status = status

        if status == "delivered" and received_date:
            gift.received_date = received_date

        if reaction:
            gift.recipient_feedback = reaction

        db.add(gift)
        await db.commit()
        await db.refresh(gift)

        logger.info(f"Updated gift status: {gift_id}")
        return gift

    async def get_gift_stats(
        self,
        db: AsyncSession,
        couple_id: Optional[str] = None,
        group_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Get gift statistics for a couple or group"""

        if group_id:
            result = await db.execute(select(Gift).where(Gift.group_id == group_id))
        else:
            result = await db.execute(select(Gift).where(Gift.couple_id == couple_id))
        all_gifts = result.scalars().all()

        delivered = [g for g in all_gifts if g.status == "delivered"]
        pending = [g for g in all_gifts if g.status in ["wishlist", "purchased", "shipped"]]

        # Calculate spending
        spending = {}
        for gift in delivered:
            if gift.price:
                occasion = gift.occasion or "other"
                if occasion not in spending:
                    spending[occasion] = 0
                spending[occasion] += gift.price

        # Get most common occasions
        occasions = {}
        for gift in all_gifts:
            occasion = gift.occasion or "other"
            occasions[occasion] = occasions.get(occasion, 0) + 1

        # Calculate average ratings
        ratings = [g.recipient_rating for g in delivered if g.recipient_rating]
        avg_rating = sum(ratings) / len(ratings) if ratings else None

        return {
            "total_gifts_given": len(delivered),
            "total_gifts_planned": len(pending),
            "average_rating": round(avg_rating, 2) if avg_rating else None,
            "total_spending": round(sum(spending.values()), 2) if spending else 0,
            "spending_by_occasion": {k: round(v, 2) for k, v in spending.items()},
            "top_occasions": sorted(
                occasions.items(),
                key=lambda x: x[1],
                reverse=True
            )[:5],
        }

    async def _enhance_recommendations(
        self,
        recommendations: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Enhance recommendations with links/availability"""
        # This would integrate with Amazon/Etsy APIs
        # For now, return as-is
        return recommendations.get("suggestions", [])


# Singleton instance
gift_service = GiftService()
