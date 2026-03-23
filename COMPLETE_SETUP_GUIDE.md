# 🚀 Complete Setup & Deployment Guide

## Part 1: Local Installation & Testing

### Step 1: Install Frontend Dependencies

```bash
cd loveforeva-frontend
npm install
```

**Expected output:**
```
added XXX packages in X.XXs
```

**Verify installation:**
```bash
npm list @supabase/supabase-js
```

---

### Step 2: Install Backend Dependencies

```bash
cd loveforeva-backend
pip install -r requirements.txt
```

**Expected output:**
```
Successfully installed XXX packages
```

**Verify installation:**
```bash
pip show supabase sqlalchemy uvicorn
```

---

## Part 2: Local Testing

### Test Backend

#### Start Backend Server
```bash
cd loveforeva-backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Expected output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

#### Verify Backend Health
Open browser and go to: **http://localhost:8000/health**

**Expected response:**
```json
{
  "status": "healthy",
  "app": "LoveForeva",
  "version": "2.0.0",
  "environment": "production"
}
```

#### View API Docs
Open browser: **http://localhost:8000/api/docs**

You should see Swagger UI with all API endpoints.

---

### Test Frontend

#### In another terminal, start Frontend Dev Server
```bash
cd loveforeva-frontend
npm run dev
```

**Expected output:**
```
  VITE v7.2.4  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

#### Open Frontend in Browser
Go to: **http://localhost:5173**

You should see the LoveForeva app home page.

---

### Test Supabase Connection

#### Backend Connection Test
Create a test file: `test_supabase.py`

```python
from app.config import settings
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine

async def test_connection():
    try:
        engine = create_async_engine(settings.DATABASE_URL, echo=False)
        async with engine.begin() as conn:
            result = await conn.exec("SELECT 1")
        print("✓ Database connected successfully!")
        await engine.dispose()
    except Exception as e:
        print(f"✗ Connection failed: {e}")

asyncio.run(test_connection())
```

Run it:
```bash
python test_supabase.py
```

**Expected:** ✓ Database connected successfully!

#### Frontend Supabase Client Test
Check browser console (F12 → Console tab):

```javascript
import { supabase } from './src/supabase'
console.log('Supabase URL:', supabase.supabaseUrl)
console.log('Supabase initialized:', !!supabase)
```

**Expected:** No errors, Supabase client initialized

---

## Part 3: Supabase Database Schema Setup

### Option A: Via Supabase Dashboard (Recommended for beginners)

1. Go to: https://app.supabase.com
2. Select your project: `qmmahvbwdwhmsesjfabe`
3. Go to **SQL Editor** tab
4. Create tables by running SQL:

#### Create Users Table
```sql
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  profile_picture_url TEXT,
  bio TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_users_email ON users(email);
```

#### Create Couples Table
```sql
CREATE TABLE IF NOT EXISTS couples (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id UUID NOT NULL REFERENCES users(id),
  user2_id UUID NOT NULL REFERENCES users(id),
  couple_name VARCHAR(255),
  anniversary_date DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_couples_users ON couples(user1_id, user2_id);
```

#### Create Timeline Table
```sql
CREATE TABLE IF NOT EXISTS timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES couples(id),
  event_type VARCHAR(50),
  title VARCHAR(255),
  description TEXT,
  event_date DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_timeline_couple ON timeline(couple_id);
```

#### Create Dates Table
```sql
CREATE TABLE IF NOT EXISTS dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES couples(id),
  title VARCHAR(255),
  description TEXT,
  date_scheduled TIMESTAMP,
  location VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_dates_couple ON dates(couple_id);
```

5. After running each SQL, verify in **Table Editor** that tables are created

---

### Option B: Via Backend Migration (Advanced)

The backend will auto-create tables if SQLAlchemy models are defined.

Check `app/models/` directory and verify all models exist, then:

```bash
# Backend will create tables automatically on first run
python -m uvicorn app.main:app --reload
```

Check Supabase dashboard → Table Editor to confirm tables were created.

---

## Part 4: Deployment to Production

### 4A: Deploy Frontend to Vercel

#### Step 1: Create Vercel Account
- Go to https://vercel.com/signup
- Sign up with GitHub
- Authorize Vercel to access your GitHub repositories

#### Step 2: Import Project
1. Click **Add New...** → **Project**
2. Search for your LoveForeva repository
3. Select it
4. Under **Root Directory**, select: `loveforeva-frontend`
5. Click **Deploy**

#### Step 3: Configure Environment Variables
1. After deployment completes, go to **Settings** → **Environment Variables**
2. Add these variables:

```
VITE_SUPABASE_URL = https://qmmahvbwdwhmsesjfabe.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY = sb_publishable_tYO69fQuwyKaaMVPhp-bVA_khrDDMwG
VITE_API_BASE_URL = https://YOUR-RAILWAY-URL/api/v1
VITE_ENVIRONMENT = production
```

(Replace `YOUR-RAILWAY-URL` after backend deployment)

#### Step 4: Redeploy
1. Go to **Deployments**
2. Click the latest deployment
3. Click **Redeploy**

**Your Frontend URL:** `https://loveforeva-XXXXX.vercel.app` (shown in dashboard)

---

### 4B: Deploy Backend to Railway

#### Step 1: Create Railway Account
- Go to https://railway.app/login
- Sign up with GitHub
- Authorize Railway

#### Step 2: Create New Project
1. Click **Create a new project**
2. Select **GitHub Repo**
3. Search for your LoveForeva repository
4. Select it
5. Configure the service:
   - **Root Directory:** `loveforeva-backend`
   - **Framework:** Python
6. Click **Deploy**

#### Step 3: Configure Environment Variables
After deployment starts:
1. Go to **Variables** tab
2. Add all variables from your `.env`:

```
DATABASE_URL = postgresql+asyncpg://postgres:yRcfJa0rER0dTJZS@db.qmmahvbwdwhmsesjfabe.supabase.co:5432/postgres
SUPABASE_URL = https://qmmahvbwdwhmsesjfabe.supabase.co
SUPABASE_PUBLISHABLE_KEY = sb_publishable_tYO69fQuwyKaaMVPhp-bVA_khrDDMwG
SECRET_KEY = your-super-secret-key-change-this-32-chars-min
ENVIRONMENT = production
CORS_ORIGINS = ["https://loveforeva-XXXXX.vercel.app"]
```

#### Step 4: Monitor Deployment
1. Go to **Logs** tab
2. Wait for: `Application startup complete`
3. Check **Metrics** tab for health status

**Your Backend URL:** `https://your-railway-url.railway.app` (shown in dashboard)

---

### 4C: Update Frontend with Backend URL
Once backend is deployed:

1. Go to Vercel project
2. **Settings** → **Environment Variables**
3. Update: `VITE_API_BASE_URL = https://your-railway-url.railway.app/api/v1`
4. Go to **Deployments** → Redeploy latest

---

## Part 5: Post-Deployment Verification

### Verify Backend is Running
```bash
curl https://your-railway-url.railway.app/health
```

Expected response:
```json
{"status": "healthy", "app": "LoveForeva", "version": "2.0.0", "environment": "production"}
```

### Verify Frontend is Running
Open browser: `https://loveforeva-XXXXX.vercel.app`

Should load without errors.

### Verify API Communication
In browser console (F12 → Console):

```javascript
fetch('https://your-railway-url.railway.app/api/v1/auth/status')
  .then(r => r.json())
  .then(d => console.log('✓ API Connected:', d))
  .catch(e => console.error('✗ API Error:', e))
```

Should show success message.

---

## Troubleshooting

### Frontend Won't Load
- [ ] Check CORS_ORIGINS in backend includes frontend URL
- [ ] Check VITE_API_BASE_URL is correct
- [ ] Check network tab in DevTools (F12)

### Backend Won't Deploy on Railway
- [ ] Check Procfile exists with correct command
- [ ] Check requirements.txt has all dependencies
- [ ] View Railway logs for errors
- [ ] Ensure DATABASE_URL is correct

### Database Connection Fails
- [ ] Verify Supabase project is active
- [ ] Check DATABASE_URL has correct password
- [ ] Check firewall allows connections (Supabase allows all by default)

### CORS Errors
- [ ] Add frontend URL to CORS_ORIGINS
- [ ] Redeploy backend
- [ ] Clear browser cache (Ctrl+Shift+Delete)

---

## Summary of Commands

```bash
# Local development
cd loveforeva-frontend && npm run dev      # Frontend at localhost:5173
cd loveforeva-backend && python -m uvicorn app.main:app --reload  # Backend at localhost:8000

# Production URLs (after deployment)
Frontend: https://loveforeva-XXXXX.vercel.app
Backend: https://your-railway-url.railway.app
Database: PostgreSQL on Supabase

# Health checks
curl https://your-railway-url.railway.app/health
curl https://loveforeva-XXXXX.vercel.app/
```

---

## Next Steps

1. ✅ Install dependencies locally
2. ✅ Test backend and frontend locally
3. ✅ Create Supabase tables
4. ✅ Deploy backend to Railway
5. ✅ Deploy frontend to Vercel
6. ✅ Update API URLs
7. ⏳ Monitor in production
8. ⏳ Set up custom domain (optional)

---

**Total time estimate:** 30-60 minutes

**Need help?** Check the error messages or refer to platform docs:
- Supabase: https://supabase.com/docs
- Vercel: https://vercel.com/docs
- Railway: https://railway.app/docs
