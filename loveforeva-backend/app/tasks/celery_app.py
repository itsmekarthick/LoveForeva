"""Celery Application Configuration"""
from celery import Celery
from celery.schedules import crontab
from app.config import settings
import logging

logger = logging.getLogger(__name__)

# Create Celery app
celery_app = Celery(
    "loveforeva",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
)

# Load configuration
celery_app.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='UTC',
    enable_utc=True,
    task_track_started=True,
    task_time_limit=30 * 60,  # 30 minutes hard limit
    task_soft_time_limit=25 * 60,  # 25 minutes soft limit
    worker_prefetch_multiplier=1,  # One task at a time
    worker_max_tasks_per_child=1000,  # Restart worker after 1000 tasks
)

# Periodic tasks (Celery Beat Schedule)
celery_app.conf.beat_schedule = {
    # Check for upcoming reminders every 5 minutes
    'check-upcoming-reminders': {
        'task': 'app.tasks.reminder_tasks.check_upcoming_reminders',
        'schedule': 300.0,  # 5 minutes in seconds
        'options': {'queue': 'default'}
    },

    # Generate daily reminder suggestions (1 AM daily)
    'generate-daily-suggestions': {
        'task': 'app.tasks.reminder_tasks.generate_daily_suggestions',
        'schedule': crontab(hour=1, minute=0),
        'options': {'queue': 'default'}
    },

    # Send daily digest (8 AM daily)
    'send-daily-digest': {
        'task': 'app.tasks.notification_tasks.send_daily_digest',
        'schedule': crontab(hour=8, minute=0),
        'options': {'queue': 'notifications'}
    },

    # Clean up old notifications (2 AM Sundays)
    'cleanup-old-notifications': {
        'task': 'app.tasks.notification_tasks.cleanup_old_notifications',
        'schedule': crontab(hour=2, minute=0, day_of_week=0),
        'options': {'queue': 'cleanup'}
    },

    # Update reminder patterns (1:30 AM daily)
    'update-reminder-patterns': {
        'task': 'app.tasks.reminder_tasks.update_reminder_patterns',
        'schedule': crontab(hour=1, minute=30),
        'options': {'queue': 'default'}
    },
}

# Define task routes to specific queues
celery_app.conf.task_routes = {
    'app.tasks.reminder_tasks.*': {'queue': 'default'},
    'app.tasks.notification_tasks.*': {'queue': 'notifications'},
}

logger.info(f"Celery configured with broker: {settings.CELERY_BROKER_URL}")
