"""
Migrate data from local SQLite → Supabase PostgreSQL.

Run from loveforeva-backend/:
    python migrate_to_supabase.py
"""
import asyncio
import sqlite3
import json
import uuid
import os
import sys
from datetime import datetime, date, time as dt_time

# ── MUST set env vars BEFORE importing any app modules ──────────────────────
SUPABASE_URL = (
    "postgresql+asyncpg://postgres.qmmahvbwdwhmsesjfabe:yRcfJa0rER0dTJZS"
    "@aws-1-ap-south-1.pooler.supabase.com:5432/postgres"
)
os.environ["DATABASE_URL"] = SUPABASE_URL
os.environ["ENVIRONMENT"] = "production"

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

from app.core.database import Base
from app.models.user import User
from app.models.couple import Couple
from app.models.milestone import Milestone
from app.models.date_idea import DateIdea, DateExecution
from app.models.gift import Gift
from app.models.proposal import Proposal
from app.models.reminder import Reminder

SQLITE_PATH = os.path.join(os.path.dirname(__file__), "loveforeva_dev.db")

# ── helpers ──────────────────────────────────────────────────────────────────

def read_table(conn: sqlite3.Connection, table: str) -> list[dict]:
    cur = conn.cursor()
    cur.execute(f"SELECT * FROM {table}")
    cols = [d[0] for d in cur.description]
    return [dict(zip(cols, row)) for row in cur.fetchall()]


def to_uuid(val) -> uuid.UUID | None:
    if val is None:
        return None
    try:
        return uuid.UUID(str(val))
    except (ValueError, AttributeError):
        return None


def to_json(val):
    if val is None:
        return None
    if isinstance(val, (dict, list)):
        return val
    try:
        return json.loads(val)
    except (json.JSONDecodeError, TypeError):
        return val


def to_dt(val) -> datetime | None:
    if not val:
        return None
    if isinstance(val, datetime):
        return val
    for fmt in ("%Y-%m-%d %H:%M:%S.%f", "%Y-%m-%d %H:%M:%S", "%Y-%m-%dT%H:%M:%S", "%Y-%m-%d"):
        try:
            return datetime.strptime(str(val), fmt)
        except (ValueError, TypeError):
            continue
    return None


def to_date(val) -> date | None:
    dt = to_dt(val)
    if dt is None:
        return None
    return dt.date() if isinstance(dt, datetime) else dt


def to_time(val) -> dt_time | None:
    if not val:
        return None
    try:
        parts = str(val).split(":")
        return dt_time(int(parts[0]), int(parts[1]), int(parts[2].split(".")[0]))
    except Exception:
        return None


def to_bool(val) -> bool:
    return bool(val)


# ── main migration ───────────────────────────────────────────────────────────

async def migrate():
    if not os.path.exists(SQLITE_PATH):
        print(f"[ERROR]  SQLite file not found: {SQLITE_PATH}")
        sys.exit(1)

    print(f"[READ]  Reading from SQLite: {SQLITE_PATH}")
    conn = sqlite3.connect(SQLITE_PATH)

    users_rows         = read_table(conn, "users")
    couples_rows       = read_table(conn, "couples")
    milestones_rows    = read_table(conn, "milestones")
    date_ideas_rows    = read_table(conn, "date_ideas")
    date_exec_rows     = read_table(conn, "date_executions")
    gifts_rows         = read_table(conn, "gifts")
    proposals_rows     = read_table(conn, "proposals")
    reminders_rows     = read_table(conn, "reminders")
    conn.close()

    print(f"   users={len(users_rows)}, couples={len(couples_rows)}, "
          f"milestones={len(milestones_rows)}, date_ideas={len(date_ideas_rows)}, "
          f"date_executions={len(date_exec_rows)}, gifts={len(gifts_rows)}, "
          f"proposals={len(proposals_rows)}, reminders={len(reminders_rows)}")

    print(f"\n[CONNECT]  Connecting to Supabase...")
    engine = create_async_engine(SUPABASE_URL, echo=False, future=True)

    print("[SCHEMA]   Dropping ALL public tables with CASCADE, then recreating...")
    async with engine.begin() as c:
        # Drop all tables in public schema via raw SQL to handle unknown FK deps
        from sqlalchemy import text
        rows = (await c.execute(text(
            "SELECT tablename FROM pg_tables WHERE schemaname = 'public'"
        ))).fetchall()
        for (tbl,) in rows:
            await c.execute(text(f'DROP TABLE IF EXISTS public."{tbl}" CASCADE'))
        # Now create fresh tables from our models
        await c.run_sync(Base.metadata.create_all)
    print("    OK Schema ready")

    Session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with Session() as session:

        # ── Users ────────────────────────────────────────────────────────────
        print("\n[USERS]  Migrating users...")
        for r in users_rows:
            obj = User(
                id=to_uuid(r["id"]),
                email=r["email"],
                password_hash=r["password_hash"],
                first_name=r.get("first_name"),
                last_name=r.get("last_name"),
                phone=r.get("phone"),
                avatar_url=r.get("avatar_url"),
                bio=r.get("bio"),
                is_active=to_bool(r.get("is_active", True)),
                is_verified=to_bool(r.get("is_verified", False)),
                email_verified_at=to_dt(r.get("email_verified_at")),
                fcm_token=r.get("fcm_token"),
                fcm_tokens=to_json(r.get("fcm_tokens")) or [],
                reminder_preferences=to_json(r.get("reminder_preferences")) or {},
                notification_settings=to_json(r.get("notification_settings")) or {},
                profile_complete=to_bool(r.get("profile_complete", False)),
                interests=to_json(r.get("interests")) or [],
                hobbies=to_json(r.get("hobbies")) or [],
                favorite_colors=to_json(r.get("favorite_colors")) or [],
                wish_list=to_json(r.get("wish_list")) or [],
                created_at=to_dt(r.get("created_at")) or datetime.utcnow(),
                updated_at=to_dt(r.get("updated_at")) or datetime.utcnow(),
                last_login=to_dt(r.get("last_login")),
            )
            session.add(obj)
        await session.flush()
        print(f"    OK {len(users_rows)} users")

        # ── Couples ──────────────────────────────────────────────────────────
        print("[COUPLES]  Migrating couples...")
        for r in couples_rows:
            obj = Couple(
                id=to_uuid(r["id"]),
                user1_id=to_uuid(r["user1_id"]),
                user2_id=to_uuid(r["user2_id"]),
                couple_name=r.get("couple_name"),
                relationship_status=r.get("relationship_status", "dating"),
                first_date=to_dt(r.get("first_date")),
                engagement_date=to_dt(r.get("engagement_date")),
                wedding_date=to_dt(r.get("wedding_date")),
                currency=r.get("currency", "USD"),
                timezone=r.get("timezone", "UTC"),
                language=r.get("language", "en"),
                monthly_budget=to_json(r.get("monthly_budget")) or {},
                auto_reminder_settings=to_json(r.get("auto_reminder_settings")) or {},
                user1_profile=to_json(r.get("user1_profile")) or {},
                user2_profile=to_json(r.get("user2_profile")) or {},
                is_private=to_bool(r.get("is_private", True)),
                allow_public_timeline=to_bool(r.get("allow_public_timeline", False)),
                allow_public_milestones=to_bool(r.get("allow_public_milestones", False)),
                allow_proposal_sharing=to_bool(r.get("allow_proposal_sharing", True)),
                total_dates=r.get("total_dates", 0),
                total_gifts_exchanged=r.get("total_gifts_exchanged", 0),
                longest_date_streak=r.get("longest_date_streak", 0),
                preferred_date_frequency_days=r.get("preferred_date_frequency_days", 7),
                preferred_anniversary_celebration=r.get("preferred_anniversary_celebration", "gift_and_dinner"),
                created_at=to_dt(r.get("created_at")) or datetime.utcnow(),
                updated_at=to_dt(r.get("updated_at")) or datetime.utcnow(),
            )
            session.add(obj)
        await session.flush()
        print(f"    OK {len(couples_rows)} couples")

        # ── Milestones ───────────────────────────────────────────────────────
        print("[MILESTONES]  Migrating milestones...")
        for r in milestones_rows:
            obj = Milestone(
                id=to_uuid(r["id"]),
                couple_id=to_uuid(r["couple_id"]),
                created_by_user_id=to_uuid(r.get("created_by_user_id")),
                title=r["title"],
                description=r.get("description"),
                milestone_type=r.get("milestone_type", "custom"),
                category=r.get("category"),
                milestone_date=to_date(r.get("milestone_date")) or date.today(),
                location=r.get("location"),
                location_lat=r.get("location_lat"),
                location_lng=r.get("location_lng"),
                photos=to_json(r.get("photos")) or [],
                videos=to_json(r.get("videos")) or [],
                photo_count=r.get("photo_count", 0),
                notes=r.get("notes"),
                emoji_reactions=to_json(r.get("emoji_reactions")) or {},
                reaction_count=r.get("reaction_count", 0),
                is_public=to_bool(r.get("is_public", False)),
                is_featured=to_bool(r.get("is_featured", False)),
                is_shared=to_bool(r.get("is_shared", False)),
                has_reminder=to_bool(r.get("has_reminder", False)),
                reminder_id=to_uuid(r.get("reminder_id")),
                tags=to_json(r.get("tags")) or [],
                custom_data=to_json(r.get("custom_data")) or {},
                created_at=to_dt(r.get("created_at")) or datetime.utcnow(),
                updated_at=to_dt(r.get("updated_at")) or datetime.utcnow(),
            )
            session.add(obj)
        await session.flush()
        print(f"    OK {len(milestones_rows)} milestones")

        # ── Date Ideas ───────────────────────────────────────────────────────
        print("[DATE IDEAS]  Migrating date ideas...")
        for r in date_ideas_rows:
            obj = DateIdea(
                id=to_uuid(r["id"]),
                couple_id=to_uuid(r["couple_id"]),
                created_by_user_id=to_uuid(r.get("created_by_user_id")),
                title=r["title"],
                description=r.get("description"),
                category=r.get("category", "custom"),
                budget_min=r.get("budget_min"),
                budget_max=r.get("budget_max"),
                estimated_cost=r.get("estimated_cost"),
                duration_minutes=r.get("duration_minutes"),
                itinerary=to_json(r.get("itinerary")) or [],
                location=r.get("location"),
                location_lat=r.get("location_lat"),
                location_lng=r.get("location_lng"),
                booking_links=to_json(r.get("booking_links")) or [],
                what_to_bring=to_json(r.get("what_to_bring")) or [],
                tips=r.get("tips"),
                is_ai_generated=to_bool(r.get("is_ai_generated", False)),
                ai_model=r.get("ai_model"),
                ai_prompt=r.get("ai_prompt"),
                source=r.get("source", "user_created"),
                likes_count=r.get("likes_count", 0),
                shares_count=r.get("shares_count", 0),
                is_public=to_bool(r.get("is_public", False)),
                is_featured=to_bool(r.get("is_featured", False)),
                tags=to_json(r.get("tags")) or [],
                custom_data=to_json(r.get("custom_data")) or {},
                created_at=to_dt(r.get("created_at")) or datetime.utcnow(),
                updated_at=to_dt(r.get("updated_at")) or datetime.utcnow(),
            )
            session.add(obj)
        await session.flush()
        print(f"    OK {len(date_ideas_rows)} date ideas")

        # ── Date Executions ──────────────────────────────────────────────────
        print("[DATE EXEC]  Migrating date executions...")
        for r in date_exec_rows:
            obj = DateExecution(
                id=to_uuid(r["id"]),
                couple_id=to_uuid(r["couple_id"]),
                date_idea_id=to_uuid(r.get("date_idea_id")),
                title=r["title"],
                planned_date=to_dt(r.get("planned_date")),
                actual_date=to_dt(r.get("actual_date")),
                status=r.get("status", "planned"),
                rating=r.get("rating"),
                feedback=r.get("feedback"),
                photos=to_json(r.get("photos")) or [],
                videos=to_json(r.get("videos")) or [],
                actual_cost=r.get("actual_cost"),
                auto_added_to_milestone=to_bool(r.get("auto_added_to_milestone", False)),
                created_milestone_id=to_uuid(r.get("created_milestone_id")),
                created_at=to_dt(r.get("created_at")) or datetime.utcnow(),
                updated_at=to_dt(r.get("updated_at")) or datetime.utcnow(),
                completed_at=to_dt(r.get("completed_at")),
            )
            session.add(obj)
        await session.flush()
        print(f"    OK {len(date_exec_rows)} date executions")

        # ── Gifts ────────────────────────────────────────────────────────────
        print("[GIFTS]  Migrating gifts...")
        for r in gifts_rows:
            obj = Gift(
                id=to_uuid(r["id"]),
                couple_id=to_uuid(r["couple_id"]),
                gifter_user_id=to_uuid(r.get("gifter_user_id")),
                recipient_user_id=to_uuid(r.get("recipient_user_id")),
                gift_name=r["gift_name"],
                description=r.get("description"),
                category=r.get("category", "general"),
                occasion=r.get("occasion", "other"),
                occasion_date=to_dt(r.get("occasion_date")) or datetime.utcnow(),
                is_surprise=to_bool(r.get("is_surprise", False)),
                price=r.get("price"),
                currency=r.get("currency", "USD"),
                vendor=r.get("vendor"),
                affiliate_link=r.get("affiliate_link"),
                affiliate_commission=r.get("affiliate_commission"),
                is_custom=to_bool(r.get("is_custom", False)),
                customization_details=to_json(r.get("customization_details")) or {},
                is_ai_suggested=to_bool(r.get("is_ai_suggested", False)),
                ai_model=r.get("ai_model"),
                relevance_score=r.get("relevance_score"),
                status=r.get("status", "wishlist"),
                purchase_date=to_dt(r.get("purchase_date")),
                delivery_date=to_dt(r.get("delivery_date")),
                received_date=to_dt(r.get("received_date")),
                reaction_photo_url=r.get("reaction_photo_url"),
                reaction_video_url=r.get("reaction_video_url"),
                recipient_feedback=r.get("recipient_feedback"),
                recipient_rating=r.get("recipient_rating"),
                tracking_number=r.get("tracking_number"),
                order_id=r.get("order_id"),
                has_reminder=to_bool(r.get("has_reminder", False)),
                reminder_id=to_uuid(r.get("reminder_id")),
                auto_added_to_milestone=to_bool(r.get("auto_added_to_milestone", False)),
                created_milestone_id=to_uuid(r.get("created_milestone_id")),
                tags=to_json(r.get("tags")) or [],
                custom_data=to_json(r.get("custom_data")) or {},
                created_at=to_dt(r.get("created_at")) or datetime.utcnow(),
                updated_at=to_dt(r.get("updated_at")) or datetime.utcnow(),
            )
            session.add(obj)
        await session.flush()
        print(f"    OK {len(gifts_rows)} gifts")

        # ── Proposals ────────────────────────────────────────────────────────
        print("[PROPOSALS]  Migrating proposals...")
        for r in proposals_rows:
            obj = Proposal(
                id=to_uuid(r["id"]),
                couple_id=to_uuid(r["couple_id"]),
                planner_user_id=to_uuid(r.get("planner_user_id")),
                recipient_user_id=to_uuid(r.get("recipient_user_id")),
                title=r.get("title", "The Proposal"),
                vision=r.get("vision"),
                planning_stage=r.get("planning_stage", "initial"),
                proposal_type=r.get("proposal_type"),
                location_preference=r.get("location_preference"),
                location_description=r.get("location_description"),
                budget=r.get("budget"),
                currency=r.get("currency", "USD"),
                planned_proposal_date=to_dt(r.get("planned_proposal_date")),
                actual_proposal_date=to_dt(r.get("actual_proposal_date")),
                proposed_in_advance_days=r.get("proposed_in_advance_days"),
                ring_details=to_json(r.get("ring_details")) or {},
                ring_purchase_link=r.get("ring_purchase_link"),
                ring_vendor=r.get("ring_vendor"),
                ring_cost=r.get("ring_cost"),
                photographer_id=r.get("photographer_id"),
                photographer_details=to_json(r.get("photographer_details")) or {},
                venue_id=r.get("venue_id"),
                venue_details=to_json(r.get("venue_details")) or {},
                checklist_items=to_json(r.get("checklist_items")) or [],
                completion_percentage=r.get("completion_percentage", 0),
                invite_guests=to_bool(r.get("invite_guests", False)),
                guest_list=to_json(r.get("guest_list")) or [],
                she_said_yes=r.get("she_said_yes"),
                said_yes_date=to_dt(r.get("said_yes_date")),
                proposal_photos=to_json(r.get("proposal_photos")) or [],
                proposal_videos=to_json(r.get("proposal_videos")) or [],
                engagement_announcement_text=r.get("engagement_announcement_text"),
                engagement_ring_insurance=to_bool(r.get("engagement_ring_insurance", False)),
                insurance_details=to_json(r.get("insurance_details")) or {},
                engagement_photo_shoot_booked=to_bool(r.get("engagement_photo_shoot_booked", False)),
                has_reminder=to_bool(r.get("has_reminder", False)),
                reminder_id=to_uuid(r.get("reminder_id")),
                auto_added_to_milestone=to_bool(r.get("auto_added_to_milestone", False)),
                created_milestone_id=to_uuid(r.get("created_milestone_id")),
                is_public=to_bool(r.get("is_public", False)),
                share_story=to_bool(r.get("share_story", False)),
                featured_proposal=to_bool(r.get("featured_proposal", False)),
                tags=to_json(r.get("tags")) or [],
                custom_data=to_json(r.get("custom_data")) or {},
                created_at=to_dt(r.get("created_at")) or datetime.utcnow(),
                updated_at=to_dt(r.get("updated_at")) or datetime.utcnow(),
            )
            session.add(obj)
        await session.flush()
        print(f"    OK {len(proposals_rows)} proposals")

        # ── Reminders ────────────────────────────────────────────────────────
        print("[REMINDERS]  Migrating reminders...")
        for r in reminders_rows:
            obj = Reminder(
                id=to_uuid(r["id"]),
                user_id=to_uuid(r["user_id"]),
                couple_id=to_uuid(r["couple_id"]),
                title=r["title"],
                description=r.get("description"),
                reminder_type=r.get("reminder_type", "custom"),
                category=r.get("category"),
                event_date=to_date(r.get("event_date")) or date.today(),
                event_time=to_time(r.get("event_time")),
                is_all_day=to_bool(r.get("is_all_day", True)),
                is_recurring=to_bool(r.get("is_recurring", False)),
                recurrence_type=r.get("recurrence_type"),
                recurrence_interval=r.get("recurrence_interval", 1),
                recurrence_end_date=to_date(r.get("recurrence_end_date")),
                alert_times=to_json(r.get("alert_times")) or [],
                custom_alert_times=to_json(r.get("custom_alert_times")) or [],
                notify_via_push=to_bool(r.get("notify_via_push", True)),
                notify_via_email=to_bool(r.get("notify_via_email", False)),
                notify_via_sms=to_bool(r.get("notify_via_sms", False)),
                related_milestone_id=to_uuid(r.get("related_milestone_id")),
                related_gift_id=to_uuid(r.get("related_gift_id")),
                related_date_id=to_uuid(r.get("related_date_id")),
                related_proposal_id=to_uuid(r.get("related_proposal_id")),
                ai_suggested=to_bool(r.get("ai_suggested", False)),
                ai_suggestion_context=r.get("ai_suggestion_context"),
                status=r.get("status", "active"),
                completed_at=to_dt(r.get("completed_at")),
                snoozed_until=to_dt(r.get("snoozed_until")),
                priority=r.get("priority", 3),
                tags=to_json(r.get("tags")) or [],
                custom_data=to_json(r.get("custom_data")) or {},
                created_at=to_dt(r.get("created_at")) or datetime.utcnow(),
                updated_at=to_dt(r.get("updated_at")) or datetime.utcnow(),
            )
            session.add(obj)
        await session.flush()
        print(f"    OK {len(reminders_rows)} reminders")

        # ── Commit ───────────────────────────────────────────────────────────
        await session.commit()

    await engine.dispose()
    print("\n[OK]  Migration complete! All data is now in Supabase.")
    print("    Next: update DATABASE_URL in .env and restart the backend.")


if __name__ == "__main__":
    asyncio.run(migrate())
