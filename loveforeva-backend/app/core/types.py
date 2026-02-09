"""Database type utilities"""
import uuid
from sqlalchemy import JSON, String, TypeDecorator
from sqlalchemy.dialects.postgresql import JSONB, UUID as PG_UUID
import os


# Custom UUID type for SQLite that converts UUID to/from strings
class SQLiteUUID(TypeDecorator):
    """SQLite UUID type that stores UUIDs as strings"""
    impl = String
    cache_ok = True

    def process_bind_param(self, value, dialect):
        if value is None:
            return value
        if isinstance(value, uuid.UUID):
            return str(value)
        return value

    def process_result_value(self, value, dialect):
        if value is None:
            return value
        if isinstance(value, uuid.UUID):
            return str(value)
        return value


# Use JSONB for PostgreSQL, JSON for others (like SQLite for testing)
if os.environ.get("ENVIRONMENT") == "testing" or "sqlite" in os.environ.get("DATABASE_URL", "").lower():
    # Use custom UUID type for SQLite testing/development
    UUIDType = SQLiteUUID(36)
    # Use JSON for SQLite testing/development
    JSONType = JSON
else:
    # Use PostgreSQL types
    UUIDType = PG_UUID(as_uuid=True)
    JSONType = JSONB

