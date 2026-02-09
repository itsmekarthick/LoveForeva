"""Seed database with mock data for development"""
import asyncio
import os
import sys
from datetime import datetime, timedelta, time
import uuid

# Set development environment before any app imports
os.environ.setdefault("ENVIRONMENT", "development")
os.environ.setdefault("DATABASE_URL", "sqlite+aiosqlite:///./loveforeva_dev.db")

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

from app.core.database import Base
from app.core.security import get_password_hash
from app.models.user import User
from app.models.couple import Couple
from app.models.milestone import Milestone
from app.models.date_idea import DateIdea, DateExecution
from app.models.gift import Gift
from app.models.proposal import Proposal
from app.models.reminder import Reminder
from app.config import settings


async def seed_database():
    """Seed database with mock data"""

    # Create engine
    engine = create_async_engine(settings.DATABASE_URL, echo=False)

    # Create tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Create session
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with async_session() as session:
        print("[*] Seeding database with mock data...")

        # Create Users
        user1_id = str(uuid.uuid4())
        user2_id = str(uuid.uuid4())

        user1 = User(
            id=user1_id,
            email="sarah@example.com",
            first_name="Sarah",
            last_name="Johnson",
            password_hash=get_password_hash("password123"),
            is_active=True,
            is_verified=True,
            avatar_url="https://api.dicebear.com/7.x/avataaars/svg?seed=sarah",
            bio="Travel enthusiast and coffee lover",
            profile_complete=True,
        )

        user2 = User(
            id=user2_id,
            email="mike@example.com",
            first_name="Mike",
            last_name="Anderson",
            password_hash=get_password_hash("password123"),
            is_active=True,
            is_verified=True,
            avatar_url="https://api.dicebear.com/7.x/avataaars/svg?seed=mike",
            bio="Tech geek and music producer",
            profile_complete=True,
        )

        session.add(user1)
        session.add(user2)
        await session.flush()

        # Create Couple
        couple_id = str(uuid.uuid4())
        couple = Couple(
            id=couple_id,
            user1_id=user1_id,
            user2_id=user2_id,
            couple_name="Sarah & Mike",
            relationship_status="married",
            first_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime(2018, 6, 15),
            engagement_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime(2021, 12, 24),
            wedding_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime(2023, 7, 20),
            currency="USD",
            timezone="America/New_York",
            language="en",
            user1_profile={
                "interests": ["travel", "photography", "cooking"],
                "hobbies": ["hiking", "yoga", "reading"],
            },
            user2_profile={
                "interests": ["music", "gaming", "technology"],
                "hobbies": ["producing music", "coding", "gaming"],
            },
        )
        session.add(couple)
        await session.flush()

        # Create Milestones
        milestones = [
            Milestone(
                id=str(uuid.uuid4()),
                couple_id=couple_id,
                title="First Met",
                milestone_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime(2018, 6, 15),
                description="The day we met at Sarah's friend's party",
                milestone_type="first_date",
                photos=[],
                is_featured=True,
            ),
            Milestone(
                id=str(uuid.uuid4()),
                couple_id=couple_id,
                title="First Trip Together",
                milestone_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime(2019, 7, 10),
                description="Amazing week in Paris",
                milestone_type="custom",
                photos=[],
                is_featured=True,
            ),
            Milestone(
                id=str(uuid.uuid4()),
                couple_id=couple_id,
                title="Engagement",
                milestone_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime(2021, 12, 24),
                description="Mike proposed with grandma's ring on Christmas Eve",
                milestone_type="engagement",
                photos=[],
                is_featured=True,
            ),
            Milestone(
                id=str(uuid.uuid4()),
                couple_id=couple_id,
                title="Wedding Day",
                milestone_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime(2023, 7, 20),
                description="Best day of our lives. Married at the beach",
                milestone_type="marriage",
                photos=[],
                is_featured=True,
            ),
        ]

        for milestone in milestones:
            session.add(milestone)
        await session.flush()

        # Create Date Ideas
        date_ideas = [
            DateIdea(
                id=str(uuid.uuid4()),
                couple_id=couple_id,
                created_by_user_id=user1_id,
                title="Sunset Picnic at Central Park",
                description="Bring wine, cheese, and watch the sunset",
                category="romantic",
                budget_min=30,
                budget_max=75,
                estimated_cost=50,
                duration_minutes=180,
                location="Central Park, New York",
                itinerary=[
                    {"step": 1, "time": "18:00", "activity": "Pick up supplies", "cost": 35},
                    {"step": 2, "time": "18:30", "activity": "Head to picnic spot", "cost": 0},
                    {"step": 3, "time": "19:00", "activity": "Enjoy food and watch sunset", "cost": 0},
                ],
                is_public=True,
                likes_count=42,
            ),
            DateIdea(
                id=str(uuid.uuid4()),
                couple_id=couple_id,
                created_by_user_id=user2_id,
                title="Concert and Late Night Diner",
                description="Live music followed by comfort food",
                category="fun",
                budget_min=80,
                budget_max=150,
                estimated_cost=120,
                duration_minutes=240,
                location="Brooklyn, New York",
                itinerary=[
                    {"step": 1, "time": "19:30", "activity": "Concert at Music Hall", "cost": 90},
                    {"step": 2, "time": "21:30", "activity": "Head to diner", "cost": 0},
                    {"step": 3, "time": "22:00", "activity": "Late night food and chat", "cost": 30},
                ],
                is_public=True,
                likes_count=38,
            ),
        ]

        for date_idea in date_ideas:
            session.add(date_idea)
        await session.flush()

        # Create Date Executions (completed dates)
        date_executions = [
            DateExecution(
                id=str(uuid.uuid4()),
                couple_id=couple_id,
                date_idea_id=date_ideas[0].id,
                title="Sunset Picnic at Central Park",
                planned_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime.now() - timedelta(days=7),
                actual_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime.now() - timedelta(days=7),
                status="completed",
                rating=4.8,
                feedback="Perfect evening! Sunset was breathtaking.",
                actual_cost=55,
                photos=[],
            ),
        ]

        for date_exec in date_executions:
            session.add(date_exec)
        await session.flush()

        # Create Gifts
        gifts = [
            Gift(
                id=str(uuid.uuid4()),
                couple_id=couple_id,
                gifter_user_id=user1_id,
                recipient_user_id=user2_id,
                gift_name="Vintage Vinyl Record Collection",
                description="A collection of classic albums for the home studio",
                category="hobby",
                price=245,
                status="delivered",
                occasion="Anniversary",
                occasion_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime.now() - timedelta(days=2),
                vendor="Discogs",
                is_surprise=True,
            ),
            Gift(
                id=str(uuid.uuid4()),
                couple_id=couple_id,
                gifter_user_id=user2_id,
                recipient_user_id=user1_id,
                gift_name="Couples Spa Weekend",
                description="Relaxation package at Mountain Resort Spa",
                category="experience",
                price=575,
                status="delivered",
                occasion="Birthday",
                occasion_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime.now() - timedelta(days=30),
                vendor="Mountain Resort Spa",
                is_surprise=True,
            ),
        ]

        for gift in gifts:
            session.add(gift)
        await session.flush()

        # Create Proposal
        proposal = Proposal(
            id=str(uuid.uuid4()),
            couple_id=couple_id,
            planner_user_id=user2_id,
            recipient_user_id=user1_id,
            title="The Proposal",
            vision="Romantic beachside proposal at sunset",
            planning_stage="completed",
            proposal_type="surprise",
            location_preference="beach",
            location_description="Montauk Beach, Long Island",
            budget=5000,
            planned_proposal_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime(2021, 12, 24),
            actual_proposal_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime(2021, 12, 24),
            she_said_yes=True,
            said_yes_date=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0) if "milestone_date" in str(datetime) else datetime(2021, 12, 24),
            ring_details={
                "style": "solitaire",
                "metal": "white gold",
                "carat": 1.2,
                "budget": 4500,
            },
            ring_cost=4300,
            proposal_photos=[],
            engagement_announcement_text="She said YES. So excited to marry my best friend",
        )
        session.add(proposal)
        await session.flush()

        # Create Reminders
        reminder1 = Reminder(
            id=str(uuid.uuid4()),
            user_id=user1_id,
            couple_id=couple_id,
            title="Mikes Birthday",
            description="Dont forget to plan something special",
            reminder_type="birthday",
            category="special",
            event_date=(datetime.now() + timedelta(days=45)).date(),
            is_all_day=True,
            is_recurring=True,
            recurrence_type="yearly",
            alert_times=[
                {"days_before": 7, "time": "09:00"},
                {"days_before": 1, "time": "10:00"},
            ],
            notify_via_push=True,
            notify_via_email=True,
            status="active",
            priority="high",
        )

        reminder2 = Reminder(
            id=str(uuid.uuid4()),
            user_id=user2_id,
            couple_id=couple_id,
            title="Anniversary Trip",
            description="Book the resort we talked about",
            reminder_type="date",
            event_date=(datetime.now() + timedelta(days=120)).date(),
            event_time=time(9, 0),
            is_all_day=False,
            alert_times=[
                {"days_before": 30, "time": "09:00"},
                {"days_before": 7, "time": "09:00"},
            ],
            notify_via_push=True,
            notify_via_email=True,
            status="active",
            priority="normal",
        )

        session.add(reminder1)
        session.add(reminder2)
        await session.flush()

        # Commit all
        await session.commit()

        print("[+] Database seeded successfully")
        print("    - Created 2 users: sarah@example.com, mike@example.com")
        print("    - Created 1 couple: Sarah and Mike")
        print("    - Created 4 milestones")
        print("    - Created 2 date ideas and 1 completed date")
        print("    - Created 2 gifts")
        print("    - Created 1 proposal")
        print("    - Created 2 reminders")
        print("")
        print("[*] Test login credentials:")
        print("    Email: sarah@example.com")
        print("    Password: password123")

    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed_database())
