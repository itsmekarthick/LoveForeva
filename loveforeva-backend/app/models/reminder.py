"""Reminder model"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, JSONB, ForeignKey, Date, Time, Integer, Index, Numeric
from sqlalchemy.dialects.postgresql import UUID
from datetime import datetime
import uuid

from app.core.database import Base


class ReminderTemplate(Base):
    """Pre-defined reminder templates for common occasions"""
    __tablename__ = "reminder_templates"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), unique=True, nullable=False)
    category = Column(String(50), nullable=False)  # milestone, gift, date, proposal, custom
    description = Column(Text, nullable=True)
    default_lead_time_days = Column(Integer, default=7, nullable=False)
    icon = Column(String(50), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    def __repr__(self):
        return f"<ReminderTemplate {self.name}>"


class Reminder(Base):
    """User reminders for occasions and events"""
    __tablename__ = "reminders"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    couple_id = Column(UUID(as_uuid=True), ForeignKey("couples.id", ondelete="CASCADE"), nullable=False, index=True)

    # Reminder details
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    reminder_type = Column(String(50), nullable=False)  # milestone, gift, date, proposal, custom
    category = Column(String(100), nullable=True)

    # Date/Time
    event_date = Column(Date, nullable=False)
    event_time = Column(Time, nullable=True)
    is_all_day = Column(Boolean, default=True, nullable=False)

    # Recurrence
    is_recurring = Column(Boolean, default=False, nullable=False)
    recurrence_type = Column(String(20), nullable=True)  # daily, weekly, monthly, yearly, custom
    recurrence_interval = Column(Integer, default=1, nullable=False)
    recurrence_end_date = Column(Date, nullable=True)

    # Alert settings
    alert_times = Column(JSONB, default=[], nullable=False)
    # Example: [{"days_before": 7, "time": "09:00"}, {"days_before": 1, "time": "10:00"}]

    custom_alert_times = Column(JSONB, default=[], nullable=False)
    # Example: [{"datetime": "2026-02-07T09:00:00Z", "sent": false}]

    # Notification preferences
    notify_via_push = Column(Boolean, default=True, nullable=False)
    notify_via_email = Column(Boolean, default=False, nullable=False)
    notify_via_sms = Column(Boolean, default=False, nullable=False)

    # Related entities
    related_milestone_id = Column(UUID(as_uuid=True), ForeignKey("milestones.id", ondelete="SET NULL"), nullable=True)
    related_gift_id = Column(UUID(as_uuid=True), ForeignKey("gifts.id", ondelete="SET NULL"), nullable=True)
    related_date_id = Column(UUID(as_uuid=True), ForeignKey("date_ideas.id", ondelete="SET NULL"), nullable=True)
    related_proposal_id = Column(UUID(as_uuid=True), ForeignKey("proposals.id", ondelete="SET NULL"), nullable=True)

    # AI suggestions
    ai_suggested = Column(Boolean, default=False, nullable=False)
    ai_suggestion_context = Column(JSONB, nullable=True)

    # Status
    status = Column(String(20), default="active", nullable=False)  # active, completed, dismissed, snoozed
    completed_at = Column(DateTime, nullable=True)
    snoozed_until = Column(DateTime, nullable=True)

    # Metadata
    priority = Column(String(20), default="normal", nullable=False)  # low, normal, high, urgent
    tags = Column(JSONB, default=[], nullable=False)
    custom_data = Column(JSONB, default={}, nullable=False)

    # Dates
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Indexes
    __table_args__ = (
        Index('idx_reminders_user', 'user_id', 'status'),
        Index('idx_reminders_couple', 'couple_id', 'status'),
        Index('idx_reminders_event_date', 'event_date'),
        Index('idx_reminders_type', 'reminder_type'),
    )

    def __repr__(self):
        return f"<Reminder {self.id} ({self.title})>"


class ReminderNotificationLog(Base):
    """Log of notification sends for tracking"""
    __tablename__ = "reminder_notifications_log"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    reminder_id = Column(UUID(as_uuid=True), ForeignKey("reminders.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    notification_type = Column(String(20), nullable=False)  # push, email, sms
    scheduled_for = Column(DateTime, nullable=False)
    sent_at = Column(DateTime, nullable=True)

    status = Column(String(20), default="pending", nullable=False)  # pending, sent, failed, canceled
    error_message = Column(Text, nullable=True)

    # What was sent
    title = Column(String(255), nullable=True)
    message = Column(Text, nullable=True)
    metadata = Column(JSONB, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Indexes
    __table_args__ = (
        Index('idx_reminder_log_reminder', 'reminder_id'),
        Index('idx_reminder_log_scheduled', 'scheduled_for', 'status'),
    )

    def __repr__(self):
        return f"<ReminderNotificationLog {self.id}>"


class ReminderSuggestion(Base):
    """AI-powered reminder suggestions"""
    __tablename__ = "reminder_suggestions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    couple_id = Column(UUID(as_uuid=True), ForeignKey("couples.id", ondelete="CASCADE"), nullable=False)

    # Suggestion details
    suggested_title = Column(String(255), nullable=False)
    suggested_description = Column(Text, nullable=True)
    suggested_date = Column(Date, nullable=False)
    suggested_type = Column(String(50), nullable=True)

    # Why suggested
    reasoning = Column(Text, nullable=True)
    confidence_score = Column(Numeric(3, 2), nullable=False)  # 0.00 to 1.00
    source = Column(String(100), nullable=False)  # timeline_pattern, gift_history, date_frequency, ai_generated, etc.

    # User action
    status = Column(String(20), default="pending", nullable=False)  # pending, accepted, dismissed
    accepted_at = Column(DateTime, nullable=True)
    dismissed_at = Column(DateTime, nullable=True)

    # If accepted, link to created reminder
    created_reminder_id = Column(UUID(as_uuid=True), ForeignKey("reminders.id", ondelete="SET NULL"), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Indexes
    __table_args__ = (
        Index('idx_reminder_suggestions_user', 'user_id', 'status'),
    )

    def __repr__(self):
        return f"<ReminderSuggestion {self.id}>"
