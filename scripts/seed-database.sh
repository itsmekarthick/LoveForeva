#!/bin/bash

# LoveForeva Database Seed Script
# Initializes database with seed data

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "🌱 LoveForeva Database Seeding"
echo "=============================="

cd loveforeva-backend

# Wait for database to be ready
echo -e "${YELLOW}Waiting for database connection...${NC}"
python -c "
import psycopg2
import time
import os

max_attempts = 30
attempt = 0

while attempt < max_attempts:
    try:
        host = os.getenv('DB_HOST', 'db')
        user = os.getenv('DB_USER', 'postgres')
        password = os.getenv('DB_PASSWORD', 'postgres')
        database = os.getenv('DB_NAME', 'loveforeva')

        conn = psycopg2.connect(
            host=host, user=user, password=password, database=database
        )
        conn.close()
        print('Database is ready!')
        break
    except psycopg2.OperationalError:
        attempt += 1
        if attempt >= max_attempts:
            print(f'Failed to connect after {max_attempts} attempts')
            exit(1)
        time.sleep(1)
"

if [ $? -ne 0 ]; then
    echo -e "${RED}✗ Database connection failed${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Database is ready${NC}"

# Run migrations
echo -e "${YELLOW}Running database migrations...${NC}"
python -m alembic upgrade head

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Migrations completed${NC}"
else
    echo -e "${RED}✗ Migrations failed${NC}"
    exit 1
fi

# Seed reminder templates
echo -e "${YELLOW}Seeding reminder templates...${NC}"
python << 'PYTHON_EOF'
import asyncio
from app.core.database import async_session_maker
from app.models.reminder import ReminderTemplate

async def seed_templates():
    async with async_session_maker() as db:
        # Check if already seeded
        from sqlalchemy import select
        result = await db.execute(select(ReminderTemplate))
        if result.scalar_one_or_none():
            print("Templates already exist, skipping seed")
            return

        templates = [
            ReminderTemplate(
                name="Anniversary Reminder",
                description="Reminder for relationship anniversary",
                occasion="anniversary",
                default_alert_times=[{"time": "09:00"}]
            ),
            ReminderTemplate(
                name="Birthday Reminder",
                description="Reminder for partner's birthday",
                occasion="birthday",
                default_alert_times=[{"time": "08:00"}]
            ),
            ReminderTemplate(
                name="Date Night Reminder",
                description="Reminder for scheduled date night",
                occasion="date_night",
                default_alert_times=[{"time": "10:00"}]
            ),
            ReminderTemplate(
                name="Valentine's Day Reminder",
                description="Reminder for Valentine's Day",
                occasion="valentines_day",
                default_alert_times=[{"time": "09:00"}]
            ),
        ]

        for template in templates:
            db.add(template)

        await db.commit()
        print(f"Seeded {len(templates)} reminder templates")

asyncio.run(seed_templates())
PYTHON_EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Database seeding completed${NC}"
else
    echo -e "${RED}✗ Database seeding failed${NC}"
    exit 1
fi

cd ..

echo ""
echo -e "${GREEN}✓ Database is fully initialized and seeded!${NC}"
