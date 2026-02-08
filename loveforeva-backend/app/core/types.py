"""Database type utilities"""
from sqlalchemy import JSON, String
from sqlalchemy.dialects.postgresql import JSONB, UUID as PG_UUID
import os

# Use JSONB for PostgreSQL, JSON for others (like SQLite for testing)
JSONType = JSONB

# Use UUID type for PostgreSQL, String for others (like SQLite for testing)
if os.environ.get("ENVIRONMENT") == "testing":
    # Use String for SQLite testing
    UUIDType = String(36)
else:
    # Use PostgreSQL UUID type
    UUIDType = PG_UUID(as_uuid=True)
