"""Pydantic schemas for compression endpoints."""
from pydantic import BaseModel, Field
from typing import Optional


class CompressionResponse(BaseModel):
    """Response schema for image compression."""
    compressed_image: str = Field(..., description="Base64 encoded PNG")
    original_dimensions: list[int] = Field(..., description="[height, width]")
    original_rank: int
    target_rank: int
    compression_ratio: float
    psnr_db: float
    processing_time_ms: float
    svd_metadata: dict = Field(default_factory=dict)
