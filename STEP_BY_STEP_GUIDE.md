# 📸 Step-by-Step Visual Deployment Guide

## Phase 1: Local Setup (30 minutes)

### Step 1.1: Install Frontend Dependencies

**What to do:**
```bash
cd loveforeva-frontend
npm install
```

**What to expect:**
```
$ npm install
npm warn blah blah...
added 150+ packages in 45s
```

**Verify:**
```bash
npm list @supabase/supabase-js
```

Should show version `^2.38.0`

---

### Step 1.2: Install Backend Dependencies

**What to do:**
```bash
cd loveforeva-backend
pip install -r requirements.txt
```

**What to expect:**
```
Collecting fastapi==0.104.1
  Downloading fastapi-0.104.1-py3-none-any.whl
...
Successfully installed 50+ packages
```

**Verify:**
```bash
pip show supabase uvicorn sqlalchemy
```

All three should show installed with version numbers.

---

### Step 1.3: Test Backend Locally

**What to do:**
```bash
cd loveforeva-backend
python -m uvicorn app.main:app --reload
```

**What to expect:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

**If you see database errors:**
- This is OK for local testing (Supabase will be used in production)
- Backend starts anyway and serves API

**Verify in browser:**
- Go to http://localhost:8000/health
- You should see JSON response

---

### Step 1.4: Test Frontend Locally

**What to do (in NEW terminal):**
```bash
cd loveforeva-frontend
npm run dev
```

**What to expect:**
```
VITE v7.2.4  ready in 500ms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

**Verify in browser:**
- Open http://localhost:5173
- You should see LoveForeva home page
- No red errors in console (F12)

---

## Phase 2: Supabase Setup (15 minutes)

### Step 2.1: Access Supabase Dashboard

**What to do:**
1. Go to: https://app.supabase.com
2. Look for your project: `qmmahvbwdwhmsesjfabe`
3. Click on it
4. Go to **SQL Editor** (left sidebar)

---

### Step 2.2: Create Database Tables

**What to do:**
1. Click **New Query**
2. Copy-paste the SQL below
3. Click **Run**

**SQL to run:**

```sql
-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  profile_picture_url TEXT,
  bio TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create couples table
CREATE TABLE IF NOT EXISTS couples (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id UUID NOT NULL REFERENCES users(id),
  user2_id UUID NOT NULL REFERENCES users(id),
  couple_name VARCHAR(255),
  anniversary_date DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create timeline table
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

-- Create dates table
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
```

**What to expect:**
```
Success: no rows returned
```

---

### Step 2.3: Verify Tables Created

**What to do:**
1. Go to **Table Editor** (left sidebar)
2. You should see your tables listed:
   - `users`
   - `couples`
   - `timeline`
   - `dates`

**Verify:**
Click on each table to see columns are there.

---

## Phase 3: Deploy Backend to Railway (15 minutes)

### Step 3.1: Create Railway Account

**What to do:**
1. Go to: https://railway.app
2. Click **Login** → **Login with GitHub**
3. Authorize Railway
4. You're in!

---

### Step 3.2: Create Project

**What to do:**
1. Click **Create a new project**
2. Select **GitHub Repo**
3. Search for "LoveForeva"
4. Select your repository

**Wait for:** Railway to load repository details

---

### Step 3.3: Configure Backend Service

**What to do:**
1. Root Directory: select `loveforeva-backend`
2. Framework: should auto-detect as Python
3. Click **Deploy**

**Wait for:** Initial deployment to start

---

### Step 3.4: Add Environment Variables

**What to do:**
1. Go to **Variables** tab
2. Click **Add Variable** for each:

```
DATABASE_URL = postgresql+asyncpg://postgres:yRcfJa0rER0dTJZS@db.qmmahvbwdwhmsesjfabe.supabase.co:5432/postgres

SUPABASE_URL = https://qmmahvbwdwhmsesjfabe.supabase.co

SUPABASE_PUBLISHABLE_KEY = sb_publishable_tYO69fQuwyKaaMVPhp-bVA_khrDDMwG

SECRET_KEY = your-super-secret-key-change-this-in-production-12345

ENVIRONMENT = production

CORS_ORIGINS = ["http://localhost:5173"]
```

3. Click **Save** for each variable

---

### Step 3.5: Monitor Deployment

**What to do:**
1. Go to **Logs** tab
2. Watch for:

```
INFO:     Application startup complete
```

**Wait for:** Backend to be fully deployed (usually 2-3 minutes)

**Once deployed, you'll see:**
- A URL like: `https://loveforeva-api-production-XXXX.railway.app`
- **Save this URL** - you need it for frontend!

---

## Phase 4: Deploy Frontend to Vercel (15 minutes)

### Step 4.1: Create Vercel Account

**What to do:**
1. Go to: https://vercel.com
2. Click **Sign Up** → **Continue with GitHub**
3. Authorize Vercel
4. You're in!

---

### Step 4.2: Import Project

**What to do:**
1. Click **Add New** → **Project**
2. Search for "LoveForeva" repository
3. Click **Import**

---

### Step 4.3: Configure Frontend

**What to do:**
1. **Root Directory:** Select `loveforeva-frontend`
2. **Framework Preset:** Should be Vite
3. **Build Command:** Should be `npm run build`
4. Click **Deploy**

**Wait for:** Initial build and deployment

---

### Step 4.4: Add Environment Variables

**What to do:**
1. Once deployed, go to **Settings** → **Environment Variables**
2. Add each variable:

```
VITE_SUPABASE_URL = https://qmmahvbwdwhmsesjfabe.supabase.co

VITE_SUPABASE_PUBLISHABLE_KEY = sb_publishable_tYO69fQuwyKaaMVPhp-bVA_khrDDMwG

VITE_API_BASE_URL = https://[YOUR-RAILWAY-URL]/api/v1
```

(Replace `[YOUR-RAILWAY-URL]` with your Railway backend URL from Step 3.5)

3. Click **Save**

---

### Step 4.5: Redeploy Frontend

**What to do:**
1. Go to **Deployments** tab
2. Click on the latest deployment
3. Click **Redeploy** (or **. . .** → **Redeploy**)

**Wait for:** Redeployment to complete

**Your Frontend URL:**
- Will be shown on the deployment page
- Example: `https://loveforeva-abc123.vercel.app`

---

## Phase 5: Final Verification (5 minutes)

### Step 5.1: Test Backend Health

**What to do:**
1. In browser, go to:
   ```
   https://[YOUR-RAILWAY-URL]/health
   ```
2. You should see:
   ```json
   {
     "status": "healthy",
     "app": "LoveForeva",
     "version": "2.0.0",
     "environment": "production"
   }
   ```

---

### Step 5.2: Test Frontend Loads

**What to do:**
1. In browser, go to:
   ```
   https://[YOUR-VERCEL-URL]
   ```
2. You should see LoveForeva home page
3. Open DevTools (F12) → Console tab
4. You should NOT see any red errors

---

### Step 5.3: Test API Communication

**What to do:**
1. Open DevTools (F12) → Console
2. Paste and run:
   ```javascript
   fetch('https://[YOUR-RAILWAY-URL]/health')
     .then(r => r.json())
     .then(d => console.log('✓ Connected:', d))
     .catch(e => console.error('✗ Error:', e))
   ```
3. You should see: `✓ Connected: {status: "healthy", ...}`

---

## Phase 6: Troubleshooting

### Problem: CORS Error

**Error message:**
```
Access to XMLHttpRequest at 'https://railway-url...' 
from origin 'https://vercel-url...' has been blocked by CORS policy
```

**Fix:**
1. Go to Railway dashboard
2. Go to **Variables** tab
3. Update: `CORS_ORIGINS = ["https://[YOUR-VERCEL-URL]"]`
4. Go to Deployments → Redeploy

---

### Problem: 502 Bad Gateway

**Error message:**
```
502 Bad Gateway
```

**Fix:**
1. Check Railway logs (Logs tab)
2. Look for errors
3. If database error:
   - Verify DATABASE_URL is correct
   - Check Supabase project is active
4. Redeploy

---

### Problem: Frontend Blank Screen

**What to check:**
1. Open F12 → Console
2. Look for errors
3. If API errors: check VITE_API_BASE_URL
4. If Supabase errors: check VITE_SUPABASE_URL

---

## 🎉 Success Indicators

You know everything works when:

✅ Backend health check returns `{"status": "healthy"}`
✅ Frontend loads at Vercel URL
✅ No red errors in browser console
✅ Supabase dashboard shows your tables
✅ Frontend can connect to backend API

---

## 📞 Support Resources

- Railway logs: Check for "Application startup complete"
- Vercel logs: Check for build errors
- Supabase dashboard: Verify tables and data
- Browser console (F12): Check for JavaScript errors

---

## Summary

**Step-by-step:**
1. ✅ Install dependencies locally
2. ✅ Test both locally
3. ✅ Create Supabase tables
4. ✅ Deploy backend to Railway
5. ✅ Deploy frontend to Vercel
6. ✅ Verify everything works

**Total time: ~60 minutes**
**Status: Ready for production!**
