"""FastAPI application entry point."""
from fastapi import FastAPI
from app.middleware import setup_middleware
from app.api.v1.router import router as v1_router
from app.utils.logger import logger


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    app = FastAPI(
        title="Applied Functional Analysis API",
        description=(
            "SVD-based image compression and DWT-based audio denoising "
            "demonstrating Hilbert Space theory and Operator Theory."
        ),
        version="1.0.0",
        docs_url="/docs",
        redoc_url="/redoc",
    )
    
    # Setup middleware
    setup_middleware(app)
    
    # Include API routes
    app.include_router(v1_router)
    
    @app.on_event("startup")
    async def startup_event():
        logger.info("Applied Functional Analysis API starting up...")
    
    @app.on_event("shutdown")
    async def shutdown_event():
        logger.info("Applied Functional Analysis API shutting down...")
    
    return app


app = create_app()
