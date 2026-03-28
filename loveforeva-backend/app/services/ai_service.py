"""AI Service using Anthropic Claude API"""
import json
import os
from typing import Optional, Dict, Any, List
from anthropic import Anthropic
from app.config import settings
import logging

logger = logging.getLogger(__name__)


class AIService:
    """Service for AI-powered features using Anthropic Claude"""

    def __init__(self):
        # In testing environment, skip API initialization
        if os.environ.get("ENVIRONMENT") == "testing":
            self.client = None
            self.model = "claude-3-sonnet-20240229"
            return

        self.client = Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.model = settings.ANTHROPIC_MODEL

    def generate_date_ideas(
        self,
        budget_min: float,
        budget_max: float,
        category: Optional[str] = None,
        location: Optional[str] = None,
        duration_minutes: Optional[int] = None,
        partner_interests: Optional[List[str]] = None,
        partner_hobbies: Optional[List[str]] = None,
        previous_dates: Optional[List[Dict]] = None,
    ) -> Dict[str, Any]:
        """Generate AI-powered date ideas"""

        prompt = self._build_date_prompt(
            budget_min=budget_min,
            budget_max=budget_max,
            category=category,
            location=location,
            duration_minutes=duration_minutes,
            partner_interests=partner_interests,
            partner_hobbies=partner_hobbies,
            previous_dates=previous_dates,
        )

        response_schema = {
            "title": "string",
            "description": "string",
            "category": "string",
            "budgetLevel": "string",
            "estimatedCost": "number",
            "durationMinutes": "integer",
            "itinerary": [
                {
                    "step": "integer",
                    "time": "string",
                    "activity": "string",
                    "location": "string",
                    "cost": "number",
                    "notes": "string"
                }
            ],
            "whatToBring": ["string"],
            "tips": "string",
            "bookingLinks": [
                {
                    "provider": "string",
                    "url": "string",
                    "commission": "string"
                }
            ]
        }

        return self.generate_structured(
            prompt=prompt,
            response_schema=response_schema,
            temperature=0.9
        )

    def generate_gift_recommendations(
        self,
        occasion: str,
        budget_min: float,
        budget_max: float,
        recipient_interests: Optional[List[str]] = None,
        recipient_hobbies: Optional[List[str]] = None,
        previous_gifts: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        """Generate AI gift recommendations"""

        prompt = self._build_gift_prompt(
            occasion=occasion,
            budget_min=budget_min,
            budget_max=budget_max,
            interests=recipient_interests,
            hobbies=recipient_hobbies,
            previous_gifts=previous_gifts,
        )

        response_schema = {
            "suggestions": [
                {
                    "giftIdea": "string",
                    "category": "string",
                    "estimatedPrice": "number",
                    "reasoning": "string",
                    "searchTerms": ["string"],
                    "personalizationTips": "string"
                }
            ]
        }

        return self.generate_structured(
            prompt=prompt,
            response_schema=response_schema,
            temperature=0.8
        )

    def generate_reminder_suggestions(
        self,
        relationship_data: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Generate AI-powered reminder suggestions"""

        prompt = self._build_reminder_suggestion_prompt(relationship_data)

        response_schema = {
            "suggestions": [
                {
                    "title": "string",
                    "description": "string",
                    "suggestedDate": "string",  # YYYY-MM-DD
                    "type": "string",
                    "reasoning": "string",
                    "confidenceScore": "number"
                }
            ]
        }

        return self.generate_structured(
            prompt=prompt,
            response_schema=response_schema,
            temperature=0.7
        )

    def generate_structured(
        self,
        prompt: str,
        response_schema: Dict[str, Any],
        temperature: float = 1.0,
    ) -> Dict[str, Any]:
        """Generate structured JSON response from Claude"""

        system_prompt = """You are a helpful AI assistant for the LoveForeva social planning platform.

Your task is to generate helpful, creative, and personalized suggestions for groups — whether couples, friend groups, families, or travel parties.

Always respond with VALID JSON that matches the requested schema exactly.
Do not include any text outside the JSON.
Do not use markdown code blocks.
Return ONLY the JSON object."""

        schema_prompt = f"""{prompt}

Return ONLY valid JSON matching this exact schema (no markdown, no extra text):
{json.dumps(response_schema, indent=2)}"""

        try:
            message = self.client.messages.create(
                model=self.model,
                max_tokens=2000,
                temperature=temperature,
                system=system_prompt,
                messages=[
                    {"role": "user", "content": schema_prompt}
                ]
            )

            response_text = message.content[0].text if message.content else ""

            # Clean up response
            response_text = response_text.strip()
            if response_text.startswith("```"):
                response_text = response_text.split("```")[1]
            if response_text.startswith("json"):
                response_text = response_text[4:]
            response_text = response_text.strip()

            result = json.loads(response_text)
            logger.info(f"AI generation successful")
            return result

        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse AI response: {e}")
            raise ValueError(f"Invalid JSON response from AI: {e}")
        except Exception as e:
            logger.error(f"AI generation failed: {e}")
            raise

    def _build_date_prompt(
        self,
        budget_min: float,
        budget_max: float,
        category: Optional[str] = None,
        location: Optional[str] = None,
        duration_minutes: Optional[int] = None,
        partner_interests: Optional[List[str]] = None,
        partner_hobbies: Optional[List[str]] = None,
        previous_dates: Optional[List[Dict]] = None,
    ) -> str:
        """Build date idea generation prompt"""

        prompt = f"""Generate ONE creative, unique, and memorable date idea.

Budget: ${budget_min} - ${budget_max}"""

        if category:
            prompt += f"\nCategory: {category}"
        if location:
            prompt += f"\nLocation: {location}"
        if duration_minutes:
            prompt += f"\nDuration: {duration_minutes} minutes"

        if partner_interests or partner_hobbies:
            prompt += "\n\nPartner Preferences:"
            if partner_interests:
                prompt += f"\nInterests: {', '.join(partner_interests)}"
            if partner_hobbies:
                prompt += f"\nHobbies: {', '.join(partner_hobbies)}"

        if previous_dates:
            prompt += "\n\nPrevious Dates (avoid repetition):"
            for i, date in enumerate(previous_dates[:5], 1):
                prompt += f"\n{i}. {date.get('title')} ({date.get('category')})"

        prompt += """

Create a detailed date plan with:
1. Specific activities and attractions (not generic)
2. Step-by-step itinerary with times
3. Realistic costs
4. What to bring
5. Pro tips
6. Booking links if applicable

Make it romantic, thoughtful, and personalized to their interests."""

        return prompt

    def _build_gift_prompt(
        self,
        occasion: str,
        budget_min: float,
        budget_max: float,
        interests: Optional[List[str]] = None,
        hobbies: Optional[List[str]] = None,
        previous_gifts: Optional[List[str]] = None,
    ) -> str:
        """Build gift recommendation prompt"""

        prompt = f"""Suggest 10-15 specific, thoughtful gift ideas for {occasion}.

Budget: ${budget_min} - ${budget_max}"""

        if interests or hobbies:
            prompt += "\n\nRecipient Profile:"
            if interests:
                prompt += f"\nInterests: {', '.join(interests)}"
            if hobbies:
                prompt += f"\nHobbies: {', '.join(hobbies)}"

        if previous_gifts:
            prompt += "\n\nPrevious Gifts (avoid these):"
            for i, gift in enumerate(previous_gifts[:10], 1):
                prompt += f"\n{i}. {gift}"

        prompt += """

For each suggestion provide:
1. Specific product name or type (easily searchable)
2. Why this gift is perfect
3. Category
4. Estimated price
5. Personalization tips if applicable

Focus on SPECIFIC products, not generic categories."""

        return prompt

    def _build_reminder_suggestion_prompt(
        self,
        relationship_data: Dict[str, Any],
    ) -> str:
        """Build reminder suggestion prompt"""

        prompt = """Analyze this couple's relationship data and suggest 3-5 important reminders they should set.

Relationship Data:"""

        if relationship_data.get("milestones"):
            prompt += "\n\nMilestones:"
            for m in relationship_data["milestones"][:10]:
                prompt += f"\n- {m.get('title')} ({m.get('date')})"

        if relationship_data.get("gifts"):
            prompt += "\n\nGift History:"
            for g in relationship_data["gifts"][:10]:
                prompt += f"\n- {g.get('name')} for {g.get('occasion')}"

        if relationship_data.get("dates"):
            prompt += f"\n\nDate Frequency: {relationship_data.get('dates')} dates completed"

        prompt += """

Suggest reminders for:
1. Important upcoming anniversaries or dates
2. Special occasions personalized to their relationship
3. Regular activities that strengthen the relationship
4. Thoughtful gestures based on their patterns

For each suggestion provide:
- Title
- Description
- Suggested date (YYYY-MM-DD)
- Type (milestone/gift/date/custom)
- Why this reminder matters for their relationship"""

        return prompt


# Singleton instance
ai_service = AIService()
