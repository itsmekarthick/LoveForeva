"""
Migrate existing Couple data to the new Group model.
Adds group_id columns and backfills from couple_id.

Run from loveforeva-backend/:
    python migrate_couples_to_groups.py
"""
import asyncio
import json
import os
import sys

# Set env before importing app modules
os.environ.setdefault("DATABASE_URL",
    "postgresql+asyncpg://postgres.qmmahvbwdwhmsesjfabe:yRcfJa0rER0dTJZS"
    "@aws-1-ap-south-1.pooler.supabase.com:5432/postgres")
os.environ.setdefault("ENVIRONMENT", "production")

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import text

from app.core.database import Base
# Import ALL models so metadata knows about them
from app.models.user import User
from app.models.couple import Couple
from app.models.group import Group, GroupMember
from app.models.milestone import Milestone
from app.models.date_idea import DateIdea, DateExecution
from app.models.gift import Gift
from app.models.proposal import Proposal
from app.models.reminder import Reminder, ReminderSuggestion


async def migrate():
    engine = create_async_engine(os.environ["DATABASE_URL"], echo=False)

    # Step 1: Add new columns if they don't exist (group_id, username, etc.)
    print("[1/4] Adding new columns...")
    async with engine.begin() as conn:
        # Helper to add column if not exists
        async def add_col(table, col, coltype, fk_ref=None):
            check = await conn.execute(text(f"""
                SELECT 1 FROM information_schema.columns
                WHERE table_name='{table}' AND column_name='{col}'
            """))
            if check.fetchone():
                return
            sql = f'ALTER TABLE "{table}" ADD COLUMN "{col}" {coltype}'
            await conn.execute(text(sql))
            if fk_ref:
                await conn.execute(text(
                    f'ALTER TABLE "{table}" ADD CONSTRAINT fk_{table}_{col} '
                    f'FOREIGN KEY ("{col}") REFERENCES {fk_ref} ON DELETE CASCADE'
                ))
            print(f"    Added {table}.{col}")

        await add_col("milestones", "group_id", "UUID", '"groups"(id)')
        await add_col("gifts", "group_id", "UUID", '"groups"(id)')
        await add_col("proposals", "group_id", "UUID", '"groups"(id)')
        await add_col("reminders", "group_id", "UUID", '"groups"(id)')
        await add_col("reminder_suggestions", "group_id", "UUID", '"groups"(id)')
        await add_col("date_ideas", "group_id", "UUID", '"groups"(id)')
        await add_col("date_executions", "group_id", "UUID", '"groups"(id)')
        await add_col("users", "username", "VARCHAR(50)")
        await add_col("users", "is_public_profile", "BOOLEAN DEFAULT FALSE")

        # Ensure groups table has all new columns (may have been created before model update)
        await add_col("groups", "allow_public_posts", "BOOLEAN DEFAULT FALSE NOT NULL")
        await add_col("groups", "trip_destination", "VARCHAR(255)")
        await add_col("groups", "trip_start_date", "TIMESTAMP")
        await add_col("groups", "trip_end_date", "TIMESTAMP")
        await add_col("groups", "auto_reminder_settings", "JSONB DEFAULT '{}'::jsonb")

        # Make couple_id nullable on all tables
        for table in ["milestones", "gifts", "proposals", "reminders",
                       "reminder_suggestions", "date_ideas", "date_executions"]:
            await conn.execute(text(
                f'ALTER TABLE "{table}" ALTER COLUMN couple_id DROP NOT NULL'
            ))

        # Ensure groups and group_members tables exist
        await conn.run_sync(Base.metadata.create_all)

    print("    OK columns ready")

    # Step 2: Create Group + GroupMembers for each Couple
    print("\n[2/4] Converting Couples to Groups...")
    Session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with Session() as session:
        # Get all couples
        result = await session.execute(text("SELECT * FROM couples"))
        couples = result.mappings().all()
        print(f"    Found {len(couples)} couples to migrate")

        couple_to_group = {}  # couple_id -> group_id

        for c in couples:
            # Check if already migrated
            existing = await session.execute(text(
                "SELECT id FROM groups WHERE legacy_couple_id = :cid"
            ), {"cid": str(c["id"])})
            if existing.fetchone():
                # Already migrated, get mapping
                row = await session.execute(text(
                    "SELECT id FROM groups WHERE legacy_couple_id = :cid"
                ), {"cid": str(c["id"])})
                group_id = str(row.fetchone()[0])
                couple_to_group[str(c["id"])] = group_id
                print(f"    SKIP couple {c['id']} (already migrated as group {group_id})")
                continue

            # Create group
            await session.execute(text("""
                INSERT INTO groups (id, name, description, group_type, avatar_url,
                    relationship_status, first_date, engagement_date, wedding_date,
                    currency, timezone, language, monthly_budget, auto_reminder_settings,
                    is_private, allow_public_posts, member_count, legacy_couple_id, created_at, updated_at)
                VALUES (gen_random_uuid(), :name, NULL, 'couple', NULL,
                    :rel_status, :first_date, :engagement_date, :wedding_date,
                    :currency, :timezone, :language, :budget, :reminders,
                    :is_private, FALSE, 2, :couple_id, :created_at, :updated_at)
                RETURNING id
            """), {
                "name": c["couple_name"] or "Our Couple",
                "rel_status": c.get("relationship_status", "dating"),
                "first_date": c.get("first_date"),
                "engagement_date": c.get("engagement_date"),
                "wedding_date": c.get("wedding_date"),
                "currency": c.get("currency", "USD"),
                "timezone": c.get("timezone", "UTC"),
                "language": c.get("language", "en"),
                "budget": json.dumps(c.get("monthly_budget") or {}),
                "reminders": json.dumps(c.get("auto_reminder_settings") or {}),
                "is_private": c.get("is_private", True),
                "couple_id": str(c["id"]),
                "created_at": c["created_at"],
                "updated_at": c["updated_at"],
            })

            # Get the new group_id
            row = await session.execute(text(
                "SELECT id FROM groups WHERE legacy_couple_id = :cid"
            ), {"cid": str(c["id"])})
            group_id = str(row.fetchone()[0])
            couple_to_group[str(c["id"])] = group_id

            # Add user1 as owner
            await session.execute(text("""
                INSERT INTO group_members (id, group_id, user_id, role, status, joined_at, created_at, updated_at, member_profile)
                VALUES (gen_random_uuid(), :gid, :uid, 'owner', 'active', :joined, NOW(), NOW(), :profile)
            """), {
                "gid": group_id,
                "uid": str(c["user1_id"]),
                "joined": c["created_at"],
                "profile": json.dumps(c.get("user1_profile") or {}),
            })

            # Add user2 as admin
            await session.execute(text("""
                INSERT INTO group_members (id, group_id, user_id, role, status, joined_at, created_at, updated_at, member_profile)
                VALUES (gen_random_uuid(), :gid, :uid, 'admin', 'active', :joined, NOW(), NOW(), :profile)
            """), {
                "gid": group_id,
                "uid": str(c["user2_id"]),
                "joined": c["created_at"],
                "profile": json.dumps(c.get("user2_profile") or {}),
            })

            print(f"    OK couple {c['id']} -> group {group_id}")

        await session.commit()

    # Step 3: Backfill group_id on all tables
    print("\n[3/4] Backfilling group_id on existing records...")
    async with engine.begin() as conn:
        for table in ["milestones", "gifts", "proposals", "reminders",
                       "reminder_suggestions", "date_ideas", "date_executions"]:
            result = await conn.execute(text(f"""
                UPDATE "{table}" t SET group_id = g.id
                FROM groups g
                WHERE g.legacy_couple_id = t.couple_id
                AND t.group_id IS NULL
                AND t.couple_id IS NOT NULL
            """))
            print(f"    {table}: {result.rowcount} rows updated")

    # Step 4: Verify
    print("\n[4/4] Verifying migration...")
    async with engine.begin() as conn:
        result = await conn.execute(text("SELECT COUNT(*) FROM groups"))
        print(f"    Groups: {result.scalar()}")
        result = await conn.execute(text("SELECT COUNT(*) FROM group_members"))
        print(f"    Group members: {result.scalar()}")

        # Check for any records still missing group_id
        for table in ["milestones", "gifts", "proposals", "reminders", "date_ideas", "date_executions"]:
            result = await conn.execute(text(f"""
                SELECT COUNT(*) FROM "{table}"
                WHERE couple_id IS NOT NULL AND group_id IS NULL
            """))
            orphans = result.scalar()
            if orphans > 0:
                print(f"    WARNING: {table} has {orphans} records without group_id")
            else:
                print(f"    OK {table}: all records have group_id")

    await engine.dispose()
    print("\n[DONE] Migration complete!")


if __name__ == "__main__":
    asyncio.run(migrate())
