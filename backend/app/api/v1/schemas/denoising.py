"""Pydantic schemas for denoising endpoints."""
from pydantic import BaseModel, Field


class DenoisingResponse(BaseModel):
    """Response schema for audio denoising."""
    denoised_audio: str = Field(..., description="Base64 encoded WAV")
    sample_rate: int
    duration_seconds: float
    wavelet_used: str
    decomposition_level: int
    threshold_applied: float
    snr_improvement_db: float
    processing_time_ms: float
    coefficients_zeroed_percent: float
