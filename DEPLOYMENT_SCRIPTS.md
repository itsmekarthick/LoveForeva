# LoveForeva Deployment Scripts Reference

Quick reference for all deployment and management scripts.

## Available Scripts

### 1. **Main Deployment Script** - `deploy.sh`
Complete automated deployment with options for backend, frontend, mobile or full deployment.

**Usage:**
```bash
chmod +x deploy.sh
./deploy.sh
```

**Options:**
- Full deployment (backend + frontend + mobile)
- Backend only
- Frontend only
- Mobile only

**What it does:**
- Checks prerequisites (Docker, Node, Python, Git)
- Sets up environment variables
- Builds backend Docker image
- Starts all services with Docker Compose
- Runs database migrations
- Runs health checks
- Builds frontend (optional)
- Submits mobile builds to EAS (optional)

---

### 2. **Health Check Script** - `scripts/health-check.sh`
Verifies all services are running and healthy.

**Usage:**
```bash
chmod +x scripts/health-check.sh
./scripts/health-check.sh
```

**Checks:**
- Backend API health endpoint
- PostgreSQL connectivity
- Redis connectivity
- Docker container status

---

### 3. **Pre-Deployment Validation** - `scripts/validate-deployment.sh`
Validates environment before deployment.

**Usage:**
```bash
chmod +x scripts/validate-deployment.sh
./scripts/validate-deployment.sh
```

**Validates:**
- Environment files exist (.env)
- Required environment variables are set
- Node.js version (14+)
- Docker installation
- Python 3 installation
- Git repository status

---

### 4. **Database Seeding** - `scripts/seed-database.sh`
Initializes database with seed data and templates.

**Usage:**
```bash
chmod +x scripts/seed-database.sh
./scripts/seed-database.sh
```

**Seeds:**
- Database migrations
- Reminder templates (Anniversary, Birthday, Valentine's, etc.)
- Default settings and templates

---

## Deployment Workflow

### Step 1: Prepare Environment
```bash
# Copy environment examples
cp loveforeva-backend/.env.example loveforeva-backend/.env
cp loveforeva-mobile/.env.example loveforeva-mobile/.env
cp loveforeva-frontend/.env.example loveforeva-frontend/.env

# Edit and fill in actual values
nano loveforeva-backend/.env
nano loveforeva-mobile/.env
nano loveforeva-frontend/.env
```

### Step 2: Validate Configuration
```bash
./scripts/validate-deployment.sh
```

If all checks pass, continue to step 3.

### Step 3: Deploy Services
```bash
./deploy.sh
```

Select deployment type when prompted.

### Step 4: Verify Health
```bash
./scripts/health-check.sh
```

All services should show as healthy.

### Step 5: Seed Database
```bash
./scripts/seed-database.sh
```

Database is now initialized with templates and default data.

---

## CI/CD Automation

GitHub Actions workflow is configured in `.github/workflows/ci-cd.yml`

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests

**Pipeline stages:**
1. Backend testing (unit tests, coverage)
2. Mobile linting and type checking
3. Frontend linting, type checking, build
4. Security vulnerability scanning
5. Docker image build and push (main branch only)
6. Deploy to production (main branch only)

**Secrets needed:**
- `DEPLOY_KEY` - SSH private key for server
- `DEPLOY_HOST` - Server hostname/IP
- `DEPLOY_USER` - SSH user

---

## Manual Commands

If you prefer to run commands manually instead of using scripts:

### Backend

**Start services:**
```bash
cd loveforeva-backend
docker-compose up -d
```

**Run migrations:**
```bash
docker-compose exec app python -m alembic upgrade head
```

**Start Celery worker:**
```bash
docker-compose exec app celery -A app.tasks.celery_app worker --loglevel=info
```

**Start Celery beat:**
```bash
docker-compose exec app celery -A app.tasks.celery_app beat --loglevel=info
```

**View logs:**
```bash
docker-compose logs -f app
docker-compose logs -f db
docker-compose logs -f redis
```

### Mobile

**Build iOS:**
```bash
cd loveforeva-mobile
eas build --platform ios
```

**Build Android:**
```bash
eas build --platform android
```

### Frontend

**Development:**
```bash
cd loveforeva-frontend
npm install
npm run dev
```

**Production build:**
```bash
npm run build
npm run preview
```

---

## Troubleshooting

### Container won't start
```bash
# Check logs
docker-compose logs -f app

# Rebuild image
docker-compose up -d --build
```

### Database migration failed
```bash
# Check migration status
docker-compose exec app python -m alembic current

# Rollback last migration
docker-compose exec app python -m alembic downgrade -1

# Retry migration
docker-compose exec app python -m alembic upgrade head
```

### Celery tasks not running
```bash
# Check Celery worker
docker-compose ps

# Restart worker
docker-compose restart celery-worker

# Check task status
docker-compose exec redis redis-cli KEYS "*"
```

### Port conflicts
```bash
# Find process using port 8000
lsof -i :8000

# Kill process
kill -9 <PID>

# Or change port in docker-compose.yml
```

---

## Monitoring

### API Performance
```bash
curl -w "@curl-format.txt" -o /dev/null -s http://localhost:8000/health
```

### Database Connections
```bash
docker-compose exec db psql -U postgres -c "SELECT count(*) FROM pg_stat_activity;"
```

### Redis Memory
```bash
docker-compose exec redis redis-cli INFO memory
```

### Celery Tasks
```bash
docker-compose exec redis redis-cli -n 0 KEYS "*"
```

---

## Security Checklist

Before production deployment:

- [ ] Change all default passwords
- [ ] Set strong SECRET_KEY in .env
- [ ] Enable HTTPS/TLS
- [ ] Configure firewall rules
- [ ] Set up backups
- [ ] Enable database encryption
- [ ] Configure rate limiting
- [ ] Set up monitoring and alerts
- [ ] Review CORS settings
- [ ] Enable audit logging

---

## Support & Documentation

- **Technical Spec:** `lovehub_python_backend_technical_spec.md`
- **Implementation Guide:** `IMPLEMENTATION_GUIDE.md`
- **Launch Checklist:** `LAUNCH_CHECKLIST.md`
- **README:** `README.md`

For detailed deployment information, see `LAUNCH_CHECKLIST.md`
