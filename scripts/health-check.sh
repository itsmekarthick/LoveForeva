#!/bin/bash

# LoveForeva Health Check Script
# Verifies all services are running and healthy

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "🏥 LoveForeva Health Check"
echo "=========================="

# Check Backend API
echo -e "${YELLOW}Checking Backend API...${NC}"
BACKEND_HEALTH=$(curl -s http://localhost:8000/health)
if echo "$BACKEND_HEALTH" | grep -q "healthy"; then
    echo -e "${GREEN}✓ Backend API is healthy${NC}"
else
    echo -e "${RED}✗ Backend API is not responding${NC}"
    echo "Response: $BACKEND_HEALTH"
fi

# Check PostgreSQL
echo -e "${YELLOW}Checking PostgreSQL...${NC}"
if docker exec loveforeva-db pg_isready -U postgres > /dev/null 2>&1; then
    echo -e "${GREEN}✓ PostgreSQL is running${NC}"
else
    echo -e "${RED}✗ PostgreSQL is not responding${NC}"
fi

# Check Redis
echo -e "${YELLOW}Checking Redis...${NC}"
if docker exec loveforeva-redis redis-cli ping > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Redis is running${NC}"
else
    echo -e "${RED}✗ Redis is not responding${NC}"
fi

# Check Docker containers
echo -e "${YELLOW}Checking Docker containers...${NC}"
if docker ps | grep -q "loveforeva-backend"; then
    echo -e "${GREEN}✓ Backend container is running${NC}"
else
    echo -e "${RED}✗ Backend container is not running${NC}"
fi

echo ""
echo -e "${GREEN}Health check complete!${NC}"
