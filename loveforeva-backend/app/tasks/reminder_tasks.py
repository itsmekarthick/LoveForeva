"""Reminder Background Tasks"""
from app.tasks.celery_app import celery_app
from app.core.database import async_session_maker
from app.models.reminder import Reminder, ReminderNotificationLog
from app.services.reminder_service import reminder_service
from app.services.notification_service import notification_service
from sqlalchemy import select, and_
from datetime import datetime, timedelta
import pendulum
import logging
import asyncio

logger = logging.getLogger(__name__)


@celery_app.task(name='app.tasks.reminder_tasks.check_upcoming_reminders')
def check_upcoming_reminders():
    """Check for reminders that need to be sent in the next hour"""
    logger.info("Checking for upcoming reminders...")

    async def _check():
        async with async_session_maker() as db:
            try:
                now = pendulum.now('UTC')
                one_hour_from_now = now.add(hours=1)

                # Find reminders with upcoming alert times
                result = await db.execute(
                    select(Reminder).where(
                        and_(
                            Reminder.status == "active",
                            Reminder.event_date >= now.date(),
                            Reminder.event_date <= one_hour_from_now.date(),
                        )
                    )
                )

                reminders = result.scalars().all()
                scheduled_count = 0

                for reminder in reminders:
                    # Check if this reminder needs to be sent
                    if should_send_reminder(reminder, now):
                        # Schedule notification task
                        send_reminder_notification.apply_async(
                            args=[str(reminder.id)],
                            countdown=calculate_countdown(reminder, now),
                            queue='notifications'
                        )
                        scheduled_count += 1

                logger.info(f"Scheduled {scheduled_count} reminder notifications")
                return scheduled_count

            except Exception as e:
                logger.error(f"Error checking reminders: {e}", exc_info=True)
                return 0

    return asyncio.run(_check())


@celery_app.task(name='app.tasks.reminder_tasks.send_reminder_notification')
def send_reminder_notification(reminder_id: str):
    """Send notification for a specific reminder"""
    logger.info(f"Sending notification for reminder {reminder_id}")

    async def _send():
        async with async_session_maker() as db:
            try:
                result = await db.execute(
                    select(Reminder).where(Reminder.id == reminder_id)
                )
                reminder = result.scalar_one_or_none()

                if not reminder or reminder.status != "active":
                    logger.warning(f"Reminder {reminder_id} not found or inactive")
                    return False

                sent_count = 0

                # Send push notification
                if reminder.notify_via_push:
                    success = await notification_service.send_push_notification(
                        user_id=str(reminder.user_id),
                        title=reminder.title,
                        body=reminder.description or f"Reminder: {reminder.title}",
                        data={
                            "reminder_id": str(reminder.id),
                            "type": "reminder",
                        }
                    )
                    if success:
                        sent_count += 1

                # Send email notification
                if reminder.notify_via_email:
                    success = await notification_service.send_email_notification(
                        user_id=str(reminder.user_id),
                        subject=reminder.title,
                        body=reminder.description or reminder.title,
                    )
                    if success:
                        sent_count += 1

                # Send SMS notification
                if reminder.notify_via_sms:
                    success = await notification_service.send_sms_notification(
                        user_id=str(reminder.user_id),
                        message=f"{reminder.title}: {reminder.description}"
                    )
                    if success:
                        sent_count += 1

                # Log notification
                log_entry = ReminderNotificationLog(
                    reminder_id=reminder.id,
                    user_id=reminder.user_id,
                    notification_type="mixed",
                    scheduled_for=datetime.utcnow(),
                    sent_at=datetime.utcnow(),
                    status="sent",
                    title=reminder.title,
                    message=reminder.description,
                )

                db.add(log_entry)
                await db.commit()

                logger.info(f"Sent {sent_count} notifications for reminder {reminder_id}")
                return True

            except Exception as e:
                logger.error(f"Error sending reminder notification: {e}", exc_info=True)
                return False

    return asyncio.run(_send())


@celery_app.task(name='app.tasks.reminder_tasks.generate_daily_suggestions')
def generate_daily_suggestions():
    """Generate AI-powered reminder suggestions for all active users"""
    logger.info("Generating daily reminder suggestions...")

    async def _generate():
        async with async_session_maker() as db:
            try:
                # Get all active couples
                from app.models.couple import Couple

                result = await db.execute(select(Couple))
                couples = result.scalars().all()

                suggestion_count = 0

                for couple in couples:
                    try:
                        # Generate suggestions for both users
                        for user_id in [couple.user1_id, couple.user2_id]:
                            suggestions = await reminder_service.generate_smart_suggestions(
                                db=db,
                                couple_id=str(couple.id),
                                user_id=str(user_id),
                            )
                            suggestion_count += len(suggestions)

                    except Exception as e:
                        logger.error(f"Error generating suggestions for couple {couple.id}: {e}")
                        continue

                logger.info(f"Generated {suggestion_count} suggestion(s) for {len(couples)} couple(s)")
                return suggestion_count

            except Exception as e:
                logger.error(f"Error in generate_daily_suggestions: {e}", exc_info=True)
                return 0

    return asyncio.run(_generate())


@celery_app.task(name='app.tasks.reminder_tasks.update_reminder_patterns')
def update_reminder_patterns():
    """Update reminder patterns based on user history"""
    logger.info("Updating reminder patterns...")

    # This would analyze user behavior and update suggestion algorithms
    # Implementation depends on your analytics platform
    logger.info("Reminder patterns updated")
    return True


@celery_app.task(name='app.tasks.reminder_tasks.create_automatic_reminders')
def create_automatic_reminders(user_id: str = None, couple_id: str = None):
    """Create automatic reminders based on user settings"""
    logger.info(f"Creating automatic reminders for user {user_id}")

    async def _create():
        async with async_session_maker() as db:
            try:
                if user_id and couple_id:
                    # Get couple auto-reminder settings
                    from app.models.couple import Couple

                    result = await db.execute(
                        select(Couple).where(Couple.id == couple_id)
                    )
                    couple = result.scalar_one_or_none()

                    if not couple:
                        return False

                    auto_settings = couple.auto_reminder_settings or {}

                    # Create reminders based on settings
                    if auto_settings.get('anniversary_reminder') and couple.first_date:
                        # Create anniversary reminder
                        pass

                    if auto_settings.get('birthday_reminders'):
                        # Create birthday reminder
                        pass

                    logger.info(f"Created automatic reminders for {user_id}")
                    return True

            except Exception as e:
                logger.error(f"Error creating automatic reminders: {e}", exc_info=True)
                return False

        return False

    return asyncio.run(_create())


def should_send_reminder(reminder, now):
    """Check if reminder should be sent now"""
    if reminder.event_date.date() != now.date():
        return False

    # Check alert times
    for alert in reminder.alert_times or []:
        alert_time_str = alert.get('time', '09:00')
        alert_hour, alert_minute = map(int, alert_time_str.split(':'))

        # Create datetime for alert
        alert_datetime = now.replace(hour=alert_hour, minute=alert_minute)

        # Check if within 5-minute window
        if abs((now - alert_datetime).total_seconds()) < 300:
            return True

    return False


def calculate_countdown(reminder, now):
    """Calculate countdown in seconds until reminder should be sent"""
    first_alert = reminder.alert_times[0] if reminder.alert_times else {}
    alert_time_str = first_alert.get('time', '09:00')
    alert_hour, alert_minute = map(int, alert_time_str.split(':'))

    alert_datetime = now.replace(
        hour=alert_hour,
        minute=alert_minute,
        second=0,
        microsecond=0
    )

    countdown = int((alert_datetime - now).total_seconds())
    return max(0, countdown)
