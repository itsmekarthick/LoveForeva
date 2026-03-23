# LoveForeva Supabase Deployment Guide

## Overview
This guide covers deploying the LoveForeva app with Supabase for backend, Vercel for frontend, and Railway for backend API.

## Supabase Configuration

Your Supabase project is already configured with:
- **URL:** https://qmmahvbwdwhmsesjfabe.supabase.co
- **Database:** PostgreSQL hosted on Supabase
- **Connection:** Direct PostgreSQL connection available

### Files Created
- `.env` files in backend and frontend with Supabase credentials
- `supabase.ts` client utility in frontend for Supabase integration
- `requirements.txt` updated with supabase Python package
- Frontend `package.json` updated with @supabase/supabase-js

---

## Deployment Steps

### 1. Backend Deployment (Railway)

#### Prerequisites
- Railway account: https://railway.app
- GitHub repository connected to Railway

#### Steps
1. Create new Railway project
2. Connect GitHub repository
3. Add PostgreSQL plugin to Railway (or use Supabase directly)
4. Set environment variables in Railway dashboard:
   ```
   DATABASE_URL=postgresql+asyncpg://postgres:yRcfJa0rER0dTJZS@db.qmmahvbwdwhmsesjfabe.supabase.co:5432/postgres
   SUPABASE_URL=https://qmmahvbwdwhmsesjfabe.supabase.co
   SUPABASE_PUBLISHABLE_KEY=sb_publishable_tYO69fQuwyKaaMVPhp-bVA_khrDDMwG
   SECRET_KEY=<generate-secure-key>
   CORS_ORIGINS=["https://yourdomain.com"]
   ```
5. Deploy: Railway automatically deploys on git push
6. Note your backend URL (e.g., `https://loveforeva-api.railway.app`)

### 2. Frontend Deployment (Vercel)

#### Prerequisites
- Vercel account: https://vercel.com
- GitHub repository connected to Vercel

#### Steps
1. Import project into Vercel
2. Select `loveforeva-frontend` directory as root
3. Set build command: `npm run build`
4. Set environment variables in Vercel:
   ```
   VITE_SUPABASE_URL=https://qmmahvbwdwhmsesjfabe.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_tYO69fQuwyKaaMVPhp-bVA_khrDDMwG
   VITE_API_BASE_URL=https://loveforeva-api.railway.app/api/v1
   ```
5. Deploy: Vercel automatically deploys on git push
6. Your frontend URL will be shown (e.g., `https://loveforeva.vercel.app`)

### 3. Supabase Setup

#### Database Initialization
1. Go to Supabase dashboard: https://app.supabase.com
2. Select your project (qmmahvbwdwhmsesjfabe)
3. Run migrations manually via SQL editor or via your backend deployment

#### Key Supabase Features Available
- **Authentication:** Built-in auth with email/password, OAuth
- **Real-time:** Enable real-time subscriptions for live data
- **Row Level Security (RLS):** Set up security policies
- **Backups:** Automatic daily backups included
- **Storage:** File storage for images/media

---

## Database Migration

The backend will automatically create tables on startup via SQLAlchemy:

```python
# In app/main.py lifespan function
async with engine.begin() as conn:
    await conn.run_sync(Base.metadata.create_all)
```

**OR** manually run migrations:

1. Via Supabase SQL editor:
   - Create tables based on your models in `app/models/`

2. Via Alembic (if configured):
   ```bash
   alembic upgrade head
   ```

---

## Local Development

### Backend
```bash
cd loveforeva-backend
pip install -r requirements.txt
# Update .env with Supabase credentials
python -m uvicorn app.main:app --reload
```

### Frontend
```bash
cd loveforeva-frontend
npm install
npm run dev
```

---

## Security Checklist

- [ ] Change `SECRET_KEY` in production
- [ ] Set restrictive `CORS_ORIGINS`
- [ ] Enable RLS on Supabase tables
- [ ] Store API keys in environment variables only
- [ ] Use HTTPS for all connections
- [ ] Set up backups for Supabase
- [ ] Enable Supabase audit logs
- [ ] Configure firewall rules in Supabase

---

## Monitoring

### Backend (Railway)
- View logs: Railway dashboard → Logs tab
- Monitor metrics: CPU, memory, request count

### Frontend (Vercel)
- View analytics: Vercel dashboard
- Check performance: Vercel Analytics tab

### Supabase
- View database metrics: Supabase dashboard
- Monitor API usage: Supabase dashboard → API tab

---

## Troubleshooting

### Connection Issues
- Verify Supabase credentials in `.env`
- Check database connection string format
- Ensure firewall allows connections

### CORS Errors
- Update `CORS_ORIGINS` in backend `.env`
- Verify frontend URL is in the allowed list

### Build Failures
- Check build logs in Vercel/Railway
- Ensure all dependencies are in `requirements.txt` or `package.json`

---

## Next Steps

1. Update `SECRET_KEY` with a secure value
2. Configure custom domain
3. Set up monitoring and error tracking
4. Implement auto-scaling policies
5. Set up CI/CD pipeline for automated tests

---

## Support

For issues with:
- **Supabase:** https://supabase.com/docs
- **Vercel:** https://vercel.com/docs
- **Railway:** https://railway.app/docs
