"""Main API router aggregator for v1."""
from fastapi import APIRouter
from app.api.v1.endpoints import compression, denoising, health

router = APIRouter(prefix="/api/v1")

router.include_router(health.router, tags=["health"])
router.include_router(compression.router, tags=["compression"])
router.include_router(denoising.router, tags=["denoising"])
