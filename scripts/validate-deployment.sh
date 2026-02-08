#!/bin/bash

# LoveForeva Pre-Deployment Validation Script
# Checks all systems before deployment

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

FAILED=0

echo "📋 LoveForeva Pre-Deployment Validation"
echo "========================================"

# Check environment files
echo -e "${YELLOW}Checking environment files...${NC}"
for file in loveforeva-backend/.env loveforeva-mobile/.env loveforeva-frontend/.env; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓ $file exists${NC}"
    else
        echo -e "${RED}✗ $file missing${NC}"
        FAILED=$((FAILED + 1))
    fi
done

# Check required keys in .env files
echo -e "${YELLOW}Validating environment variables...${NC}"
BACKEND_ENV="loveforeva-backend/.env"
if [ -f "$BACKEND_ENV" ]; then
    for key in DATABASE_URL SECRET_KEY ANTHROPIC_API_KEY REDIS_URL; do
        if grep -q "^$key=" "$BACKEND_ENV"; then
            echo -e "${GREEN}✓ $key is set${NC}"
        else
            echo -e "${RED}✗ $key is missing${NC}"
            FAILED=$((FAILED + 1))
        fi
    done
fi

# Check Node.js version
echo -e "${YELLOW}Checking Node.js version...${NC}"
NODE_VERSION=$(node -v)
if [[ "$NODE_VERSION" > "v14.0.0" ]]; then
    echo -e "${GREEN}✓ Node.js $NODE_VERSION is compatible${NC}"
else
    echo -e "${RED}✗ Node.js version $NODE_VERSION is too old (need v14+)${NC}"
    FAILED=$((FAILED + 1))
fi

# Check Docker
echo -e "${YELLOW}Checking Docker...${NC}"
if docker --version > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Docker is installed${NC}"
else
    echo -e "${RED}✗ Docker is not installed${NC}"
    FAILED=$((FAILED + 1))
fi

# Check Python
echo -e "${YELLOW}Checking Python...${NC}"
PYTHON_VERSION=$(python --version 2>&1)
if [[ "$PYTHON_VERSION" == *"3."* ]]; then
    echo -e "${GREEN}✓ $PYTHON_VERSION is compatible${NC}"
else
    echo -e "${RED}✗ Python 3 is not installed${NC}"
    FAILED=$((FAILED + 1))
fi

# Check Git
echo -e "${YELLOW}Checking Git repository...${NC}"
if git status > /dev/null 2>&1; then
    BRANCH=$(git branch --show-current)
    echo -e "${GREEN}✓ Git repository found (branch: $BRANCH)${NC}"
else
    echo -e "${RED}✗ Not a Git repository${NC}"
    FAILED=$((FAILED + 1))
fi

# Summary
echo ""
echo "========================================"
if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All validations passed! Ready for deployment.${NC}"
    exit 0
else
    echo -e "${RED}✗ $FAILED validation(s) failed. Please fix the issues before deploying.${NC}"
    exit 1
fi
