# 📱 Quick Reference Card

## 🔑 Your Credentials

```
SUPABASE_URL: https://qmmahvbwdwhmsesjfabe.supabase.co
SUPABASE_KEY: sb_publishable_tYO69fQuwyKaaMVPhp-bVA_khrDDMwG
DATABASE: postgresql://postgres:yRcfJa0rER0dTJZS@db.qmmahvbwdwhmsesjfabe.supabase.co:5432/postgres
```

---

## 💻 Local Development Commands

```bash
# Terminal 1: Frontend
cd loveforeva-frontend
npm install
npm run dev
# Opens at http://localhost:5173

# Terminal 2: Backend
cd loveforeva-backend
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
# Opens at http://localhost:8000
# Docs at http://localhost:8000/api/docs
```

---

## 📊 Supabase Database Tables to Create

**Run in Supabase SQL Editor:**

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  profile_picture_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Couples
CREATE TABLE couples (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id UUID NOT NULL REFERENCES users(id),
  user2_id UUID NOT NULL REFERENCES users(id),
  couple_name VARCHAR(255),
  anniversary_date DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Timeline
CREATE TABLE timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES couples(id),
  event_type VARCHAR(50),
  title VARCHAR(255),
  description TEXT,
  event_date DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Dates
CREATE TABLE dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES couples(id),
  title VARCHAR(255),
  description TEXT,
  date_scheduled TIMESTAMP,
  location VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🚀 Deployment Steps (3 Easy Steps)

### Step 1: Deploy Backend to Railway (5 min)
```
1. Go to https://railway.app/login
2. Click "Create a new project" → "GitHub Repo"
3. Select LoveForeva repo
4. Set Root Directory to: loveforeva-backend
5. Add environment variables from backend/.env
6. Wait for deployment (logs show "Application startup complete")
7. Copy your Railway URL
```

### Step 2: Deploy Frontend to Vercel (5 min)
```
1. Go to https://vercel.com
2. Click "Add New" → "Project"
3. Select LoveForeva repo
4. Set Root Directory to: loveforeva-frontend
5. Add environment variables:
   VITE_SUPABASE_URL=https://qmmahvbwdwhmsesjfabe.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_tYO69fQuwyKaaMVPhp-bVA_khrDDMwG
   VITE_API_BASE_URL=https://[RAILWAY-URL]/api/v1
6. Deploy
```

### Step 3: Final Setup (2 min)
```
1. Update Vercel frontend with correct API URL
2. Go to Vercel Settings → Environment Variables
3. Update VITE_API_BASE_URL with your Railway URL
4. Redeploy
5. Done!
```

---

## ✅ Verification Checklist

After deployment, verify:

```bash
# Backend health
curl https://[RAILWAY-URL]/health

# Frontend loads
Open https://[VERCEL-URL] in browser

# Database connected
Go to Supabase → Table Editor (should see your tables)

# API working
curl https://[RAILWAY-URL]/api/docs (should show Swagger UI)
```

---

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| CORS Error | Add Vercel URL to backend `CORS_ORIGINS` and redeploy |
| Database Error | Check DATABASE_URL in Railway env vars |
| Frontend Won't Load | Check `VITE_API_BASE_URL` in Vercel is correct |
| Build Failed | Check `npm run build` works locally first |
| Railway Won't Deploy | Check `Procfile` exists and is correct |

---

## 📱 Test Endpoints

```
Frontend: https://[VERCEL-URL]
Backend: https://[RAILWAY-URL]
API Docs: https://[RAILWAY-URL]/api/docs
Health: https://[RAILWAY-URL]/health
Database: Supabase Dashboard
```

---

## 🔐 Security Reminders

✅ Never commit `.env` files (already in `.gitignore`)
✅ Use platform secret management (Vercel Secrets, Railway Variables)
✅ Regenerate `SECRET_KEY` for production
✅ Enable Row-Level Security in Supabase
✅ Monitor API usage and set billing alerts

---

## 📞 Platform Docs

- **Supabase:** https://supabase.com/docs
- **Vercel:** https://vercel.com/docs
- **Railway:** https://railway.app/docs
- **FastAPI:** https://fastapi.tiangolo.com
- **React/Vite:** https://vitejs.dev

---

## 📋 File Locations

```
loveforeva-backend/
├── .env (credentials here)
├── requirements.txt (Python deps)
├── Procfile (startup command)
└── app/
    ├── main.py (FastAPI app)
    └── config.py (settings)

loveforeva-frontend/
├── .env (credentials here)
├── package.json (Node deps)
├── vite.config.ts (build config)
└── src/
    └── supabase.ts (Supabase client)
```

---

**Status:** ✅ Ready to Deploy
**Estimated Time:** 30-45 minutes total
**Support:** Refer to platform docs or COMPLETE_SETUP_GUIDE.md
