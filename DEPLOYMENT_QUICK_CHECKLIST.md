# 📋 DEPLOYMENT QUICK CHECKLIST

## 🚀 Before You Start
- [ ] Read STEP_BY_STEP_GUIDE.md (or at least Phase 1)
- [ ] Have Vercel account ready
- [ ] Have Railway account ready
- [ ] Have Supabase credentials (you have them!)

---

## ⏱️ PHASE 1: LOCAL SETUP (30 minutes)

### Install Dependencies
```bash
cd loveforeva-frontend && npm install
```
- [ ] Frontend dependencies installed
- [ ] No errors in npm output

```bash
cd loveforeva-backend && pip install -r requirements.txt
```
- [ ] Backend dependencies installed
- [ ] No errors in pip output

### Test Frontend
```bash
cd loveforeva-frontend && npm run dev
```
- [ ] Frontend starts without errors
- [ ] Opens at http://localhost:5173
- [ ] No red errors in browser console
- [ ] Can see home page

### Test Backend
```bash
cd loveforeva-backend && python -m uvicorn app.main:app --reload
```
- [ ] Backend starts without errors
- [ ] Console shows "Application startup complete"
- [ ] Health check: http://localhost:8000/health works
- [ ] Returns JSON response

---

## 📊 PHASE 2: SUPABASE SETUP (15 minutes)

### Create Tables
- [ ] Go to https://app.supabase.com
- [ ] Select project: qmmahvbwdwhmsesjfabe
- [ ] Go to SQL Editor
- [ ] Run CREATE TABLE statements (from STEP_BY_STEP_GUIDE.md)

### Verify Tables
- [ ] Go to Table Editor
- [ ] See `users` table ✓
- [ ] See `couples` table ✓
- [ ] See `timeline` table ✓
- [ ] See `dates` table ✓

---

## 🚀 PHASE 3: DEPLOY BACKEND (15 minutes)

### Railway Setup
- [ ] Go to https://railway.app
- [ ] Create new project
- [ ] Import from GitHub (LoveForeva repo)

### Configure
- [ ] Root Directory: `loveforeva-backend`
- [ ] Add environment variables from `.env`
- [ ] Deployment starts

### Monitor
- [ ] Go to Logs tab
- [ ] See "Application startup complete"
- [ ] Wait for green status
- [ ] Copy your Railway URL: `https://_____.railway.app`

### Verify Backend
- [ ] Open: `https://[railway-url]/health`
- [ ] See JSON response with "healthy" status ✓

---

## 🎨 PHASE 4: DEPLOY FRONTEND (15 minutes)

### Vercel Setup
- [ ] Go to https://vercel.com
- [ ] Import project
- [ ] Select LoveForeva repo

### Configure
- [ ] Root Directory: `loveforeva-frontend`
- [ ] Framework: Vite (should auto-detect)

### Environment Variables
- [ ] Add: `VITE_SUPABASE_URL` = `https://qmmahvbwdwhmsesjfabe.supabase.co`
- [ ] Add: `VITE_SUPABASE_PUBLISHABLE_KEY` = `sb_publishable_tYO69fQuwyKaaMVPhp-bVA_khrDDMwG`
- [ ] Add: `VITE_API_BASE_URL` = `https://[railway-url]/api/v1`
- [ ] Deploy

### Monitor
- [ ] Wait for build to complete
- [ ] See "READY" status ✓
- [ ] Copy your Vercel URL: `https://_____.vercel.app`

---

## ✅ PHASE 5: VERIFICATION (5 minutes)

### Backend Health
- [ ] Open: `https://[railway-url]/health`
- [ ] Response shows: `{"status": "healthy", ...}` ✓

### Frontend Load
- [ ] Open: `https://[vercel-url]`
- [ ] Home page loads ✓
- [ ] No errors in DevTools console ✓

### API Communication
- [ ] Open DevTools (F12) → Console
- [ ] Run: `fetch('https://[railway-url]/health').then(r => r.json()).then(console.log)`
- [ ] See response without errors ✓

### Database
- [ ] Supabase dashboard shows tables ✓
- [ ] Can see data in tables (if any) ✓

---

## 🎉 SUCCESS CHECKLIST

### Everything Working?
- [ ] Backend deployment successful
- [ ] Frontend deployment successful
- [ ] Database tables created
- [ ] API communication verified
- [ ] No CORS errors
- [ ] All endpoints responding

### Production Ready?
- [ ] Update CORS_ORIGINS if needed
- [ ] Review security settings
- [ ] Enable monitoring
- [ ] Set up backups
- [ ] Configure auto-scaling (optional)

---

## 📞 TROUBLESHOOTING QUICK FIXES

| Problem | Solution |
|---------|----------|
| CORS Error | Add Vercel URL to backend CORS_ORIGINS |
| Build fails | Check `npm run build` works locally |
| Database error | Verify DATABASE_URL in Railway |
| Frontend blank | Check VITE_API_BASE_URL in Vercel |
| Can't connect | Verify all env vars are correct |

---

## 🆘 IF STUCK

1. Check corresponding section in STEP_BY_STEP_GUIDE.md
2. Look at troubleshooting in COMPLETE_SETUP_GUIDE.md
3. Read the platform docs (Railway/Vercel/Supabase)
4. Check logs in deployment platform

---

## 📊 RESOURCES

- **This checklist:** DEPLOYMENT_QUICK_CHECKLIST.md
- **Detailed steps:** STEP_BY_STEP_GUIDE.md
- **Quick reference:** QUICK_REFERENCE.md
- **Everything:** INDEX.md

---

## 🕐 TIME TRACKING

| Phase | Expected | Actual | Status |
|-------|----------|--------|--------|
| Phase 1 | 30 min | _____ | ☐ |
| Phase 2 | 15 min | _____ | ☐ |
| Phase 3 | 15 min | _____ | ☐ |
| Phase 4 | 15 min | _____ | ☐ |
| Phase 5 | 5 min | _____ | ☐ |
| **Total** | **80 min** | _____ | ☐ |

---

## 🎯 DEPLOYMENT COMPLETE WHEN

✅ Backend health check works
✅ Frontend loads in browser
✅ API communication verified
✅ Database tables exist
✅ No errors in console
✅ All phases complete

---

## 📝 NOTES

```
Backend URL: https://
Frontend URL: https://
Database: Supabase project qmmahvbwdwhmsesjfabe
Status: DEPLOYED ✓
Completed: _________
```

---

## ✨ YOU DID IT! 🎉

Congratulations! Your LoveForeva app is now live with Supabase!

**Next Steps:**
1. Monitor in production
2. Set up custom domain (optional)
3. Add more features
4. Monitor analytics
5. Scale as needed

---

**Print this checklist and keep it nearby while deploying!**
