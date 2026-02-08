"""Tests for authentication API endpoints"""
import pytest
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.core.security import get_password_hash
from fastapi.testclient import TestClient


@pytest.fixture
async def test_user(test_db: AsyncSession):
    """Create a test user"""
    user = User(
        id="550e8400-e29b-41d4-a716-446655440001",
        email="existing@example.com",
        first_name="John",
        last_name="Doe",
        password_hash=get_password_hash("password123"),
        is_active=True,
    )

    test_db.add(user)
    await test_db.commit()

    return user


def test_signup_success(async_client: TestClient):
    """Test successful user signup"""
    response = async_client.post(
        "/api/v1/auth/signup",
        json={
            "email": "newuser@example.com",
            "password": "SecurePass123!",
            "password_confirm": "SecurePass123!",
            "first_name": "Jane",
            "last_name": "Smith"
        }
    )

    assert response.status_code == 201
    data = response.json()
    assert data["access_token"]
    assert data["refresh_token"]
    assert data["user"]["email"] == "newuser@example.com"
    assert data["user"]["first_name"] == "Jane"


def test_signup_existing_user(async_client: TestClient, test_user):
    """Test signup with existing email"""
    response = async_client.post(
        "/api/v1/auth/signup",
        json={
            "email": "existing@example.com",
            "password": "SecurePass123!",
            "password_confirm": "SecurePass123!",
            "first_name": "Jane",
            "last_name": "Smith"
        }
    )

    assert response.status_code == 409


def test_signin_success(async_client: TestClient, test_user):
    """Test successful login"""
    response = async_client.post(
        "/api/v1/auth/signin",
        json={
            "email": "existing@example.com",
            "password": "password123"
        }
    )

    assert response.status_code == 200
    data = response.json()
    assert data["access_token"]
    assert data["refresh_token"]
    assert data["user"]["email"] == "existing@example.com"


def test_signin_invalid_password(async_client: TestClient, test_user):
    """Test login with invalid password"""
    response = async_client.post(
        "/api/v1/auth/signin",
        json={
            "email": "existing@example.com",
            "password": "wrongpassword"
        }
    )

    assert response.status_code == 401


def test_signin_nonexistent_user(async_client: TestClient):
    """Test login with nonexistent user"""
    response = async_client.post(
        "/api/v1/auth/signin",
        json={
            "email": "nonexistent@example.com",
            "password": "password123"
        }
    )

    assert response.status_code == 401


def test_logout_success(async_client: TestClient, test_user):
    """Test logout"""
    # Sign in first
    signin_response = async_client.post(
        "/api/v1/auth/signin",
        json={
            "email": "existing@example.com",
            "password": "password123"
        }
    )
    access_token = signin_response.json()["access_token"]

    # Logout
    response = async_client.post(
        "/api/v1/auth/logout",
        headers={"Authorization": f"Bearer {access_token}"}
    )

    assert response.status_code == 204


def test_refresh_token(async_client: TestClient, test_user):
    """Test token refresh"""
    # Sign in first
    signin_response = async_client.post(
        "/api/v1/auth/signin",
        json={
            "email": "existing@example.com",
            "password": "password123"
        }
    )
    refresh_token = signin_response.json()["refresh_token"]

    # Refresh token
    response = async_client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": refresh_token}
    )

    assert response.status_code == 200
    data = response.json()
    assert data["access_token"]
    assert data["user"]["id"]
