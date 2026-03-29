"""Itinerary service - AI-powered itinerary generation for groups"""
import json
import logging
from typing import Optional, List, Dict, Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.services.ai_service import ai_service

logger = logging.getLogger(__name__)


class ItineraryService:
    """Service for generating AI-powered itineraries tailored to group type."""

    @staticmethod
    async def generate_itinerary(
        db: AsyncSession,
        group: Any = None,
        budget_min: Optional[float] = None,
        budget_max: Optional[float] = None,
        category: Optional[str] = None,
        location: Optional[str] = None,
        duration_days: int = 1,
        preferences: Optional[Dict[str, Any]] = None,
    ) -> List[Dict[str, Any]]:
        """Generate AI itinerary suggestions based on group type and preferences."""

        prompt = ItineraryService._build_prompt(
            group=group,
            budget_min=budget_min,
            budget_max=budget_max,
            category=category,
            location=location,
            duration_days=duration_days,
            preferences=preferences,
        )

        response_schema = {
            "itineraries": [
                {
                    "title": "string",
                    "description": "string",
                    "category": "string",
                    "estimatedCost": "number",
                    "days": [
                        {
                            "dayNumber": "integer",
                            "title": "string",
                            "activities": [
                                {
                                    "stepNumber": "integer",
                                    "time": "string",
                                    "activity": "string",
                                    "description": "string",
                                    "location": "string",
                                    "estimatedCost": "number",
                                    "durationMinutes": "integer",
                                }
                            ],
                        }
                    ],
                    "whatToBring": ["string"],
                    "tips": "string",
                    "tags": ["string"],
                }
            ]
        }

        result = ai_service.generate_structured(
            prompt=prompt,
            response_schema=response_schema,
            temperature=0.9,
        )

        return result.get("itineraries", [])

    @staticmethod
    def _build_prompt(
        group: Any,
        budget_min: Optional[float],
        budget_max: Optional[float],
        category: Optional[str],
        location: Optional[str],
        duration_days: int,
        preferences: Optional[Dict[str, Any]],
    ) -> str:
        """Build AI prompt tailored to group type or solo user."""

        if group is None:
            # Solo/personal mode
            context_line = "Plan a personal itinerary for a solo traveler."
            group_name = None
            group_type = None
        else:
            group_type = group.group_type or "custom"
            member_count = group.member_count or 2

            type_context = {
                "couple": "Plan a romantic experience for a couple.",
                "trip": f"Plan a travel itinerary for a group of {member_count} travelers.",
                "friends": f"Plan fun group activities for {member_count} friends hanging out.",
                "family": f"Plan a family-friendly outing for a family of {member_count}.",
                "custom": f"Plan activities for a group of {member_count} people.",
            }
            context_line = type_context.get(group_type, type_context["custom"])
            group_name = group.name

        prompt = f"""Generate 2-3 creative, detailed itinerary suggestions.

Context: {context_line}
Duration: {duration_days} day(s)"""

        if group_name:
            prompt += f"\nGroup name: {group_name}"

        if budget_min is not None or budget_max is not None:
            budget_str = ""
            if budget_min is not None:
                budget_str += f"${budget_min}"
            if budget_max is not None:
                budget_str += f" - ${budget_max}" if budget_str else f"up to ${budget_max}"
            prompt += f"\nBudget: {budget_str}"

        if category:
            prompt += f"\nCategory: {category}"
        if location:
            prompt += f"\nLocation: {location}"

        # Trip-specific fields
        if group and group_type == "trip":
            if getattr(group, "trip_destination", None):
                prompt += f"\nDestination: {group.trip_destination}"
            if getattr(group, "trip_start_date", None):
                prompt += f"\nTrip dates: {group.trip_start_date} to {getattr(group, 'trip_end_date', 'open')}"

        # Couple-specific hints
        if group and group_type == "couple":
            if getattr(group, "relationship_status", None):
                prompt += f"\nRelationship status: {group.relationship_status}"

        if preferences:
            prompt += f"\nPreferences: {json.dumps(preferences)}"

        prompt += """

For each itinerary provide:
1. A catchy title and description
2. Day-by-day breakdown with timed activities
3. Specific venues and locations (not generic)
4. Realistic cost estimates per activity
5. What to bring
6. Practical tips
7. Relevant tags for categorization

Make suggestions diverse - vary budget levels, activity types, and energy levels."""

        return prompt
