"""Audio denoising API endpoints."""
from fastapi import APIRouter, UploadFile, File, Form
from app.services.denoising_service import process_denoising
from app.utils.file_validator import validate_audio_upload

router = APIRouter()


@router.post("/denoise")
async def denoise_audio(
    audio: UploadFile = File(..., description="Audio file (WAV)"),
    wavelet: str = Form("db4", description="Wavelet family"),
    threshold: float = Form(0.0, ge=0.0, description="Threshold (0 for auto)"),
    level: int = Form(3, ge=1, le=10, description="Decomposition level"),
):
    """
    Denoise an audio signal using the Discrete Wavelet Transform.
    
    The signal is decomposed into wavelet coefficients, detail coefficients
    are hard-thresholded (H_λ), and the signal is reconstructed.
    """
    audio_bytes = await validate_audio_upload(audio)
    result = process_denoising(audio_bytes, wavelet, threshold, level)
    return result
