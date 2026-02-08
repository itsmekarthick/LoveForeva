# LoveHub - Technical Specification (Python Backend + AI-Powered Reminders)
## Complete Implementation Guide for AI Code Generation

**Version**: 2.0 (Python Backend)  
**Backend**: FastAPI (Python 3.11+)  
**Frontend**: React Native (unchanged)  
**Special Focus**: AI Integration & Smart Reminders  
**Timeline**: 10-12 weeks

---

## Table of Contents

1. [Updated Technology Stack (Python)](#updated-technology-stack-python)
2. [Project Structure (Python Backend)](#project-structure-python-backend)
3. [Database Schema (Enhanced with Reminders)](#database-schema-enhanced-with-reminders)
4. [Python Backend API Specifications](#python-backend-api-specifications)
5. [AI Integration (Python-Optimized)](#ai-integration-python-optimized)
6. [Smart Reminder System](#smart-reminder-system)
7. [Celery Task Queue for Background Jobs](#celery-task-queue-for-background-jobs)
8. [Push Notification System](#push-notification-system)
9. [Feature Implementations](#feature-implementations)
10. [Installation & Setup](#installation--setup)

---

## 1. Updated Technology Stack (Python)

### Backend (Python)
```
Framework: FastAPI 0.104+
Language: Python 3.11+
Async Runtime: asyncio + uvicorn
ORM: SQLAlchemy 2.0 (async)
Migrations: Alembic
Validation: Pydantic v2
Authentication: FastAPI JWT (python-jose)
Task Queue: Celery 5.3+
Task Broker: Redis
AI Integration: Anthropic Python SDK
HTTP Client: httpx (async)
Testing: pytest + pytest-asyncio
```

### Why Python for This Project?

1. **AI/ML Integration**: 
   - Native Anthropic SDK (better than JavaScript)
   - Easy integration with ML libraries (scikit-learn, pandas for analytics)
   - Better recommendation algorithms
   
2. **Data Processing**:
   - Superior for data analysis and personalization
   - Pandas for user behavior analysis
   - NumPy for calculations
   
3. **Task Scheduling**:
   - Celery is industry-standard for background jobs
   - Better for complex reminder scheduling
   - Cron-like task management
   
4. **Ecosystem**:
   - Rich ecosystem for image processing (Pillow)
   - Better date/time handling (arrow, pendulum)
   - Strong PDF generation libraries

### Frontend (Unchanged)
```
Framework: React Native 0.73+
Language: TypeScript 5.0+
State: Redux Toolkit + RTK Query
(All frontend specs remain the same as previous document)
```

### Database & Infrastructure (Unchanged)
```
Primary DB: PostgreSQL 15+
Cache/Queue: Redis 7+
Media Storage: AWS S3
CDN: CloudFront
Monitoring: Sentry
```

### New: Background Processing
```
Task Queue: Celery
Broker: Redis
Result Backend: Redis
Scheduler: Celery Beat (for periodic tasks)
Monitoring: Flower (Celery monitoring)
```

---

## 2. Project Structure (Python Backend)

### Python Backend Structure

```
lovehub-backend/
├── app/
│   ├── main.py                 # FastAPI app entry point
│   ├── config.py               # Configuration management
│   ├── dependencies.py         # Dependency injection
│   │
│   ├── api/                    # API routes
│   │   ├── __init__.py
│   │   ├── v1/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py         # Authentication endpoints
│   │   │   ├── users.py        # User management
│   │   │   ├── couples.py      # Couple management
│   │   │   ├── timeline.py     # Timeline/milestones
│   │   │   ├── dates.py        # Date planning
│   │   │   ├── proposals.py    # Proposal planning
│   │   │   ├── gifts.py        # Gift recommendations
│   │   │   ├── reminders.py    # Reminder management (NEW)
│   │   │   ├── notifications.py # Notifications
│   │   │   └── ai.py           # AI generation endpoints
│   │
│   ├── core/                   # Core functionality
│   │   ├── __init__.py
│   │   ├── security.py         # JWT, password hashing
│   │   ├── database.py         # Database connection
│   │   ├── redis.py            # Redis connection
│   │   └── exceptions.py       # Custom exceptions
│   │
│   ├── models/                 # SQLAlchemy models
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── couple.py
│   │   ├── milestone.py
│   │   ├── date_idea.py
│   │   ├── proposal.py
│   │   ├── gift.py
│   │   ├── reminder.py         # NEW
│   │   └── notification.py     # NEW
│   │
│   ├── schemas/                # Pydantic schemas
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── couple.py
│   │   ├── milestone.py
│   │   ├── date_idea.py
│   │   ├── proposal.py
│   │   ├── gift.py
│   │   ├── reminder.py         # NEW
│   │   └── notification.py     # NEW
│   │
│   ├── services/               # Business logic
│   │   ├── __init__.py
│   │   ├── auth_service.py
│   │   ├── user_service.py
│   │   ├── couple_service.py
│   │   ├── timeline_service.py
│   │   ├── date_service.py
│   │   ├── proposal_service.py
│   │   ├── gift_service.py
│   │   ├── ai_service.py       # AI integration
│   │   ├── reminder_service.py # Reminder logic (NEW)
│   │   ├── notification_service.py # Push notifications
│   │   ├── storage_service.py  # S3 uploads
│   │   └── affiliate_service.py # Affiliate links
│   │
│   ├── tasks/                  # Celery tasks
│   │   ├── __init__.py
│   │   ├── celery_app.py       # Celery configuration
│   │   ├── reminder_tasks.py   # Reminder processing (NEW)
│   │   ├── notification_tasks.py # Send notifications
│   │   ├── analytics_tasks.py  # Analytics processing
│   │   └── cleanup_tasks.py    # Maintenance tasks
│   │
│   ├── utils/                  # Utility functions
│   │   ├── __init__.py
│   │   ├── date_utils.py       # Date calculations
│   │   ├── text_utils.py       # Text processing
│   │   ├── image_utils.py      # Image processing
│   │   ├── validators.py       # Custom validators
│   │   └── helpers.py
│   │
│   └── ml/                     # Machine learning (NEW)
│       ├── __init__.py
│       ├── recommender.py      # Recommendation engine
│       ├── personalization.py  # User personalization
│       └── models/             # Trained models
│
├── alembic/                    # Database migrations
│   ├── versions/
│   └── env.py
│
├── tests/                      # Tests
│   ├── conftest.py
│   ├── test_api/
│   ├── test_services/
│   └── test_tasks/
│
├── requirements.txt            # Python dependencies
├── requirements-dev.txt        # Development dependencies
├── .env.example
├── alembic.ini
├── pytest.ini
└── README.md
```

---

## 3. Database Schema (Enhanced with Reminders)

### New Reminder Tables

```sql
-- Reminder templates (system-defined occasions)
CREATE TABLE reminder_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(50) NOT NULL, -- milestone, gift, date, proposal, custom
  description TEXT,
  default_lead_time_days INTEGER DEFAULT 7,
  icon VARCHAR(50),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Pre-populate with common occasions
INSERT INTO reminder_templates (name, category, default_lead_time_days, icon) VALUES
('Birthday', 'gift', 7, 'cake'),
('Anniversary', 'milestone', 14, 'heart'),
('Valentine''s Day', 'gift', 14, 'heart-multiple'),
('Christmas', 'gift', 30, 'pine-tree'),
('Monthly Anniversary', 'milestone', 3, 'calendar-heart'),
('Date Night', 'date', 3, 'calendar-star'),
('Proposal Planning', 'proposal', 30, 'ring');

-- User-specific reminders
CREATE TABLE reminders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  couple_id UUID REFERENCES couples(id) ON DELETE CASCADE,
  
  -- Reminder details
  title VARCHAR(255) NOT NULL,
  description TEXT,
  reminder_type VARCHAR(50) NOT NULL, -- milestone, gift, date, proposal, custom
  category VARCHAR(100), -- Links to reminder_templates
  
  -- Date/Time
  event_date DATE NOT NULL,
  event_time TIME,
  is_all_day BOOLEAN DEFAULT TRUE,
  
  -- Recurrence
  is_recurring BOOLEAN DEFAULT FALSE,
  recurrence_type VARCHAR(20), -- daily, weekly, monthly, yearly, custom
  recurrence_interval INTEGER DEFAULT 1, -- Every N days/weeks/months/years
  recurrence_end_date DATE,
  
  -- Alert settings
  alert_times JSONB DEFAULT '[]'::jsonb, -- Array of when to send alerts
  -- Example: [{"days_before": 7, "time": "09:00"}, {"days_before": 1, "time": "10:00"}]
  
  custom_alert_times JSONB DEFAULT '[]'::jsonb, -- Specific datetime alerts
  -- Example: [{"datetime": "2026-02-07T09:00:00Z", "sent": false}]
  
  -- Notification preferences
  notify_via_push BOOLEAN DEFAULT TRUE,
  notify_via_email BOOLEAN DEFAULT FALSE,
  notify_via_sms BOOLEAN DEFAULT FALSE,
  
  -- Related entities (optional)
  related_milestone_id UUID REFERENCES milestones(id) ON DELETE SET NULL,
  related_gift_id UUID REFERENCES gifts(id) ON DELETE SET NULL,
  related_date_id UUID REFERENCES date_ideas(id) ON DELETE SET NULL,
  related_proposal_id UUID REFERENCES proposal_plans(id) ON DELETE SET NULL,
  
  -- AI-generated suggestions
  ai_suggested BOOLEAN DEFAULT FALSE,
  ai_suggestion_context JSONB, -- What data was used for suggestion
  
  -- Status
  status VARCHAR(20) DEFAULT 'active', -- active, completed, dismissed, snoozed
  completed_at TIMESTAMP,
  snoozed_until TIMESTAMP,
  
  -- Metadata
  priority VARCHAR(20) DEFAULT 'normal', -- low, normal, high, urgent
  tags JSONB DEFAULT '[]'::jsonb,
  custom_data JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_reminders_user ON reminders(user_id, status);
CREATE INDEX idx_reminders_couple ON reminders(couple_id, status);
CREATE INDEX idx_reminders_event_date ON reminders(event_date) WHERE status = 'active';
CREATE INDEX idx_reminders_type ON reminders(reminder_type);

-- Reminder notifications log (track what was sent)
CREATE TABLE reminder_notifications_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reminder_id UUID REFERENCES reminders(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  notification_type VARCHAR(20) NOT NULL, -- push, email, sms
  scheduled_for TIMESTAMP NOT NULL,
  sent_at TIMESTAMP,
  
  status VARCHAR(20) DEFAULT 'pending', -- pending, sent, failed, canceled
  error_message TEXT,
  
  -- What was sent
  title VARCHAR(255),
  message TEXT,
  metadata JSONB,
  
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_reminder_log_reminder ON reminder_notifications_log(reminder_id);
CREATE INDEX idx_reminder_log_scheduled ON reminder_notifications_log(scheduled_for, status);

-- Smart reminder suggestions (AI-powered)
CREATE TABLE reminder_suggestions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  couple_id UUID REFERENCES couples(id) ON DELETE CASCADE,
  
  -- Suggestion details
  suggested_title VARCHAR(255) NOT NULL,
  suggested_description TEXT,
  suggested_date DATE NOT NULL,
  suggested_type VARCHAR(50),
  
  -- Why suggested
  reasoning TEXT,
  confidence_score DECIMAL(3, 2), -- 0.00 to 1.00
  source VARCHAR(100), -- timeline_pattern, gift_history, date_frequency, etc.
  
  -- User action
  status VARCHAR(20) DEFAULT 'pending', -- pending, accepted, dismissed
  accepted_at TIMESTAMP,
  dismissed_at TIMESTAMP,
  
  -- If accepted, link to created reminder
  created_reminder_id UUID REFERENCES reminders(id) ON DELETE SET NULL,
  
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_reminder_suggestions_user ON reminder_suggestions(user_id, status);

-- Add updated_at trigger to reminders table
CREATE TRIGGER update_reminders_updated_at BEFORE UPDATE ON reminders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### Enhanced Existing Tables for Reminders

```sql
-- Add reminder preferences to users table
ALTER TABLE users ADD COLUMN reminder_preferences JSONB DEFAULT '{
  "default_lead_time_days": 7,
  "quiet_hours": {"start": "22:00", "end": "08:00"},
  "preferred_notification_time": "09:00",
  "enable_smart_suggestions": true,
  "auto_create_milestone_reminders": true,
  "auto_create_gift_reminders": true
}'::jsonb;

-- Add auto-reminder flags to couples table
ALTER TABLE couples ADD COLUMN auto_reminder_settings JSONB DEFAULT '{
  "anniversary_reminder": true,
  "monthiversary_reminder": false,
  "birthday_reminders": true,
  "gift_occasion_reminders": true,
  "date_night_reminders": true
}'::jsonb;

-- Add reminder field to milestones (quick link)
ALTER TABLE milestones ADD COLUMN has_reminder BOOLEAN DEFAULT FALSE;
ALTER TABLE milestones ADD COLUMN reminder_id UUID REFERENCES reminders(id) ON DELETE SET NULL;

-- Add reminder field to gifts
ALTER TABLE gifts ADD COLUMN has_reminder BOOLEAN DEFAULT FALSE;
ALTER TABLE gifts ADD COLUMN reminder_id UUID REFERENCES reminders(id) ON DELETE SET NULL;

-- Add reminder field to date_ideas
ALTER TABLE date_ideas ADD COLUMN has_reminder BOOLEAN DEFAULT FALSE;
ALTER TABLE date_ideas ADD COLUMN reminder_id UUID REFERENCES reminders(id) ON DELETE SET NULL;
```

---

## 4. Python Backend API Specifications

### FastAPI Application Setup

```python
# app/main.py
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import sentry_sdk
from sentry_sdk.integrations.fastapi import FastApiIntegration

from app.config import settings
from app.core.database import engine, Base
from app.api.v1 import (
    auth, users, couples, timeline, dates, 
    proposals, gifts, reminders, notifications, ai
)

# Initialize Sentry
sentry_sdk.init(
    dsn=settings.SENTRY_DSN,
    integrations=[FastApiIntegration()],
)

# Create FastAPI app
app = FastAPI(
    title="LoveHub API",
    description="AI-Powered Relationship Super App",
    version="2.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/v1/users", tags=["Users"])
app.include_router(couples.router, prefix="/api/v1/couples", tags=["Couples"])
app.include_router(timeline.router, prefix="/api/v1/timeline", tags=["Timeline"])
app.include_router(dates.router, prefix="/api/v1/dates", tags=["Dates"])
app.include_router(proposals.router, prefix="/api/v1/proposals", tags=["Proposals"])
app.include_router(gifts.router, prefix="/api/v1/gifts", tags=["Gifts"])
app.include_router(reminders.router, prefix="/api/v1/reminders", tags=["Reminders"])
app.include_router(notifications.router, prefix="/api/v1/notifications", tags=["Notifications"])
app.include_router(ai.router, prefix="/api/v1/ai", tags=["AI"])

@app.on_event("startup")
async def startup():
    """Initialize database and services"""
    async with engine.begin() as conn:
        # Create tables (in production, use Alembic migrations)
        # await conn.run_sync(Base.metadata.create_all)
        pass

@app.get("/")
async def root():
    return {"message": "LoveHub API v2.0 - Python Backend"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
```

### Configuration

```python
# app/config.py
from pydantic_settings import BaseSettings
from typing import List
import os

class Settings(BaseSettings):
    # App
    APP_NAME: str = "LoveHub"
    DEBUG: bool = False
    
    # Database
    DATABASE_URL: str
    DATABASE_ECHO: bool = False
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379"
    
    # JWT
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # AI - Anthropic
    ANTHROPIC_API_KEY: str
    
    # AWS
    AWS_ACCESS_KEY_ID: str
    AWS_SECRET_ACCESS_KEY: str
    AWS_S3_BUCKET: str
    AWS_REGION: str = "us-east-1"
    
    # Google Maps
    GOOGLE_MAPS_API_KEY: str
    
    # Stripe
    STRIPE_SECRET_KEY: str
    STRIPE_WEBHOOK_SECRET: str
    
    # Affiliates
    AMAZON_AFFILIATE_TAG: str
    AMAZON_ACCESS_KEY: str
    AMAZON_SECRET_KEY: str
    
    # Firebase (for push notifications)
    FIREBASE_CREDENTIALS_PATH: str
    
    # Email (SendGrid)
    SENDGRID_API_KEY: str
    FROM_EMAIL: str
    
    # SMS (Twilio) - Optional
    TWILIO_ACCOUNT_SID: str = ""
    TWILIO_AUTH_TOKEN: str = ""
    TWILIO_PHONE_NUMBER: str = ""
    
    # Celery
    CELERY_BROKER_URL: str = "redis://localhost:6379/0"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/0"
    
    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "https://lovehub.com"]
    
    # Sentry
    SENTRY_DSN: str = ""
    
    # Analytics
    MIXPANEL_TOKEN: str = ""
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
```

### Database Connection

```python
# app/core/database.py
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.config import settings

# Create async engine
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DATABASE_ECHO,
    future=True,
)

# Create session factory
async_session_maker = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)

# Base class for models
Base = declarative_base()

# Dependency for getting DB session
async def get_db():
    async with async_session_maker() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
```

### Authentication

```python
# app/core/security.py
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.config import settings

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT bearer
security = HTTPBearer()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire, "type": "access"})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def create_refresh_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def decode_token(token: str):
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
        )

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Dependency to get current authenticated user"""
    token = credentials.credentials
    payload = decode_token(token)
    
    user_id: str = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
        )
    
    # In real implementation, fetch user from database
    return {"user_id": user_id, "email": payload.get("email")}
```

---

## 5. AI Integration (Python-Optimized)

### Anthropic SDK Integration

```python
# app/services/ai_service.py
from anthropic import AsyncAnthropic
from typing import Optional, Dict, Any, List
import json
import hashlib
from app.config import settings
from app.core.redis import redis_client

class AIService:
    def __init__(self):
        self.client = AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.model = "claude-sonnet-4-20250514"
    
    async def generate(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        max_tokens: int = 2000,
        temperature: float = 1.0,
        cache_key: Optional[str] = None,
    ) -> str:
        """Generate AI response with optional caching"""
        
        # Check cache first
        if cache_key:
            cached = await redis_client.get(f"ai_cache:{cache_key}")
            if cached:
                return cached.decode('utf-8')
        
        # Create message
        message_params = {
            "model": self.model,
            "max_tokens": max_tokens,
            "temperature": temperature,
            "messages": [{"role": "user", "content": prompt}],
        }
        
        if system_prompt:
            message_params["system"] = system_prompt
        
        # Call API
        message = await self.client.messages.create(**message_params)
        
        # Extract response
        response = message.content[0].text if message.content else ""
        
        # Cache if requested
        if cache_key:
            await redis_client.setex(
                f"ai_cache:{cache_key}",
                86400,  # 24 hours
                response
            )
        
        return response
    
    async def generate_structured(
        self,
        prompt: str,
        response_schema: Dict[str, Any],
        **kwargs
    ) -> Dict[str, Any]:
        """Generate AI response and parse as JSON"""
        
        # Add schema to prompt
        schema_prompt = f"{prompt}\n\nRespond with valid JSON matching this schema:\n{json.dumps(response_schema, indent=2)}"
        
        response = await self.generate(schema_prompt, **kwargs)
        
        # Parse JSON
        try:
            # Remove markdown code blocks if present
            clean_response = response.strip()
            if clean_response.startswith("```json"):
                clean_response = clean_response[7:]
            if clean_response.startswith("```"):
                clean_response = clean_response[3:]
            if clean_response.endswith("```"):
                clean_response = clean_response[:-3]
            
            return json.loads(clean_response.strip())
        except json.JSONDecodeError as e:
            raise ValueError(f"Failed to parse AI response as JSON: {e}\n\nResponse: {response}")
    
    def generate_cache_key(self, *args) -> str:
        """Generate cache key from arguments"""
        content = "|".join(str(arg) for arg in args)
        return hashlib.md5(content.encode()).hexdigest()

# Singleton instance
ai_service = AIService()
```

### Date Idea Generator (Python)

```python
# app/services/date_service.py
from app.services.ai_service import ai_service
from app.models.date_idea import DateIdea
from app.schemas.date_idea import DateIdeaCreate, DatePreferences
from typing import List, Dict, Any
import pendulum

class DateService:
    
    async def generate_date_idea(
        self,
        preferences: DatePreferences,
        partner_profile: Optional[Dict] = None,
        previous_dates: Optional[List[Dict]] = None,
    ) -> Dict[str, Any]:
        """Generate personalized date idea using AI"""
        
        # Build prompt
        prompt = self._build_date_prompt(preferences, partner_profile, previous_dates)
        
        # Define response schema
        schema = {
            "title": "string",
            "description": "string",
            "category": "string",
            "budgetLevel": "string",
            "durationMinutes": "integer",
            "itinerary": [
                {
                    "step": "integer",
                    "time": "string",
                    "activity": "string",
                    "location": "string",
                    "cost": "number",
                    "notes": "string"
                }
            ],
            "whatToBring": ["string"],
            "estimatedCost": "number",
            "tips": "string"
        }
        
        # Generate cache key
        cache_key = ai_service.generate_cache_key(
            "date_idea",
            preferences.budget,
            preferences.category,
            preferences.location
        )
        
        # Generate idea
        idea = await ai_service.generate_structured(
            prompt=prompt,
            response_schema=schema,
            cache_key=cache_key,
            temperature=0.9  # More creative for dates
        )
        
        # Enrich with affiliate links
        idea = await self._add_affiliate_links(idea)
        
        return idea
    
    def _build_date_prompt(
        self,
        preferences: DatePreferences,
        partner_profile: Optional[Dict],
        previous_dates: Optional[List[Dict]]
    ) -> str:
        """Build comprehensive prompt for date generation"""
        
        season = self._get_current_season()
        
        prompt = f"""You are an expert romantic date planner. Generate a creative, memorable date idea.

**Budget**: ${preferences.budget_min} - ${preferences.budget_max}
**Category**: {preferences.category or 'romantic'}
**Duration**: {preferences.duration_minutes or 'flexible'} minutes
**Location**: {preferences.location or 'flexible'}
**Time of Day**: {preferences.time_of_day or 'evening'}
**Season**: {season}
**Activity Level**: {preferences.activity_level or 'moderate'}
"""
        
        if partner_profile:
            prompt += f"""
**Partner's Interests**: {', '.join(partner_profile.get('interests', []))}
**Partner's Hobbies**: {', '.join(partner_profile.get('hobbies', []))}
**Dietary Restrictions**: {', '.join(partner_profile.get('dietary_restrictions', [])) or 'none'}
"""
        
        if previous_dates and len(previous_dates) > 0:
            prompt += "\n**Previous Dates** (avoid repetition):\n"
            for i, date in enumerate(previous_dates[:5], 1):
                prompt += f"{i}. {date.get('title')} ({date.get('category')}) - Rated {date.get('rating', 'N/A')}/5\n"
        
        prompt += """
Create a detailed, step-by-step date plan that:
1. Is unique and memorable
2. Fits the budget and time constraints
3. Matches the partner's interests
4. Includes specific activities, not generic suggestions
5. Provides practical tips and what to bring

Be creative and romantic!"""
        
        return prompt
    
    def _get_current_season(self) -> str:
        """Get current season"""
        month = pendulum.now().month
        if month in [3, 4, 5]:
            return "spring"
        elif month in [6, 7, 8]:
            return "summer"
        elif month in [9, 10, 11]:
            return "fall"
        else:
            return "winter"
    
    async def _add_affiliate_links(self, idea: Dict) -> Dict:
        """Add affiliate booking links to date idea"""
        # Implementation depends on affiliate APIs
        # This would search for relevant bookings and add links
        return idea

date_service = DateService()
```

### Gift Recommendation Engine (Python with ML)

```python
# app/services/gift_service.py
from app.services.ai_service import ai_service
from typing import List, Dict, Any, Optional
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

class GiftService:
    
    def __init__(self):
        self.vectorizer = TfidfVectorizer(max_features=100)
    
    async def recommend_gifts(
        self,
        occasion: str,
        recipient_profile: Dict[str, Any],
        budget_min: float = 0,
        budget_max: float = 500,
        previous_gifts: Optional[List[Dict]] = None,
    ) -> List[Dict[str, Any]]:
        """Generate personalized gift recommendations"""
        
        # Step 1: Get AI suggestions
        ai_suggestions = await self._get_ai_gift_suggestions(
            occasion=occasion,
            profile=recipient_profile,
            budget_min=budget_min,
            budget_max=budget_max,
            previous_gifts=previous_gifts
        )
        
        # Step 2: Search products from affiliate APIs
        products = await self._search_products(ai_suggestions, budget_min, budget_max)
        
        # Step 3: Score and rank products
        ranked_products = self._rank_products(
            products=products,
            profile=recipient_profile,
            ai_suggestions=ai_suggestions
        )
        
        return ranked_products[:10]  # Top 10
    
    async def _get_ai_gift_suggestions(
        self,
        occasion: str,
        profile: Dict,
        budget_min: float,
        budget_max: float,
        previous_gifts: Optional[List[Dict]]
    ) -> List[Dict]:
        """Get AI-powered gift suggestions"""
        
        prompt = f"""You are a thoughtful gift recommendation expert. Suggest 15-20 specific gift ideas.

**Occasion**: {occasion}
**Budget**: ${budget_min} - ${budget_max}

**Recipient Profile**:
- Interests: {', '.join(profile.get('interests', []))}
- Hobbies: {', '.join(profile.get('hobbies', []))}
- Favorite Colors: {', '.join(profile.get('favorite_colors', []))}
- Wish List: {', '.join(profile.get('wish_list', []))}
"""
        
        if previous_gifts and len(previous_gifts) > 0:
            prompt += "\n**Previous Gifts** (avoid repetition):\n"
            for gift in previous_gifts[:10]:
                prompt += f"- {gift.get('gift_name')} ({gift.get('reaction', 'no reaction')})\n"
        
        prompt += """
Provide specific, searchable product names or types. Include reasoning for each."""
        
        schema = {
            "suggestions": [
                {
                    "giftIdea": "string",
                    "category": "string",
                    "estimatedPrice": "number",
                    "reasoning": "string",
                    "searchTerms": ["string"]
                }
            ]
        }
        
        cache_key = ai_service.generate_cache_key(
            "gift_suggestions",
            occasion,
            str(profile.get('interests', [])),
            budget_min,
            budget_max
        )
        
        response = await ai_service.generate_structured(
            prompt=prompt,
            response_schema=schema,
            cache_key=cache_key
        )
        
        return response.get('suggestions', [])
    
    async def _search_products(
        self,
        suggestions: List[Dict],
        budget_min: float,
        budget_max: float
    ) -> List[Dict]:
        """Search products from affiliate APIs"""
        products = []
        
        for suggestion in suggestions:
            # Search Amazon
            amazon_products = await self._search_amazon(
                query=" ".join(suggestion['searchTerms']),
                min_price=budget_min,
                max_price=budget_max
            )
            products.extend(amazon_products)
            
            # Search Etsy for personalized items
            if suggestion['category'] == 'personalized':
                etsy_products = await self._search_etsy(
                    query=suggestion['giftIdea'],
                    min_price=budget_min,
                    max_price=budget_max
                )
                products.extend(etsy_products)
            
            if len(products) >= 50:
                break
        
        return products
    
    def _rank_products(
        self,
        products: List[Dict],
        profile: Dict,
        ai_suggestions: List[Dict]
    ) -> List[Dict]:
        """Score and rank products based on relevance"""
        
        if not products:
            return []
        
        # Extract text features from profile
        profile_text = " ".join([
            *profile.get('interests', []),
            *profile.get('hobbies', []),
            *profile.get('wish_list', [])
        ])
        
        # Extract text from products
        product_texts = [
            f"{p.get('title', '')} {p.get('description', '')}"
            for p in products
        ]
        
        # Calculate similarity scores
        try:
            all_texts = [profile_text] + product_texts
            tfidf_matrix = self.vectorizer.fit_transform(all_texts)
            
            # Compute similarity between profile and each product
            profile_vector = tfidf_matrix[0:1]
            product_vectors = tfidf_matrix[1:]
            similarities = cosine_similarity(profile_vector, product_vectors)[0]
            
            # Add scores to products
            for product, score in zip(products, similarities):
                product['relevance_score'] = float(score)
            
            # Sort by score
            ranked = sorted(products, key=lambda p: p.get('relevance_score', 0), reverse=True)
            
            return ranked
        except Exception as e:
            # If scoring fails, return products as-is
            print(f"Product ranking error: {e}")
            return products
    
    async def _search_amazon(self, query: str, min_price: float, max_price: float) -> List[Dict]:
        """Search Amazon Product API"""
        # Implementation depends on Amazon Product Advertising API
        # Return list of products with affiliate links
        return []
    
    async def _search_etsy(self, query: str, min_price: float, max_price: float) -> List[Dict]:
        """Search Etsy API"""
        # Implementation depends on Etsy API
        return []

gift_service = GiftService()
```

---

## 6. Smart Reminder System

### Reminder Service

```python
# app/services/reminder_service.py
from app.models.reminder import Reminder, ReminderTemplate, ReminderSuggestion
from app.schemas.reminder import ReminderCreate, ReminderUpdate
from app.services.ai_service import ai_service
from app.tasks.reminder_tasks import schedule_reminder_notification
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from typing import List, Dict, Optional
import pendulum
from datetime import datetime, timedelta

class ReminderService:
    
    async def create_reminder(
        self,
        db: AsyncSession,
        reminder_data: ReminderCreate,
        user_id: str
    ) -> Reminder:
        """Create a new reminder"""
        
        # Create reminder
        reminder = Reminder(
            **reminder_data.dict(),
            user_id=user_id
        )
        
        db.add(reminder)
        await db.flush()
        
        # Schedule notifications
        await self._schedule_notifications(reminder)
        
        await db.commit()
        await db.refresh(reminder)
        
        return reminder
    
    async def get_upcoming_reminders(
        self,
        db: AsyncSession,
        user_id: str,
        days_ahead: int = 30
    ) -> List[Reminder]:
        """Get user's upcoming reminders"""
        
        end_date = datetime.utcnow() + timedelta(days=days_ahead)
        
        query = select(Reminder).where(
            and_(
                Reminder.user_id == user_id,
                Reminder.status == 'active',
                Reminder.event_date <= end_date.date()
            )
        ).order_by(Reminder.event_date)
        
        result = await db.execute(query)
        return result.scalars().all()
    
    async def generate_smart_suggestions(
        self,
        db: AsyncSession,
        user_id: str,
        couple_id: str
    ) -> List[ReminderSuggestion]:
        """Generate AI-powered reminder suggestions based on user behavior"""
        
        # Get user's history
        milestones = await self._get_user_milestones(db, couple_id)
        gifts = await self._get_user_gifts(db, couple_id)
        dates = await self._get_user_dates(db, couple_id)
        
        # Analyze patterns
        suggestions = []
        
        # 1. Anniversary-based suggestions
        anniversary_suggestions = await self._suggest_from_anniversaries(milestones)
        suggestions.extend(anniversary_suggestions)
        
        # 2. Gift pattern suggestions
        gift_suggestions = await self._suggest_from_gift_patterns(gifts)
        suggestions.extend(gift_suggestions)
        
        # 3. Date frequency suggestions
        date_suggestions = await self._suggest_from_date_patterns(dates)
        suggestions.extend(date_suggestions)
        
        # 4. AI-generated custom suggestions
        ai_suggestions = await self._ai_generate_suggestions(
            user_id=user_id,
            milestones=milestones,
            gifts=gifts,
            dates=dates
        )
        suggestions.extend(ai_suggestions)
        
        # Save suggestions to database
        for suggestion in suggestions:
            db_suggestion = ReminderSuggestion(
                user_id=user_id,
                couple_id=couple_id,
                **suggestion
            )
            db.add(db_suggestion)
        
        await db.commit()
        
        return suggestions
    
    async def _suggest_from_anniversaries(
        self,
        milestones: List
    ) -> List[Dict]:
        """Suggest reminders based on anniversary patterns"""
        suggestions = []
        
        # Find first date or relationship start
        first_date = next(
            (m for m in milestones if m.milestone_type == 'first_date'),
            None
        )
        
        if not first_date:
            return suggestions
        
        # Calculate upcoming anniversaries
        start_date = first_date.milestone_date
        today = pendulum.now().date()
        
        # Yearly anniversaries
        years_together = (today - start_date).days // 365
        next_anniversary = start_date.replace(year=today.year + 1)
        
        if next_anniversary not in [m.milestone_date for m in milestones]:
            suggestions.append({
                "suggested_title": f"{years_together + 1} Year Anniversary",
                "suggested_description": "Celebrate your special milestone together",
                "suggested_date": next_anniversary,
                "suggested_type": "milestone",
                "reasoning": "Upcoming relationship anniversary",
                "confidence_score": 0.95,
                "source": "anniversary_pattern"
            })
        
        # Monthly anniversaries (for newer couples)
        if years_together < 2:
            months = (today - start_date).days // 30
            next_monthiversary = start_date + timedelta(days=(months + 1) * 30)
            
            suggestions.append({
                "suggested_title": f"{months + 1} Month Anniversary",
                "suggested_description": "Celebrate your monthly milestone",
                "suggested_date": next_monthiversary,
                "suggested_type": "milestone",
                "reasoning": "Monthly anniversary for newer relationships",
                "confidence_score": 0.80,
                "source": "monthiversary_pattern"
            })
        
        return suggestions
    
    async def _suggest_from_gift_patterns(
        self,
        gifts: List
    ) -> List[Dict]:
        """Analyze gift-giving patterns and suggest reminders"""
        suggestions = []
        
        if not gifts:
            return suggestions
        
        # Find recurring gift occasions
        occasion_counts = {}
        for gift in gifts:
            occasion = gift.occasion
            if occasion not in occasion_counts:
                occasion_counts[occasion] = []
            occasion_counts[occasion].append(gift.occasion_date)
        
        # Suggest reminders for recurring occasions
        for occasion, dates in occasion_counts.items():
            if len(dates) >= 2:  # Has happened at least twice
                # Predict next occurrence
                sorted_dates = sorted(dates)
                if len(sorted_dates) >= 2:
                    interval = (sorted_dates[-1] - sorted_dates[-2]).days
                    next_date = sorted_dates[-1] + timedelta(days=interval)
                    
                    if next_date > pendulum.now().date():
                        suggestions.append({
                            "suggested_title": f"{occasion} Gift",
                            "suggested_description": f"Don't forget to get a gift for {occasion}",
                            "suggested_date": next_date,
                            "suggested_type": "gift",
                            "reasoning": f"You've given gifts for {occasion} in the past",
                            "confidence_score": 0.85,
                            "source": "gift_history_pattern"
                        })
        
        return suggestions
    
    async def _suggest_from_date_patterns(
        self,
        dates: List
    ) -> List[Dict]:
        """Suggest date night reminders based on frequency"""
        suggestions = []
        
        if not dates:
            return suggestions
        
        # Calculate average date frequency
        completed_dates = [d for d in dates if d.status == 'completed' and d.completed_date]
        
        if len(completed_dates) >= 3:
            sorted_dates = sorted(completed_dates, key=lambda d: d.completed_date)
            
            # Calculate average days between dates
            intervals = []
            for i in range(1, len(sorted_dates)):
                days = (sorted_dates[i].completed_date - sorted_dates[i-1].completed_date).days
                intervals.append(days)
            
            avg_interval = sum(intervals) / len(intervals)
            
            # Suggest next date
            last_date = sorted_dates[-1].completed_date
            suggested_next = last_date + timedelta(days=avg_interval)
            
            if suggested_next > pendulum.now().date():
                suggestions.append({
                    "suggested_title": "Date Night",
                    "suggested_description": f"It's been a while! Plan your next date night",
                    "suggested_date": suggested_next,
                    "suggested_type": "date",
                    "reasoning": f"Based on your average of {int(avg_interval)} days between dates",
                    "confidence_score": 0.75,
                    "source": "date_frequency_pattern"
                })
        
        return suggestions
    
    async def _ai_generate_suggestions(
        self,
        user_id: str,
        milestones: List,
        gifts: List,
        dates: List
    ) -> List[Dict]:
        """Use AI to generate personalized reminder suggestions"""
        
        # Build context from user data
        context = {
            "milestones": [
                {
                    "title": m.title,
                    "date": str(m.milestone_date),
                    "type": m.milestone_type
                }
                for m in milestones[:10]
            ],
            "gifts": [
                {
                    "name": g.gift_name,
                    "occasion": g.occasion,
                    "date": str(g.occasion_date)
                }
                for g in gifts[:10]
            ],
            "date_frequency": len([d for d in dates if d.status == 'completed'])
        }
        
        prompt = f"""Analyze this couple's relationship data and suggest 3-5 meaningful reminders they might want to set.

**Their History**:
{context}

Suggest reminders for:
1. Upcoming meaningful occasions they might have forgotten
2. Thoughtful gestures based on their patterns
3. Special dates that would strengthen their relationship

For each suggestion, provide:
- Title
- Description  
- Suggested date (YYYY-MM-DD)
- Type (milestone/gift/date/custom)
- Reasoning why this is important
"""
        
        schema = {
            "suggestions": [
                {
                    "title": "string",
                    "description": "string",
                    "suggested_date": "string",
                    "type": "string",
                    "reasoning": "string"
                }
            ]
        }
        
        try:
            response = await ai_service.generate_structured(
                prompt=prompt,
                response_schema=schema,
                temperature=0.7
            )
            
            suggestions = []
            for s in response.get('suggestions', []):
                suggestions.append({
                    "suggested_title": s['title'],
                    "suggested_description": s['description'],
                    "suggested_date": pendulum.parse(s['suggested_date']).date(),
                    "suggested_type": s['type'],
                    "reasoning": s['reasoning'],
                    "confidence_score": 0.70,
                    "source": "ai_generated"
                })
            
            return suggestions
        except Exception as e:
            print(f"AI suggestion generation failed: {e}")
            return []
    
    async def _schedule_notifications(self, reminder: Reminder):
        """Schedule Celery tasks for reminder notifications"""
        
        if not reminder.alert_times:
            return
        
        for alert in reminder.alert_times:
            days_before = alert.get('days_before', 0)
            alert_time = alert.get('time', '09:00')
            
            # Calculate notification datetime
            notification_date = reminder.event_date - timedelta(days=days_before)
            notification_datetime = pendulum.parse(
                f"{notification_date} {alert_time}",
                tz='UTC'
            )
            
            # Schedule task
            if notification_datetime > pendulum.now('UTC'):
                schedule_reminder_notification.apply_async(
                    args=[str(reminder.id)],
                    eta=notification_datetime
                )
    
    async def _get_user_milestones(self, db: AsyncSession, couple_id: str):
        """Get couple's milestones"""
        # Implementation
        return []
    
    async def _get_user_gifts(self, db: AsyncSession, couple_id: str):
        """Get couple's gifts"""
        # Implementation
        return []
    
    async def _get_user_dates(self, db: AsyncSession, couple_id: str):
        """Get couple's dates"""
        # Implementation
        return []

reminder_service = ReminderService()
```

---

## 7. Celery Task Queue for Background Jobs

### Celery Configuration

```python
# app/tasks/celery_app.py
from celery import Celery
from celery.schedules import crontab
from app.config import settings

# Create Celery app
celery_app = Celery(
    "lovehub",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
    include=[
        'app.tasks.reminder_tasks',
        'app.tasks.notification_tasks',
        'app.tasks.analytics_tasks',
        'app.tasks.cleanup_tasks',
    ]
)

# Configuration
celery_app.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='UTC',
    enable_utc=True,
    task_track_started=True,
    task_time_limit=30 * 60,  # 30 minutes
    task_soft_time_limit=25 * 60,  # 25 minutes
)

# Periodic tasks (Celery Beat)
celery_app.conf.beat_schedule = {
    # Check for upcoming reminders every 5 minutes
    'check-upcoming-reminders': {
        'task': 'app.tasks.reminder_tasks.check_upcoming_reminders',
        'schedule': 300.0,  # 5 minutes
    },
    
    # Generate daily reminder suggestions
    'generate-daily-suggestions': {
        'task': 'app.tasks.reminder_tasks.generate_daily_suggestions',
        'schedule': crontab(hour=1, minute=0),  # 1 AM daily
    },
    
    # Send daily digest
    'send-daily-digest': {
        'task': 'app.tasks.notification_tasks.send_daily_digest',
        'schedule': crontab(hour=8, minute=0),  # 8 AM daily
    },
    
    # Process analytics
    'process-analytics': {
        'task': 'app.tasks.analytics_tasks.process_daily_analytics',
        'schedule': crontab(hour=2, minute=0),  # 2 AM daily
    },
    
    # Cleanup old data
    'cleanup-old-notifications': {
        'task': 'app.tasks.cleanup_tasks.cleanup_old_notifications',
        'schedule': crontab(hour=3, minute=0, day_of_week=0),  # 3 AM Sundays
    },
}

@celery_app.task(bind=True)
def debug_task(self):
    print(f'Request: {self.request!r}')
```

### Reminder Tasks

```python
# app/tasks/reminder_tasks.py
from app.tasks.celery_app import celery_app
from app.core.database import async_session_maker
from app.models.reminder import Reminder, ReminderNotificationLog
from app.services.reminder_service import reminder_service
from app.services.notification_service import notification_service
from sqlalchemy import select, and_
from datetime import datetime, timedelta
import pendulum

@celery_app.task(name='app.tasks.reminder_tasks.check_upcoming_reminders')
def check_upcoming_reminders():
    """Check for reminders that need to be sent in the next hour"""
    import asyncio
    return asyncio.run(_check_upcoming_reminders_async())

async def _check_upcoming_reminders_async():
    """Async implementation of check_upcoming_reminders"""
    async with async_session_maker() as db:
        # Find reminders with notifications due in the next hour
        now = pendulum.now('UTC')
        one_hour_from_now = now.add(hours=1)
        
        # Query for pending notifications
        query = select(ReminderNotificationLog).where(
            and_(
                ReminderNotificationLog.status == 'pending',
                ReminderNotificationLog.scheduled_for >= now,
                ReminderNotificationLog.scheduled_for <= one_hour_from_now
            )
        )
        
        result = await db.execute(query)
        pending_notifications = result.scalars().all()
        
        # Schedule each notification
        for notification in pending_notifications:
            schedule_reminder_notification.apply_async(
                args=[str(notification.reminder_id)],
                countdown=int((notification.scheduled_for - now).total_seconds())
            )
        
        return len(pending_notifications)

@celery_app.task(name='app.tasks.reminder_tasks.schedule_reminder_notification')
def schedule_reminder_notification(reminder_id: str):
    """Send notification for a specific reminder"""
    import asyncio
    return asyncio.run(_send_reminder_notification_async(reminder_id))

async def _send_reminder_notification_async(reminder_id: str):
    """Async implementation of send_reminder_notification"""
    async with async_session_maker() as db:
        # Get reminder
        query = select(Reminder).where(Reminder.id == reminder_id)
        result = await db.execute(query)
        reminder = result.scalar_one_or_none()
        
        if not reminder or reminder.status != 'active':
            return False
        
        # Send notifications based on preferences
        notifications_sent = []
        
        if reminder.notify_via_push:
            success = await notification_service.send_push_notification(
                user_id=str(reminder.user_id),
                title=reminder.title,
                body=reminder.description or f"Reminder: {reminder.title}",
                data={
                    "reminder_id": str(reminder.id),
                    "type": "reminder",
                    "event_date": str(reminder.event_date)
                }
            )
            notifications_sent.append(('push', success))
        
        if reminder.notify_via_email:
            success = await notification_service.send_email_notification(
                user_id=str(reminder.user_id),
                subject=reminder.title,
                body=reminder.description
            )
            notifications_sent.append(('email', success))
        
        if reminder.notify_via_sms:
            success = await notification_service.send_sms_notification(
                user_id=str(reminder.user_id),
                message=f"{reminder.title}: {reminder.description}"
            )
            notifications_sent.append(('sms', success))
        
        # Log notifications
        for notification_type, success in notifications_sent:
            log = ReminderNotificationLog(
                reminder_id=reminder.id,
                user_id=reminder.user_id,
                notification_type=notification_type,
                scheduled_for=datetime.utcnow(),
                sent_at=datetime.utcnow() if success else None,
                status='sent' if success else 'failed',
                title=reminder.title,
                message=reminder.description
            )
            db.add(log)
        
        await db.commit()
        
        return True

@celery_app.task(name='app.tasks.reminder_tasks.generate_daily_suggestions')
def generate_daily_suggestions():
    """Generate AI-powered reminder suggestions for all active users"""
    import asyncio
    return asyncio.run(_generate_daily_suggestions_async())

async def _generate_daily_suggestions_async():
    """Async implementation of generate_daily_suggestions"""
    async with async_session_maker() as db:
        # Get all active couples
        # For each couple, generate suggestions
        # This would be implemented based on your user query logic
        pass

@celery_app.task(name='app.tasks.reminder_tasks.create_automatic_reminders')
def create_automatic_reminders(milestone_id: str = None, gift_id: str = None):
    """Automatically create reminders for new milestones or gifts"""
    import asyncio
    return asyncio.run(_create_automatic_reminders_async(milestone_id, gift_id))

async def _create_automatic_reminders_async(milestone_id: str = None, gift_id: str = None):
    """Create automatic reminders based on system settings"""
    async with async_session_maker() as db:
        if milestone_id:
            # Create reminder for milestone
            # Implementation based on user's auto-reminder settings
            pass
        
        if gift_id:
            # Create reminder for gift occasion
            pass
```

---

## 8. Push Notification System

```python
# app/services/notification_service.py
from firebase_admin import messaging, initialize_app, credentials
from app.config import settings
from app.core.database import async_session_maker
from app.models.user import User
from sqlalchemy import select
import logging

logger = logging.getLogger(__name__)

# Initialize Firebase
cred = credentials.Certificate(settings.FIREBASE_CREDENTIALS_PATH)
firebase_app = initialize_app(cred)

class NotificationService:
    
    async def send_push_notification(
        self,
        user_id: str,
        title: str,
        body: str,
        data: dict = None
    ) -> bool:
        """Send push notification via Firebase Cloud Messaging"""
        
        try:
            # Get user's FCM token
            async with async_session_maker() as db:
                query = select(User).where(User.id == user_id)
                result = await db.execute(query)
                user = result.scalar_one_or_none()
                
                if not user or not user.fcm_token:
                    logger.warning(f"No FCM token for user {user_id}")
                    return False
            
            # Create message
            message = messaging.Message(
                notification=messaging.Notification(
                    title=title,
                    body=body,
                ),
                data=data or {},
                token=user.fcm_token,
                android=messaging.AndroidConfig(
                    priority='high',
                    notification=messaging.AndroidNotification(
                        icon='ic_notification',
                        color='#E6007A',
                        sound='default',
                    ),
                ),
                apns=messaging.APNSConfig(
                    payload=messaging.APNSPayload(
                        aps=messaging.Aps(
                            badge=1,
                            sound='default',
                        ),
                    ),
                ),
            )
            
            # Send message
            response = messaging.send(message)
            logger.info(f"Push notification sent to {user_id}: {response}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send push notification: {e}")
            return False
    
    async def send_email_notification(
        self,
        user_id: str,
        subject: str,
        body: str,
        html_body: str = None
    ) -> bool:
        """Send email notification via SendGrid"""
        
        try:
            # Get user email
            async with async_session_maker() as db:
                query = select(User).where(User.id == user_id)
                result = await db.execute(query)
                user = result.scalar_one_or_none()
                
                if not user or not user.email:
                    return False
            
            # Send email using SendGrid
            from sendgrid import SendGridAPIClient
            from sendgrid.helpers.mail import Mail
            
            message = Mail(
                from_email=settings.FROM_EMAIL,
                to_emails=user.email,
                subject=subject,
                plain_text_content=body,
                html_content=html_body or body
            )
            
            sg = SendGridAPIClient(settings.SENDGRID_API_KEY)
            response = sg.send(message)
            
            return response.status_code == 202
            
        except Exception as e:
            logger.error(f"Failed to send email: {e}")
            return False
    
    async def send_sms_notification(
        self,
        user_id: str,
        message: str
    ) -> bool:
        """Send SMS notification via Twilio"""
        
        if not settings.TWILIO_ACCOUNT_SID:
            return False
        
        try:
            # Get user phone
            async with async_session_maker() as db:
                query = select(User).where(User.id == user_id)
                result = await db.execute(query)
                user = result.scalar_one_or_none()
                
                if not user or not user.phone:
                    return False
            
            # Send SMS using Twilio
            from twilio.rest import Client
            
            client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
            
            sms = client.messages.create(
                body=message,
                from_=settings.TWILIO_PHONE_NUMBER,
                to=user.phone
            )
            
            return sms.status in ['queued', 'sent', 'delivered']
            
        except Exception as e:
            logger.error(f"Failed to send SMS: {e}")
            return False

notification_service = NotificationService()
```

---

## 9. Requirements File

```txt
# requirements.txt

# FastAPI
fastapi==0.104.1
uvicorn[standard]==0.24.0
python-multipart==0.0.6

# Database
sqlalchemy[asyncio]==2.0.23
alembic==1.12.1
asyncpg==0.29.0
psycopg2-binary==2.9.9

# Redis
redis==5.0.1
hiredis==2.2.3

# Celery
celery==5.3.4
flower==2.0.1

# Authentication
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4

# Pydantic
pydantic==2.5.0
pydantic-settings==2.1.0

# AI
anthropic==0.7.8

# AWS
boto3==1.29.7
botocore==1.32.7

# HTTP Client
httpx==0.25.2

# Date/Time
pendulum==3.0.0
python-dateutil==2.8.2

# Data Processing
pandas==2.1.4
numpy==1.26.2
scikit-learn==1.3.2

# Image Processing
Pillow==10.1.0

# Email
sendgrid==6.11.0

# SMS
twilio==8.11.0

# Push Notifications
firebase-admin==6.3.0

# Stripe
stripe==7.8.0

# Google
google-api-python-client==2.108.0
googlemaps==4.10.0

# Monitoring
sentry-sdk==1.38.0

# Testing
pytest==7.4.3
pytest-asyncio==0.21.1
pytest-cov==4.1.0
httpx==0.25.2

# Dev tools
black==23.12.0
flake8==6.1.0
mypy==1.7.1
```

---

## 10. Installation & Setup

### Quick Start

```bash
# 1. Clone repository
git clone https://github.com/yourusername/lovehub-backend.git
cd lovehub-backend

# 2. Create virtual environment
python3.11 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt
pip install -r requirements-dev.txt

# 4. Set up environment variables
cp .env.example .env
# Edit .env with your values

# 5. Set up database
alembic upgrade head

# 6. Run the application
uvicorn app.main:app --reload --port 8000

# 7. Run Celery worker (in another terminal)
celery -A app.tasks.celery_app worker --loglevel=info

# 8. Run Celery beat (in another terminal)
celery -A app.tasks.celery_app beat --loglevel=info

# 9. (Optional) Run Flower for monitoring
celery -A app.tasks.celery_app flower
```

### Docker Setup (Recommended)

```yaml
# docker-compose.yml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: lovehub
      POSTGRES_USER: lovehub
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  backend:
    build: .
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000
    volumes:
      - .:/app
    ports:
      - "8000:8000"
    depends_on:
      - postgres
      - redis
    env_file:
      - .env

  celery_worker:
    build: .
    command: celery -A app.tasks.celery_app worker --loglevel=info
    volumes:
      - .:/app
    depends_on:
      - postgres
      - redis
    env_file:
      - .env

  celery_beat:
    build: .
    command: celery -A app.tasks.celery_app beat --loglevel=info
    volumes:
      - .:/app
    depends_on:
      - postgres
      - redis
    env_file:
      - .env

  flower:
    build: .
    command: celery -A app.tasks.celery_app flower
    ports:
      - "5555:5555"
    depends_on:
      - redis
    env_file:
      - .env

volumes:
  postgres_data:
```

```bash
# Run with Docker
docker-compose up -d
```

---

## Summary of Key Changes from Node.js Version

### ✅ What's Better with Python:

1. **AI Integration**: Native Anthropic SDK, better ML libraries
2. **Data Processing**: Pandas, NumPy for analytics and recommendations
3. **Task Queue**: Celery is industry-standard, more robust than Node alternatives
4. **Reminder System**: Better date/time handling, cron-like scheduling
5. **Scientific Computing**: Access to scikit-learn for recommendation algorithms
6. **Async Support**: Modern async/await with asyncio

### 📝 Implementation Priority for AI Tools:

1. **Week 1-2**: FastAPI setup, database, authentication
2. **Week 3-4**: Core AI services (date generator, gift recommender)
3. **Week 5-6**: Reminder system with Celery
4. **Week 7-8**: Timeline, Proposal planner
5. **Week 9-10**: Notifications, premium features
6. **Week 11-12**: Polish, testing, deployment

This Python backend is optimized for AI integration and includes a comprehensive reminder system that the Node.js version lacked!
