"""Tests for couples API endpoints"""
import pytest
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.models.couple import Couple
from app.core.security import get_password_hash, create_access_token
from datetime import timedelta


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
def auth_headers(test_users):
    """Create authenticated headers"""
    user1, _ = test_users
    token = create_access_token(
        data={"sub": str(user1.id), "email": user1.email},
        expires_delta=timedelta(minutes=15)
    )
    return {"Authorization": f"Bearer {token}"}


def test_create_couple(async_client, test_users, auth_headers):
    """Test creating a couple"""
    user1, user2 = test_users

    response = async_client.post(
        "/api/v1/couples",
        headers=auth_headers,
        json={
            "partner_email": "user2@example.com",
            "couple_name": "John & Jane",
            "first_date": "2020-01-15T00:00:00Z",
            "relationship_status": "married"
        }
    )

    assert response.status_code == 201
    data = response.json()
    assert data["couple_name"] == "John & Jane"
    assert data["relationship_status"] == "married"


def test_create_couple_nonexistent_partner(async_client, test_users, auth_headers):
    """Test creating couple with nonexistent partner"""
    response = async_client.post(
        "/api/v1/couples",
        headers=auth_headers,
        json={
            "partner_email": "nobody@example.com",
            "couple_name": "John & Nobody",
            "first_date": "2020-01-15T00:00:00Z"
        }
    )

    assert response.status_code == 404


def test_get_current_couple(async_client, test_users, auth_headers):
    """Test getting current user's couple"""
    user1, user2 = test_users

    # Create couple first
    async_client.post(
        "/api/v1/couples",
        headers=auth_headers,
        json={
            "partner_email": "user2@example.com",
            "couple_name": "John & Jane",
            "first_date": "2020-01-15T00:00:00Z"
        }
    )

    # Get couple
    response = async_client.get(
        "/api/v1/couples",
        headers=auth_headers
    )

    assert response.status_code == 200
    data = response.json()
    assert data["couple_name"] == "John & Jane"


def test_get_couple_not_found(async_client, auth_headers):
    """Test getting couple when user not in couple"""
    response = async_client.get(
        "/api/v1/couples",
        headers=auth_headers
    )

    assert response.status_code == 404


def test_create_couple_already_in_couple(async_client, test_users, auth_headers):
    """Test creating couple when user already in couple"""
    user1, user2 = test_users

    # Create first couple
    async_client.post(
        "/api/v1/couples",
        headers=auth_headers,
        json={
            "partner_email": "user2@example.com",
            "couple_name": "John & Jane",
            "first_date": "2020-01-15T00:00:00Z"
        }
    )

    # Try to create another couple
    response = async_client.post(
        "/api/v1/couples",
        headers=auth_headers,
        json={
            "partner_email": "someother@example.com",
            "couple_name": "John & Other"
        }
    )

    assert response.status_code == 409
