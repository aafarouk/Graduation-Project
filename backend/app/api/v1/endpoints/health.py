"""Health check endpoint."""
from fastapi import APIRouter
from app.utils.memory_manager import MemoryManager

router = APIRouter()


@router.get("/health")
async def health_check():
    """Health check endpoint with system memory info."""
    return {
        "status": "healthy",
        "version": "1.0.0",
        "memory": MemoryManager.get_memory_info(),
    }
