"""Notification Background Tasks"""
from app.tasks.celery_app import celery_app
from app.core.database import async_session_maker
from app.models.reminder import ReminderNotificationLog
from app.models.user import User
from app.models.couple import Couple
from app.services.notification_service import notification_service
from sqlalchemy import select
from datetime import datetime, timedelta
import pendulum
import logging
import asyncio

logger = logging.getLogger(__name__)


@celery_app.task(name='app.tasks.notification_tasks.send_daily_digest')
def send_daily_digest():
    """Send daily digest email to all couples"""
    logger.info("Sending daily digest emails...")

    async def _send():
        async with async_session_maker() as db:
            try:
                # Get all active couples
                result = await db.execute(select(Couple))
                couples = result.scalars().all()

                digest_count = 0

                for couple in couples:
                    try:
                        # Prepare digest content
                        digest_data = {
                            "couple_name": f"{couple.user1.first_name} & {couple.user2.first_name}",
                            "days_together": couple.days_together,
                            "upcoming_milestones": [],
                            "recent_moments": [],
                        }

                        # Send to both partners
                        for user_id in [couple.user1_id, couple.user2_id]:
                            success = await notification_service.send_email_notification(
                                user_id=str(user_id),
                                subject=f"Daily Love Digest - {datetime.utcnow().strftime('%B %d, %Y')}",
                                body=f"Your daily relationship digest",
                                template="daily_digest",
                                template_data=digest_data,
                            )
                            if success:
                                digest_count += 1

                    except Exception as e:
                        logger.error(f"Error sending digest for couple {couple.id}: {e}")
                        continue

                logger.info(f"Sent {digest_count} daily digests")
                return digest_count

            except Exception as e:
                logger.error(f"Error in send_daily_digest: {e}", exc_info=True)
                return 0

    return asyncio.run(_send())


@celery_app.task(name='app.tasks.notification_tasks.cleanup_old_notifications')
def cleanup_old_notifications(days_retention: int = 30):
    """Clean up old notification logs older than retention period"""
    logger.info(f"Cleaning up notification logs older than {days_retention} days...")

    async def _cleanup():
        async with async_session_maker() as db:
            try:
                cutoff_date = datetime.utcnow() - timedelta(days=days_retention)

                # Delete old notification logs
                result = await db.execute(
                    select(ReminderNotificationLog).where(
                        ReminderNotificationLog.sent_at < cutoff_date
                    )
                )
                old_logs = result.scalars().all()
                deleted_count = len(old_logs)

                for log in old_logs:
                    await db.delete(log)

                await db.commit()

                logger.info(f"Deleted {deleted_count} old notification logs")
                return deleted_count

            except Exception as e:
                logger.error(f"Error in cleanup_old_notifications: {e}", exc_info=True)
                return 0

    return asyncio.run(_cleanup())


@celery_app.task(name='app.tasks.notification_tasks.send_batch_notifications')
def send_batch_notifications(user_ids: list, notification_title: str, notification_body: str, notification_data: dict = None):
    """Send batch notifications to multiple users"""
    logger.info(f"Sending batch notifications to {len(user_ids)} users...")

    async def _send():
        async with async_session_maker() as db:
            try:
                sent_count = 0

                for user_id in user_ids:
                    try:
                        success = await notification_service.send_push_notification(
                            user_id=user_id,
                            title=notification_title,
                            body=notification_body,
                            data=notification_data or {}
                        )
                        if success:
                            sent_count += 1

                    except Exception as e:
                        logger.warning(f"Failed to send notification to user {user_id}: {e}")
                        continue

                logger.info(f"Sent {sent_count} batch notifications")
                return sent_count

            except Exception as e:
                logger.error(f"Error in send_batch_notifications: {e}", exc_info=True)
                return 0

    return asyncio.run(_send())


@celery_app.task(name='app.tasks.notification_tasks.send_milestone_alert')
def send_milestone_alert(milestone_id: str):
    """Send alert when milestone anniversary is approaching"""
    logger.info(f"Sending milestone anniversary alert for milestone {milestone_id}...")

    async def _send():
        async with async_session_maker() as db:
            try:
                from app.models.milestone import Milestone

                # Get milestone
                result = await db.execute(
                    select(Milestone).where(Milestone.id == milestone_id)
                )
                milestone = result.scalar_one_or_none()

                if not milestone:
                    return False

                # Get couple
                result = await db.execute(
                    select(Couple).where(Couple.id == milestone.couple_id)
                )
                couple = result.scalar_one_or_none()

                if not couple:
                    return False

                anniversary_year = (datetime.utcnow().year - milestone.date.year)

                # Send to both partners
                sent_count = 0
                for user_id in [couple.user1_id, couple.user2_id]:
                    success = await notification_service.send_push_notification(
                        user_id=str(user_id),
                        title=f"{anniversary_year}th Anniversary!",
                        body=f"It's been {anniversary_year} years since: {milestone.title}",
                        data={
                            "milestone_id": str(milestone.id),
                            "type": "milestone_anniversary"
                        }
                    )
                    if success:
                        sent_count += 1

                logger.info(f"Sent {sent_count} milestone anniversary alerts")
                return sent_count > 0

            except Exception as e:
                logger.error(f"Error in send_milestone_alert: {e}", exc_info=True)
                return False

    return asyncio.run(_send())


@celery_app.task(name='app.tasks.notification_tasks.send_birtday_reminder')
def send_birthday_reminder(user_id: str):
    """Send birthday reminder notification"""
    logger.info(f"Sending birthday reminder for user {user_id}...")

    async def _send():
        async with async_session_maker() as db:
            try:
                # Get user
                result = await db.execute(
                    select(User).where(User.id == user_id)
                )
                user = result.scalar_one_or_none()

                if not user:
                    return False

                # Get user's partner
                result = await db.execute(
                    select(Couple).where(
                        (Couple.user1_id == user_id) | (Couple.user2_id == user_id)
                    )
                )
                couple = result.scalar_one_or_none()

                if not couple:
                    return False

                partner_id = couple.user2_id if couple.user1_id == user_id else couple.user1_id

                # Send birthday reminder to partner
                success = await notification_service.send_push_notification(
                    user_id=str(partner_id),
                    title="Birthday Reminder! 🎂",
                    body=f"Today is {user.first_name}'s birthday!",
                    data={
                        "user_id": str(user_id),
                        "type": "birthday_reminder"
                    }
                )

                logger.info(f"Birthday reminder sent: {success}")
                return success

            except Exception as e:
                logger.error(f"Error in send_birthday_reminder: {e}", exc_info=True)
                return False

    return asyncio.run(_send())


@celery_app.task(name='app.tasks.notification_tasks.send_anniversary_reminder')
def send_anniversary_reminder(couple_id: str):
    """Send anniversary reminder notification"""
    logger.info(f"Sending anniversary reminder for couple {couple_id}...")

    async def _send():
        async with async_session_maker() as db:
            try:
                # Get couple
                result = await db.execute(
                    select(Couple).where(Couple.id == couple_id)
                )
                couple = result.scalar_one_or_none()

                if not couple or not couple.first_date:
                    return False

                anniversary_year = (datetime.utcnow().year - couple.first_date.year)

                # Send to both partners
                sent_count = 0
                for user_id in [couple.user1_id, couple.user2_id]:
                    success = await notification_service.send_push_notification(
                        user_id=str(user_id),
                        title=f"{anniversary_year}th Anniversary! 💕",
                        body=f"Happy {anniversary_year}th Anniversary! Celebrate your love",
                        data={
                            "couple_id": str(couple_id),
                            "type": "anniversary_reminder"
                        }
                    )
                    if success:
                        sent_count += 1

                logger.info(f"Sent {sent_count} anniversary reminders")
                return sent_count > 0

            except Exception as e:
                logger.error(f"Error in send_anniversary_reminder: {e}", exc_info=True)
                return False

    return asyncio.run(_send())
