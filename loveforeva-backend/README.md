# LoveForeva Backend API

AI-Powered Relationship Super App Backend - FastAPI + PostgreSQL + Python

**Version**: 2.0.0
**Framework**: FastAPI
**Language**: Python 3.11+
**Database**: PostgreSQL 15+
**Cache/Queue**: Redis 7+

## 📋 Overview

LoveForeva is a comprehensive relationship management app with four core pillars:

1. **Memory Timeline** - Preserve relationship memories and milestones
2. **Date Genius** - AI-powered personalized date ideas
3. **Proposal Planner** - Step-by-step proposal planning guide
4. **Gift Lab** - AI gift recommendations with affiliate integration

This backend provides REST APIs with Swagger documentation, powered by FastAPI and PostgreSQL.

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose (recommended)

### Option 1: Docker Compose (Recommended)

```bash
# Clone the repository
cd loveforeva-backend

# Copy environment file
cp .env.example .env

# Start all services (PostgreSQL, Redis, FastAPI, Celery, Flower)
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down
```

Access:
- **API**: http://localhost:8000
- **Swagger Docs**: http://localhost:8000/api/docs
- **Flower (Celery)**: http://localhost:5555

### Option 2: Local Development

```bash
# Create virtual environment
python3.11 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment
cp .env.example .env
# Edit .env with your values (especially database and API keys)

# Create database
createdb -U lovefore loveforeva_db  # Or use your preferred method

# Run database migrations
alembic upgrade head

# Start backend server
uvicorn app.main:app --reload --port 8000

# In another terminal, start Celery worker
celery -A app.tasks.celery_app worker --loglevel=info

# In another terminal, start Celery Beat
celery -A app.tasks.celery_app beat --loglevel=info
```

## 📁 Project Structure

```
loveforeva-backend/
├── app/
│   ├── api/
│   │   └── v1/           # API route handlers
│   │       ├── auth.py       # Authentication endpoints
│   │       ├── users.py      # User management
│   │       ├── couples.py    # Couple management
│   │       ├── timeline.py   # Milestones/Timeline
│   │       ├── dates.py      # Date ideas (TODO)
│   │       ├── gifts.py      # Gift recommendations (TODO)
│   │       ├── proposals.py  # Proposal planning (TODO)
│   │       ├── reminders.py  # Smart reminders (TODO)
│   │       ├── ai.py         # AI endpoints (TODO)
│   │       └── notifications.py # Push notifications (TODO)
│   ├── core/             # Core utilities
│   │   ├── database.py      # Database connection
│   │   ├── security.py      # JWT authentication
│   │   ├── redis.py         # Redis connection
│   │   └── exceptions.py    # Custom exceptions
│   ├── models/           # SQLAlchemy models
│   │   ├── user.py          # User model
│   │   ├── couple.py        # Couple model
│   │   ├── milestone.py     # Milestone model
│   │   ├── date_idea.py     # Date idea model
│   │   ├── gift.py          # Gift model
│   │   ├── proposal.py      # Proposal model
│   │   └── reminder.py      # Reminder model
│   ├── schemas/          # Pydantic request/response schemas
│   │   ├── common.py        # Common schemas (auth, user, couple)
│   │   ├── milestone.py     # Milestone schemas (TODO)
│   │   ├── date.py          # Date schemas (TODO)
│   │   ├── gift.py          # Gift schemas (TODO)
│   │   ├── reminder.py      # Reminder schemas (TODO)
│   │   └── proposal.py      # Proposal schemas (TODO)
│   ├── services/         # Business logic services
│   │   ├── auth_service.py       # Authentication logic (TODO)
│   │   ├── user_service.py       # User operations (TODO)
│   │   ├── ai_service.py         # Claude AI integration (TODO)
│   │   ├── reminder_service.py   # Smart reminders (TODO)
│   │   ├── notification_service.py # Notifications (TODO)
│   │   └── date_service.py       # Date generation (TODO)
│   ├── tasks/            # Celery background tasks
│   │   ├── celery_app.py    # Celery configuration
│   │   ├── reminder_tasks.py # Reminder processing (TODO)
│   │   ├── notification_tasks.py # Send notifications (TODO)
│   │   └── analytics_tasks.py   # Analytics (TODO)
│   ├── utils/            # Utility functions
│   │   ├── date_utils.py    # Date calculations
│   │   ├── validators.py    # Custom validators
│   │   └── helpers.py       # Helper functions
│   ├── main.py           # FastAPI app entry point
│   └── config.py         # Configuration management
├── tests/                # Test files
│   ├── test_api/         # API endpoint tests
│   ├── test_services/    # Service tests
│   └── test_models/      # Model tests
├── requirements.txt      # Python dependencies
├── .env.example         # Environment template
├── docker-compose.yml   # Docker Compose configuration
├── Dockerfile           # Docker image definition
├── alembic.ini          # Alembic migrations config
└── README.md            # This file
```

## 🔐 Authentication

LoveForeva uses **custom JWT (JSON Web Token)** authentication:

### Token Flow

1. **Sign Up**: `POST /api/v1/auth/signup`
   - Request: email, password, name
   - Response: access_token, refresh_token, user

2. **Sign In**: `POST /api/v1/auth/signin`
   - Request: email, password
   - Response: access_token, refresh_token, user

3. **Refresh Token**: `POST /api/v1/auth/refresh`
   - Request: refresh_token
   - Response: new access_token

### Token Details

- **Access Token**: 15 minutes expiry (configurable in .env)
- **Refresh Token**: 7 days expiry
- **Algorithm**: HS256
- **Header**: `Authorization: Bearer <token>`

## 🗄️ Database Schema

### Core Models

1. **User** - User accounts with authentication
2. **Couple** - Relationship between two users
3. **Milestone** - Relationship memories and events
4. **DateIdea** - AI-generated date suggestions
5. **DateExecution** - Tracking of actual dates
6. **Gift** - Gift tracking and recommendations
7. **Proposal** - Proposal planning and execution
8. **Reminder** - Smart reminders and notifications
9. **ReminderTemplate** - Pre-defined reminder types
10. **ReminderSuggestion** - AI-powered reminder suggestions

All models include:
- UUID primary keys
- Timestamp (created_at, updated_at)
- Full indexing for performance
- Proper foreign key constraints

## 📚 API Endpoints

### Current Implementation

#### Authentication
- `POST /api/v1/auth/signup` - Register new user
- `POST /api/v1/auth/signin` - Login user
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user

#### Users
- `GET /api/v1/users/me` - Get current user profile
- `PUT /api/v1/users/me` - Update current user
- `GET /api/v1/users/{user_id}` - Get user by ID

#### Couples
- `POST /api/v1/couples` - Create couple relationship
- `GET /api/v1/couples` - Get current couple
- `GET /api/v1/couples/{couple_id}` - Get couple by ID

#### Timeline/Milestones
- `GET /api/v1/timeline/milestones` - Get all milestones
- `POST /api/v1/timeline/milestones` - Create milestone
- `GET /api/v1/timeline/milestones/{milestone_id}` - Get milestone
- `GET /api/v1/timeline/stats` - Get timeline statistics

### Coming Soon
- Dates API (idea generation, tracking, execution)
- Gifts API (recommendations, tracking, reactions)
- Proposals API (planning, execution, sharing)
- Reminders API (creation, suggestions, notifications)
- AI API (date generation, gift recommendations)
- Notifications API (push, email, SMS)

## 🤖 AI Integration (Anthropic Claude)

The backend integrates with Anthropic's Claude API for:

- **Date Idea Generation**: Create personalized date ideas based on preferences
- **Gift Recommendations**: Suggest gifts based on partner profile and occasion
- **Reminder Suggestions**: AI-powered smart reminder suggestions based on relationship history

### Example Usage

```python
from app.services.ai_service import ai_service

# Generate date ideas
date_idea = await ai_service.generate_structured(
    prompt="Generate a romantic dinner date...",
    response_schema={...},
    temperature=0.9
)

# Generate gift suggestions
gift_suggestions = await ai_service.generate_structured(
    prompt="Suggest gifts for Valentine's Day...",
    response_schema={...}
)
```

## 🔔 Reminder System

Smart reminders with:
- **AI-powered suggestions** based on relationship patterns
- **Recurring reminders** (daily, weekly, monthly, yearly)
- **Multiple channels**: Push, Email, SMS
- **Automatic creation** from milestones and gifts
- **Confidence scoring** for suggestions

## 🎯 Testing

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=app

# Run specific test file
pytest tests/test_api/test_auth.py

# Run tests in watch mode
pytest-watch
```

## 📝 Database Migrations

Using Alembic for migrations:

```bash
# Create new migration
alembic revision --autogenerate -m "Add new column"

# Apply migrations
alembic upgrade head

# Rollback one migration
alembic downgrade -1

# View migration history
alembic history
```

## 🔧 Environment Configuration

Copy `.env.example` to `.env` and configure:

```env
# Required
DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/loveforeva_db
SECRET_KEY=your-secret-key
ANTHROPIC_API_KEY=sk-ant-...

# Optional but recommended
REDIS_URL=redis://localhost:6379/0
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
SENDGRID_API_KEY=...
```

## 🚢 Deployment

### Production Checklist

- [ ] Update `SECRET_KEY` (generate new one)
- [ ] Set `DEBUG=False`
- [ ] Configure HTTPS
- [ ] Update `CORS_ORIGINS`
- [ ] Set up database backups
- [ ] Configure logging and Sentry
- [ ] Use environment-specific `.env` files
- [ ] Enable rate limiting
- [ ] Set up monitoring and alerts

### Deployment Options

- **Docker**: Use provided Dockerfile and docker-compose.yml
- **Railway.app**: Simple deployment with zero config
- **Heroku**: Use Procfile (create if deploying to Heroku)
- **AWS ECS**: Containerized deployment
- **DigitalOcean App Platform**: Simple cloud deployment

## 📞 Support & Contributing

For issues, questions, or contributions:
1. Check existing issues
2. Create detailed bug reports
3. Submit feature requests

## 📄 License

Private project - All rights reserved

## 🎉 Next Steps

1. ✅ Backend foundation (auth, models, basic API)
2. ⏳ Date Genius service (AI date generation)
3. ⏳ Gift Lab service (AI recommendations)
4. ⏳ Reminder system (Celery + scheduling)
5. ⏳ Mobile app (React Native)
6. ⏳ Web frontend (React)
7. ⏳ Testing & quality assurance
8. ⏳ Deployment & launch
