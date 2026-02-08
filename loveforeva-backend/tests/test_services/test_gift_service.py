"""Tests for the Gift Service"""
import pytest
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.models.couple import Couple
from app.models.gift import Gift
from app.services.gift_service import gift_service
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
        user2_profile={"interests": ["jewelry", "books"], "hobbies": ["yoga", "cooking"]},
    )

    test_db.add(couple)
    await test_db.commit()
    await test_db.refresh(couple)

    return couple


@pytest.mark.asyncio
async def test_create_gift(test_db: AsyncSession, test_couple):
    """Test creating a gift"""
    gift = await gift_service.create_gift(
        db=test_db,
        couple_id=test_couple.id,
        gifter_user_id="550e8400-e29b-41d4-a716-446655440001",
        recipient_user_id="550e8400-e29b-41d4-a716-446655440002",
        gift_name="Diamond Ring",
        description="Beautiful engagement ring",
        category="jewelry",
        occasion="engagement",
        price=1500.00,
        vendor="Zales",
        status="wishlist",
    )

    assert gift is not None
    assert gift.id is not None
    assert gift.gift_name == "Diamond Ring"
    assert gift.category == "jewelry"
    assert gift.price == 1500.00
    assert gift.couple_id == test_couple.id


@pytest.mark.asyncio
async def test_update_gift_status(test_db: AsyncSession, test_couple):
    """Test updating gift status"""
    # Create a gift
    gift = await gift_service.create_gift(
        db=test_db,
        couple_id=test_couple.id,
        gifter_user_id="550e8400-e29b-41d4-a716-446655440001",
        recipient_user_id="550e8400-e29b-41d4-a716-446655440002",
        gift_name="Book",
        price=25.00,
    )

    # Update status
    updated = await gift_service.update_gift_status(
        db=test_db,
        gift_id=gift.id,
        status="delivered",
        received_date=datetime.utcnow(),
        reaction="loved it!",
    )

    assert updated.status == "delivered"
    assert updated.recipient_feedback == "loved it!"


@pytest.mark.asyncio
async def test_get_couple_gifts(test_db: AsyncSession, test_couple):
    """Test retrieving gifts for a couple"""
    # Create multiple gifts
    await gift_service.create_gift(
        db=test_db,
        couple_id=test_couple.id,
        gifter_user_id="550e8400-e29b-41d4-a716-446655440001",
        recipient_user_id="550e8400-e29b-41d4-a716-446655440002",
        gift_name="Necklace",
        occasion="anniversary",
        status="delivered",
        price=200.00,
    )
    await gift_service.create_gift(
        db=test_db,
        couple_id=test_couple.id,
        gifter_user_id="550e8400-e29b-41d4-a716-446655440002",
        recipient_user_id="550e8400-e29b-41d4-a716-446655440001",
        gift_name="Watch",
        occasion="birthday",
        status="wishlist",
        price=300.00,
    )

    # Get all gifts
    gifts = await gift_service.get_couple_gifts(
        db=test_db,
        couple_id=test_couple.id,
    )

    assert len(gifts) == 2


@pytest.mark.asyncio
async def test_get_couple_gifts_by_status(test_db: AsyncSession, test_couple):
    """Test filtering gifts by status"""
    # Create gifts with different statuses
    await gift_service.create_gift(
        db=test_db,
        couple_id=test_couple.id,
        gifter_user_id="550e8400-e29b-41d4-a716-446655440001",
        recipient_user_id="550e8400-e29b-41d4-a716-446655440002",
        gift_name="Gift 1",
        status="delivered",
    )
    await gift_service.create_gift(
        db=test_db,
        couple_id=test_couple.id,
        gifter_user_id="550e8400-e29b-41d4-a716-446655440001",
        recipient_user_id="550e8400-e29b-41d4-a716-446655440002",
        gift_name="Gift 2",
        status="wishlist",
    )

    # Get only delivered gifts
    delivered = await gift_service.get_couple_gifts(
        db=test_db,
        couple_id=test_couple.id,
        status="delivered",
    )

    assert len(delivered) == 1
    assert delivered[0].gift_name == "Gift 1"


@pytest.mark.asyncio
async def test_get_gift_stats(test_db: AsyncSession, test_couple):
    """Test getting gift statistics"""
    # Create gifts with different properties
    await gift_service.create_gift(
        db=test_db,
        couple_id=test_couple.id,
        gifter_user_id="550e8400-e29b-41d4-a716-446655440001",
        recipient_user_id="550e8400-e29b-41d4-a716-446655440002",
        gift_name="Anniversary Gift",
        occasion="anniversary",
        status="delivered",
        price=150.00,
    )
    await gift_service.create_gift(
        db=test_db,
        couple_id=test_couple.id,
        gifter_user_id="550e8400-e29b-41d4-a716-446655440001",
        recipient_user_id="550e8400-e29b-41d4-a716-446655440002",
        gift_name="Birthday Gift",
        occasion="birthday",
        status="delivered",
        price=100.00,
    )
    await gift_service.create_gift(
        db=test_db,
        couple_id=test_couple.id,
        gifter_user_id="550e8400-e29b-41d4-a716-446655440002",
        recipient_user_id="550e8400-e29b-41d4-a716-446655440001",
        gift_name="Planned Gift",
        status="wishlist",
        price=200.00,
    )

    # Get stats
    stats = await gift_service.get_gift_stats(
        db=test_db,
        couple_id=test_couple.id,
    )

    assert stats["total_gifts_given"] == 2
    assert stats["total_gifts_planned"] == 1
    assert stats["total_spending"] == 250.0
