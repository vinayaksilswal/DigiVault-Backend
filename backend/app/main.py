from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
import logging

from app.config import settings
from app.routers import auth, products, orders, downloads, webhooks

# Configure structured logging format
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("app.main")

# Initialize FastAPI App
app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Enterprise-grade API backend for digital product deliveries and customer vaults.",
    version="1.0.0"
)

# CORS Configuration
# Standard CORS middleware configuration using options from .env
# Set allow_credentials=False when wildcard is present to avoid Starlette startup validation error
cors_origins = settings.cors_origins_list
allow_credentials = "*" not in cors_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=allow_credentials,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
# Standard API routing mounted under /api/v1
app.include_router(auth.router, prefix="/api/v1")
app.include_router(products.router, prefix="/api/v1")
app.include_router(orders.router, prefix="/api/v1")
app.include_router(downloads.router, prefix="/api/v1")
app.include_router(webhooks.router, prefix="/api/v1")

# Support the frontend's direct webhook testing path without requiring prefix overrides
app.include_router(webhooks.router, prefix="/api")

# Global HTTP health check
@app.get("/health", tags=["system"])
async def health_check():
    return {
        "status": "healthy",
        "project": settings.PROJECT_NAME,
        "environment": settings.ENV
    }

# Exception Handler for Validation Errors to return unified structure
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    logger.warning(f"Validation error occurred: {exc.errors()}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": exc.errors(),
            "message": "Input validation failed. Please check your request fields."
        }
    )
