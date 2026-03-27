"""
LoveForeva FastAPI Application
Main entry point for the backend API
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.openapi.utils import get_openapi
import logging
from contextlib import asynccontextmanager

from app.config import settings
from app.core.database import init_db, close_db, engine, Base
from app.core.redis import init_redis, close_redis
from app.api.v1 import auth, users, couples, timeline, dates, gifts, reminders, proposals, dashboard

logger = logging.getLogger(__name__)

# Configure logging
logging.basicConfig(
    level=logging.INFO if not settings.DEBUG else logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown events"""
    # Startup
    logger.info(f"Starting LoveForeva API v{settings.APP_VERSION}")
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database tables created/verified")
        await init_db()
        await init_redis()
    except Exception as e:
        logger.error(f"Startup error: {e}")
        raise

    yield

    # Shutdown
    logger.info("Shutting down LoveForeva API")
    await close_db()
    await close_redis()


# Create FastAPI app
app = FastAPI(
    title="LoveForeva API",
    description="AI-Powered Relationship Super App Backend",
    version=settings.APP_VERSION,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Custom OpenAPI schema for Swagger
def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema

    openapi_schema = get_openapi(
        title="LoveForeva API",
        version=settings.APP_VERSION,
        description="AI-Powered Relationship Super App - All Four Pillars",
        routes=app.routes,
    )

    openapi_schema["info"]["x-logo"] = {
        "url": "https://loveforeva.app/logo.png"
    }

    app.openapi_schema = openapi_schema
    return app.openapi_schema


app.openapi = custom_openapi


# Health check endpoint
@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT
    }


# Root endpoint
@app.get("/", tags=["Root"])
async def root():
    """Root endpoint"""
    return {
        "message": f"{settings.APP_NAME} API",
        "version": settings.APP_VERSION,
        "docs": "/api/docs",
        "status": "running"
    }


# Include routers (API endpoints)
app.include_router(
    auth.router,
    prefix="/api/v1/auth",
    tags=["Authentication"]
)
app.include_router(
    users.router,
    prefix="/api/v1/users",
    tags=["Users"]
)
app.include_router(
    couples.router,
    prefix="/api/v1/couples",
    tags=["Couples"]
)
app.include_router(
    timeline.router,
    prefix="/api/v1/timeline",
    tags=["Timeline"]
)
app.include_router(
    dates.router,
    prefix="/api/v1/dates",
    tags=["Dates"]
)
app.include_router(
    gifts.router,
    prefix="/api/v1/gifts",
    tags=["Gifts"]
)
app.include_router(
    reminders.router,
    prefix="/api/v1/reminders",
    tags=["Reminders"]
)
app.include_router(
    proposals.router,
    prefix="/api/v1/proposals",
    tags=["Proposals"]
)
app.include_router(
    dashboard.router,
    prefix="/api/v1/dashboard",
    tags=["Dashboard"]
)


# Error handler for general exceptions
@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle general exceptions"""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level="info" if not settings.DEBUG else "debug",
    )
