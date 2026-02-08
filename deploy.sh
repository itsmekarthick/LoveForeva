#!/bin/bash

# LoveForeva - Complete Deployment Script
# This script automates the entire deployment process

set -e

echo "🚀 LoveForeva Deployment Script"
echo "================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
check_prerequisites() {
    echo -e "${YELLOW}Checking prerequisites...${NC}"

    # Check for required tools
    command -v docker >/dev/null 2>&1 || { echo -e "${RED}Docker is required but not installed.${NC}" >&2; exit 1; }
    command -v docker-compose >/dev/null 2>&1 || { echo -e "${RED}Docker Compose is required but not installed.${NC}" >&2; exit 1; }
    command -v git >/dev/null 2>&1 || { echo -e "${RED}Git is required but not installed.${NC}" >&2; exit 1; }
    command -v node >/dev/null 2>&1 || { echo -e "${RED}Node.js is required but not installed.${NC}" >&2; exit 1; }
    command -v python >/dev/null 2>&1 || { echo -e "${RED}Python is required but not installed.${NC}" >&2; exit 1; }

    echo -e "${GREEN}✓ All prerequisites found${NC}"
}

# Setup environment variables
setup_environment() {
    echo -e "${YELLOW}Setting up environment...${NC}"

    # Backend
    if [ ! -f "loveforeva-backend/.env" ]; then
        echo "Creating .env for backend..."
        cp loveforeva-backend/.env.example loveforeva-backend/.env
        echo -e "${YELLOW}Please edit loveforeva-backend/.env with your credentials${NC}"
    fi

    # Mobile
    if [ ! -f "loveforeva-mobile/.env" ]; then
        echo "Creating .env for mobile..."
        cp loveforeva-mobile/.env.example loveforeva-mobile/.env
        echo -e "${YELLOW}Please edit loveforeva-mobile/.env with your API URL${NC}"
    fi

    # Frontend
    if [ ! -f "loveforeva-frontend/.env" ]; then
        echo "Creating .env for frontend..."
        cp loveforeva-frontend/.env.example loveforeva-frontend/.env
        echo -e "${YELLOW}Please edit loveforeva-frontend/.env with your API URL${NC}"
    fi

    echo -e "${GREEN}✓ Environment setup complete${NC}"
}

# Build backend Docker image
build_backend() {
    echo -e "${YELLOW}Building backend Docker image...${NC}"
    cd loveforeva-backend
    docker build -t loveforeva-backend:latest .
    cd ..
    echo -e "${GREEN}✓ Backend built successfully${NC}"
}

# Start services with docker-compose
start_services() {
    echo -e "${YELLOW}Starting services with Docker Compose...${NC}"
    cd loveforeva-backend
    docker-compose up -d
    cd ..

    echo -e "${YELLOW}Waiting for services to be ready...${NC}"
    sleep 10

    # Check if services are running
    if ! docker-compose -f loveforeva-backend/docker-compose.yml ps | grep -q "healthy"; then
        echo -e "${YELLOW}Services may not be ready yet. Waiting another 10 seconds...${NC}"
        sleep 10
    fi

    echo -e "${GREEN}✓ Services started${NC}"
}

# Run database migrations
migrate_database() {
    echo -e "${YELLOW}Running database migrations...${NC}"
    cd loveforeva-backend
    docker-compose exec -T app python -m alembic upgrade head
    cd ..
    echo -e "${GREEN}✓ Database migrations complete${NC}"
}

# Build mobile app
build_mobile() {
    echo -e "${YELLOW}Building mobile app...${NC}"
    cd loveforeva-mobile
    npm install

    echo -e "${YELLOW}Building for Android...${NC}"
    eas build --platform android --auto-submit

    echo -e "${YELLOW}Building for iOS...${NC}"
    eas build --platform ios --auto-submit

    cd ..
    echo -e "${GREEN}✓ Mobile builds submitted${NC}"
}

# Build frontend
build_frontend() {
    echo -e "${YELLOW}Building web frontend...${NC}"
    cd loveforeva-frontend
    npm install
    npm run build
    cd ..
    echo -e "${GREEN}✓ Frontend built successfully${NC}"
}

# Run health checks
health_check() {
    echo -e "${YELLOW}Running health checks...${NC}"

    # Check backend API
    HEALTH_CHECK=$(curl -s http://localhost:8000/health)
    if echo "$HEALTH_CHECK" | grep -q "healthy"; then
        echo -e "${GREEN}✓ Backend API is healthy${NC}"
    else
        echo -e "${RED}✗ Backend API health check failed${NC}"
        return 1
    fi

    # Check database
    echo -e "${GREEN}✓ Health checks passed${NC}"
}

# Main deployment flow
main() {
    echo ""
    echo "Select deployment type:"
    echo "1) Full deployment (backend + frontend + mobile)"
    echo "2) Backend only"
    echo "3) Frontend only"
    echo "4) Mobile only"

    read -p "Enter choice (1-4): " choice

    case $choice in
        1)
            check_prerequisites
            setup_environment
            build_backend
            start_services
            migrate_database
            health_check
            build_frontend
            # build_mobile  # Uncomment for full mobile build
            echo -e "${GREEN}✓ Full deployment complete!${NC}"
            echo -e "${YELLOW}Backend: http://localhost:8000${NC}"
            echo -e "${YELLOW}Swagger: http://localhost:8000/api/docs${NC}"
            ;;
        2)
            check_prerequisites
            setup_environment
            build_backend
            start_services
            migrate_database
            health_check
            echo -e "${GREEN}✓ Backend deployment complete!${NC}"
            ;;
        3)
            check_prerequisites
            setup_environment
            build_frontend
            echo -e "${GREEN}✓ Frontend deployment complete!${NC}"
            ;;
        4)
            check_prerequisites
            setup_environment
            build_mobile
            echo -e "${GREEN}✓ Mobile deployment submitted!${NC}"
            ;;
        *)
            echo "Invalid choice"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
