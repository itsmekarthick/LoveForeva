"""Redis connection and utilities"""
import redis.asyncio as redis
from app.config import settings
import logging
import os

logger = logging.getLogger(__name__)

# Global Redis client instance
redis_client: redis.Redis = None


async def init_redis():
    """Initialize Redis connection"""
    global redis_client

    # Skip Redis initialization in testing or development environment
    if settings.ENVIRONMENT in ["testing", "development"]:
        logger.info(f"Skipping Redis initialization in {settings.ENVIRONMENT} environment")
        return

    try:
        redis_client = await redis.from_url(
            settings.REDIS_URL,
            encoding="utf8",
            decode_responses=True
        )
        await redis_client.ping()
        logger.info("Redis connection established")
    except Exception as e:
        logger.warning(f"Redis not available, running without cache: {e}")
        redis_client = None


async def close_redis():
    """Close Redis connection"""
    global redis_client

    # Skip close in testing environment
    if settings.ENVIRONMENT == "testing":
        return

    if redis_client:
        await redis_client.close()
        logger.info("Redis connection closed")


async def get_redis() -> redis.Redis | None:
    """Get Redis client instance"""
    return redis_client


async def set_cache(key: str, value: str, ttl: int = 3600) -> bool:
    """Set cache value with TTL"""
    try:
        client = await get_redis()
        if not client:
            return False
        await client.setex(key, ttl, value)
        return True
    except Exception as e:
        logger.error(f"Cache set error: {e}")
        return False


async def get_cache(key: str) -> str | None:
    """Get cache value"""
    try:
        client = await get_redis()
        if not client:
            return None
        value = await client.get(key)
        return value
    except Exception as e:
        logger.error(f"Cache get error: {e}")
        return None


async def delete_cache(key: str) -> bool:
    """Delete cache key"""
    try:
        client = await get_redis()
        if not client:
            return False
        await client.delete(key)
        return True
    except Exception as e:
        logger.error(f"Cache delete error: {e}")
        return False
