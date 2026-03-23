# ☑️ Deployment Checklist - Supabase + Vercel + Railway

## Pre-Deployment ✓

- [ ] All credentials in `.env` (do NOT commit)
- [ ] Dependencies installed: `npm install` & `pip install -r requirements.txt`
- [ ] Local testing completed successfully
- [ ] Git repository up to date
- [ ] No pending changes in git

---

## Backend Deployment (Railway)

### Setup
- [ ] Railway account created (https://railway.app)
- [ ] GitHub connected to Railway
- [ ] New Railway project created

### Configuration
- [ ] Set environment variable: `DATABASE_URL`
- [ ] Set environment variable: `SUPABASE_URL`
- [ ] Set environment variable: `SUPABASE_PUBLISHABLE_KEY`
- [ ] Set environment variable: `SECRET_KEY` (secure random value)
- [ ] Set environment variable: `ENVIRONMENT=production`

### Deployment
- [ ] GitHub integration connected
- [ ] Deploy branch selected
- [ ] Auto-deploy on push enabled
- [ ] Initial deployment successful
- [ ] Health check endpoint responding: `/health`
- [ ] API docs accessible: `/api/docs`
- [ ] Backend URL noted: `https://xxx.railway.app`

---

## Database (Supabase)

### Setup
- [ ] Supabase project active
- [ ] Database tables created (auto-created by backend on first run)
- [ ] Connection verified in Supabase dashboard

### Security
- [ ] Row-Level Security (RLS) enabled
- [ ] Database policies configured
- [ ] Backup schedule configured
- [ ] Audit logs enabled

---

## Frontend Deployment (Vercel)

### Setup
- [ ] Vercel account created (https://vercel.com)
- [ ] GitHub connected to Vercel
- [ ] New project created (select `loveforeva-frontend` directory)

### Configuration
- [ ] Set environment variable: `VITE_SUPABASE_URL`
- [ ] Set environment variable: `VITE_SUPABASE_PUBLISHABLE_KEY`
- [ ] Set environment variable: `VITE_API_BASE_URL=https://xxx.railway.app/api/v1`
- [ ] Set environment variable: `VITE_ENVIRONMENT=production`

### Deployment
- [ ] GitHub integration connected
- [ ] Deploy branch selected
- [ ] Build command: `npm run build`
- [ ] Framework preset: Vite
- [ ] Initial deployment successful
- [ ] Frontend URL noted: `https://xxx.vercel.app`
- [ ] All pages loading correctly
- [ ] API communication working

---

## Post-Deployment Verification

### Backend
- [ ] Health check: GET `/health` ✓
- [ ] API docs: GET `/api/docs` ✓
- [ ] Authentication working: POST `/api/v1/auth/login` ✓
- [ ] Database queries working ✓
- [ ] Logs visible in Railway dashboard ✓

### Frontend
- [ ] Home page loads ✓
- [ ] Authentication flow working ✓
- [ ] Can connect to backend ✓
- [ ] Supabase client initialized ✓
- [ ] Real-time features working ✓

### Supabase
- [ ] Database connection verified ✓
- [ ] Tables created ✓
- [ ] Backups scheduled ✓
- [ ] Monitoring enabled ✓

---

## Production Configuration

### CORS Settings
- [ ] Update `CORS_ORIGINS` in backend:
  ```
  ["https://yourdomain.vercel.app", "https://yourdomain.com"]
  ```

### Domain & SSL
- [ ] Custom domain configured on Vercel
- [ ] SSL certificate auto-provisioned
- [ ] DNS records updated

### Monitoring
- [ ] Sentry configured (optional)
- [ ] Analytics enabled (optional)
- [ ] Error tracking active
- [ ] Performance monitoring enabled

---

## Security Hardening

- [ ] Secrets rotated (if needed)
- [ ] Rate limiting configured
- [ ] HTTPS enforced
- [ ] CORS properly restricted
- [ ] SQL injection prevention verified
- [ ] XSS protection enabled
- [ ] CSRF protection enabled
- [ ] Regular backups configured

---

## Performance Optimization

- [ ] Database indexes created
- [ ] Frontend bundle size optimized
- [ ] Images optimized
- [ ] Caching strategies implemented
- [ ] CDN enabled (Vercel provides)

---

## Rollback Plan

- [ ] Previous version tagged in git
- [ ] Backup URL noted
- [ ] Rollback procedure documented
- [ ] Team notified of deployment

---

## Sign-Off

- [ ] Product Manager approved
- [ ] QA testing complete
- [ ] All endpoints tested
- [ ] Team aware of deployment
- [ ] Monitoring active
- [ ] Ready for production

---

## Deployment Time: ________
## Deployed By: ________
## Status: ☐ Successful ☐ Rolled Back

**Notes:**
```
[Add deployment notes here]
```
