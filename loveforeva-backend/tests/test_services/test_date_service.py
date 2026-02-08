"""Tests for the Date Service"""
import pytest
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import insert

from app.models.user import User
from app.models.couple import Couple
from app.models.date_idea import DateIdea, DateExecution
from app.services.date_service import date_service
from app.core.security import get_password_hash


@pytest.fixture
async def test_users(test_db: AsyncSession):
    """Create test users"""
    user1 = User(
        id="550e8400-e29b-41d4-a716-446655440001",
        email="user1@example.com",
        first_name="John",
        last_name="Doe",
        password_hash=get_password_hash("password123"),
        is_active=True,
    )
    user2 = User(
        id="550e8400-e29b-41d4-a716-446655440002",
        email="user2@example.com",
        first_name="Jane",
        last_name="Doe",
        password_hash=get_password_hash("password123"),
        is_active=True,
    )

    test_db.add(user1)
    test_db.add(user2)
    await test_db.commit()

    return user1, user2


@pytest.fixture
async def test_couple(test_db: AsyncSession, test_users):
    """Create a test couple"""
    user1, user2 = test_users

    couple = Couple(
        id="550e8400-e29b-41d4-a716-446655550001",
        user1_id="550e8400-e29b-41d4-a716-446655440001",
        user2_id="550e8400-e29b-41d4-a716-446655440002",
        first_date=datetime(2020, 1, 1),
        user2_profile={"interests": ["hiking", "movies"], "hobbies": ["cooking", "reading"]},
    )

    test_db.add(couple)
    await test_db.commit()
    await test_db.refresh(couple)

    return couple


@pytest.mark.asyncio
async def test_create_date_idea(test_db: AsyncSession, test_couple):
    """Test creating a date idea"""
    date_idea = await date_service.create_date_idea(
        db=test_db,
        couple_id=test_couple.id,
        created_by_user_id="550e8400-e29b-41d4-a716-446655440001",
        title="Dinner at Italian Restaurant",
        description="Nice evening at a local Italian place",
        category="dining",
        budget_min=50,
        budget_max=100,
        estimated_cost=75,
        location="Downtown",
    )

    assert date_idea is not None
    assert date_idea.id is not None
    assert date_idea.title == "Dinner at Italian Restaurant"
    assert date_idea.category == "dining"
    assert date_idea.couple_id == test_couple.id
    assert date_idea.is_ai_generated is False


@pytest.mark.asyncio
async def test_get_date_idea(test_db: AsyncSession, test_couple):
    """Test retrieving a date idea"""
    # Create a date idea first
    created = await date_service.create_date_idea(
        db=test_db,
        couple_id=test_couple.id,
        created_by_user_id="550e8400-e29b-41d4-a716-446655440001",
        title="Movie Night",
        category="entertainment",
    )

    # Retrieve it
    retrieved = await date_service.get_date_idea(
        db=test_db,
        date_idea_id=created.id,
    )

    assert retrieved is not None
    assert retrieved.id == created.id
    assert retrieved.title == "Movie Night"


@pytest.mark.asyncio
async def test_get_couple_date_ideas(test_db: AsyncSession, test_couple):
    """Test getting all date ideas for a couple"""
    # Create multiple date ideas
    await date_service.create_date_idea(
        db=test_db,
        couple_id=test_couple.id,
        created_by_user_id="550e8400-e29b-41d4-a716-446655440001",
        title="Hiking",
        category="outdoor",
    )
    await date_service.create_date_idea(
        db=test_db,
        couple_id=test_couple.id,
        created_by_user_id="550e8400-e29b-41d4-a716-446655440001",
        title="Spa Day",
        category="relaxation",
    )

    # Get all ideas
    ideas = await date_service.get_couple_date_ideas(
        db=test_db,
        couple_id=test_couple.id,
    )

    assert len(ideas) == 2
    assert all(idea.couple_id == test_couple.id for idea in ideas)


@pytest.mark.asyncio
async def test_track_completed_date(test_db: AsyncSession, test_couple):
    """Test tracking a completed date"""
    execution = await date_service.track_completed_date(
        db=test_db,
        couple_id=test_couple.id,
        title="Anniversary Dinner",
        actual_date=datetime.utcnow(),
        rating=5.0,
        feedback="Perfect evening!",
        actual_cost=120,
    )

    assert execution is not None
    assert execution.id is not None
    assert execution.status == "completed"
    assert execution.rating == 5.0
    assert execution.couple_id == test_couple.id


@pytest.mark.asyncio
async def test_get_date_stats(test_db: AsyncSession, test_couple):
    """Test getting date statistics"""
    # Track multiple dates
    await date_service.track_completed_date(
        db=test_db,
        couple_id=test_couple.id,
        title="Date 1",
        actual_date=datetime(2024, 1, 1),
        rating=4.0,
        actual_cost=100,
    )
    await date_service.track_completed_date(
        db=test_db,
        couple_id=test_couple.id,
        title="Date 2",
        actual_date=datetime(2024, 2, 1),
        rating=5.0,
        actual_cost=120,
    )

    # Get stats
    stats = await date_service.get_date_stats(
        db=test_db,
        couple_id=test_couple.id,
    )

    assert stats["total_dates_completed"] == 2
    assert stats["average_rating"] == 4.5
    assert stats["average_cost"] == 110.0
    assert stats["average_days_between_dates"] is not None
