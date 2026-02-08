# LoveForeva Quick Start Guide

Get LoveForeva up and running in minutes!

## Prerequisites

- **Docker** (v20+) - [Install](https://docs.docker.com/get-docker/)
- **Node.js** (v14+) - [Install](https://nodejs.org/)
- **Python** (v3.9+) - [Install](https://www.python.org/downloads/)
- **Git** - [Install](https://git-scm.com/)

## 5-Minute Setup

### 1. Clone and Enter Directory
```bash
cd LoveForeva
```

### 2. Set Up Environment Files
```bash
# Copy example files
cp loveforeva-backend/.env.example loveforeva-backend/.env
cp loveforeva-mobile/.env.example loveforeva-mobile/.env
cp loveforeva-frontend/.env.example loveforeva-frontend/.env

# Quick setup with defaults (for development)
# The defaults should work for local development
```

### 3. Validate Setup
```bash
chmod +x scripts/validate-deployment.sh
./scripts/validate-deployment.sh
```

Expected output: ✓ All validations passed!

### 4. Start Backend Services
```bash
cd loveforeva-backend
docker-compose up -d
```

Wait for services to be ready (30-60 seconds).

### 5. Run Migrations
```bash
# Still in loveforeva-backend directory
./docker-compose exec app python -m alembic upgrade head
```

### 6. Seed Database (Optional)
```bash
cd ..
chmod +x scripts/seed-database.sh
./scripts/seed-database.sh
```

### 7. Start Frontend (Development)
```bash
cd loveforeva-frontend
npm install
npm run dev
```

Access at: **http://localhost:5173**

### 8. Verify Everything Works
```bash
# In another terminal
chmod +x scripts/health-check.sh
./scripts/health-check.sh
```

## What's Running?

| Service | URL | Status |
|---------|-----|--------|
| Backend API | http://localhost:8000 | ✅ |
| API Docs | http://localhost:8000/api/docs | ✅ |
| Frontend | http://localhost:5173 | ✅ |
| PostgreSQL | localhost:5432 | ✅ |
| Redis | localhost:6379 | ✅ |

## Test the API

### Create User Account
```bash
curl -X POST http://localhost:8000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123!",
    "password_confirm": "Password123!",
    "first_name": "John",
    "last_name": "Doe"
  }'
```

### Sign In
```bash
curl -X POST http://localhost:8000/api/v1/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123!"
  }'
```

Save the `access_token` from the response.

### Create Couple
```bash
curl -X POST http://localhost:8000/api/v1/couples \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "user2_email": "partner@example.com",
    "first_date": "2023-01-15"
  }'
```

## Mobile Development

### Start Expo Dev Server
```bash
cd loveforeva-mobile
npm install
npm start
```

Scan QR code with:
- **Expo Go app** (iOS/Android) for quickest setup
- **iPhone**: Press `i` for iOS simulator
- **Android**: Press `a` for Android emulator

## Frontend Development

### Start with Hot Reload
```bash
cd loveforeva-frontend
npm install
npm run dev
```

Auto-opens at http://localhost:5173

Changes save instantly with Vite's HMR.

## Database Access

### Connect to PostgreSQL
```bash
docker-compose -f loveforeva-backend/docker-compose.yml exec db psql -U postgres -d loveforeva
```

List tables:
```sql
\dt
```

View milestones:
```sql
SELECT * FROM milestones;
```

### Connect to Redis
```bash
docker-compose -f loveforeva-backend/docker-compose.yml exec redis redis-cli
```

View all keys:
```
KEYS *
```

## Logs & Debugging

### Backend Logs
```bash
cd loveforeva-backend
docker-compose logs -f app
```

### Database Logs
```bash
docker-compose logs -f db
```

### Redis Logs
```bash
docker-compose logs -f redis
```

### Frontend Logs
Watch browser console at http://localhost:5173

Press F12 for DevTools.

## Stop Everything

### Stop Services
```bash
cd loveforeva-backend
docker-compose down
```

### Stop Frontend
Press `Ctrl+C` in the terminal

### Stop Mobile Dev Server
Press `Ctrl+C` in the terminal

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 8000
lsof -i :8000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Or use different port in docker-compose.yml
```

### Docker Daemon Not Running
```bash
# Start Docker
docker daemon
# Or on Mac: open /Applications/Docker.app
```

### Node Modules Error
```bash
# Clear and reinstall
rm -rf node_modules
npm install
```

### Database Connection Error
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Rebuild containers
docker-compose -f loveforeva-backend/docker-compose.yml up -d --build
```

## Next Steps

### Try Key Features

1. **Create a Timeline Memory**
   - Go to Timeline page
   - Click "Add Memory"
   - Add a photo and title

2. **Generate Date Ideas**
   - Go to Dates page
   - Click "✨ Generate Ideas"
   - See AI-powered suggestions

3. **Get Gift Recommendations**
   - Go to Gifts page
   - Click "✨ AI Recommendations"
   - Browse suggested gifts

4. **Plan a Proposal**
   - Go to Proposal page
   - Fill in details
   - Follow the checklist

### Production Deployment

When ready for production, see:
- **LAUNCH_CHECKLIST.md** - Full deployment guide
- **DEPLOYMENT_SCRIPTS.md** - Automation scripts
- **.github/workflows/ci-cd.yml** - CI/CD pipeline

## Common Commands Quick Reference

```bash
# Backend
docker-compose -f loveforeva-backend/docker-compose.yml up -d
docker-compose -f loveforeva-backend/docker-compose.yml down
docker-compose -f loveforeva-backend/docker-compose.yml logs -f

# Migrations
docker-compose -f loveforeva-backend/docker-compose.yml exec app python -m alembic upgrade head

# Frontend
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview build

# Mobile
npm start            # Start Expo dev server
eas build --platform ios --auto-submit
eas build --platform android --auto-submit

# Database
docker-compose -f loveforeva-backend/docker-compose.yml exec db psql -U postgres -d loveforeva

# Redis
docker-compose -f loveforeva-backend/docker-compose.yml exec redis redis-cli
```

## Need Help?

1. **Check logs** - See what's breaking
2. **Run validation** - `./scripts/validate-deployment.sh`
3. **Read guides** - `LAUNCH_CHECKLIST.md`, `DEPLOYMENT_SCRIPTS.md`
4. **Check API docs** - http://localhost:8000/api/docs

---

**You're ready to go!** 🚀

Explore the codebase, make changes, and deploy when ready for production.
