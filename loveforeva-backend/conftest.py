"""Global pytest configuration and fixtures"""
import asyncio
import os
import sys
from typing import AsyncGenerator

# Set test environment before any app imports
os.environ["ENVIRONMENT"] = "testing"
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///:memory:"
os.environ["REDIS_URL"] = "redis://localhost:6379"
os.environ["JWT_SECRET_KEY"] = "test-secret-key-do-not-use-in-production"
os.environ["ANTHROPIC_API_KEY"] = "test-api-key"

import pytest
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from unittest.mock import MagicMock, patch

from app.core.database import Base
# Import all models to register them with SQLAlchemy metadata
from app.models.user import User
from app.models.couple import Couple
from app.models.milestone import Milestone
from app.models.date_idea import DateIdea, DateExecution
from app.models.gift import Gift
from app.models.proposal import Proposal
from app.models.reminder import Reminder, ReminderTemplate, ReminderNotificationLog, ReminderSuggestion

# Mock Redis before app initialization
sys.modules['redis'] = MagicMock()
sys.modules['redis.asyncio'] = MagicMock()


@pytest.fixture(scope="session", autouse=True)
def mock_redis():
    """Mock Redis connection for testing"""
    mock_redis_client = MagicMock()
    # Patch the redis_client in app.core.redis module
    with patch('app.core.redis.redis_client', mock_redis_client):
        # Also patch the get_redis function to return mock
        with patch('app.core.redis.get_redis', return_value=mock_redis_client):
            yield


@pytest.fixture(scope="session")
def event_loop():
    """Create an event loop for the test session"""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture
async def test_db() -> AsyncGenerator[AsyncSession, None]:
    """Create a test database and return a session"""
    # Test database URL
    TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

    engine = create_async_engine(TEST_DATABASE_URL, echo=False)

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    TestingSessionLocal = sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )

    async with TestingSessionLocal() as session:
        yield session

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

    await engine.dispose()


@pytest.fixture
async def async_client(test_db: AsyncSession):
    """Create a test client with test database"""
    from starlette.testclient import TestClient
    from app.main import app
    from app.core.database import get_db

    async def override_get_db():
        yield test_db

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as client:
        yield client
    app.dependency_overrides.clear()
