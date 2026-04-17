"""Business logic for audio denoising."""
import time
import base64
from typing import Dict, Any

from app.core.operators.audio_denoiser import denoise_audio
from app.core.signal_processing.audio_handler import get_audio_info
from app.core.math_engine.validation import (
    validate_wavelet_name,
    validate_decomposition_level,
)
from app.exceptions import AudioProcessingError


def process_denoising(
    audio_bytes: bytes, wavelet: str, threshold: float, level: int
) -> Dict[str, Any]:
    """
    Full denoising workflow: validate → denoise → encode.
    
    Args:
        audio_bytes: Raw WAV file bytes.
        wavelet: Wavelet family name.
        threshold: Hard threshold value (0 for auto).
        level: Decomposition level.
    
    Returns:
        Dict with base64-encoded denoised audio and all metrics.
    """
    start_time = time.perf_counter()
    
    # Validate wavelet
    if not validate_wavelet_name(wavelet):
        raise AudioProcessingError(f"Unsupported wavelet: '{wavelet}'")
    
    # Validate level
    if not validate_decomposition_level(level):
        raise AudioProcessingError(f"Invalid decomposition level: {level}. Must be 1-10.")
    
    # Get audio info
    try:
        info = get_audio_info(audio_bytes)
    except Exception as e:
        raise AudioProcessingError(f"Cannot read audio: {str(e)}")
    
    # Denoise
    try:
        result = denoise_audio(
            audio_bytes,
            wavelet=wavelet,
            threshold=threshold if threshold > 0 else None,
            level=level,
        )
    except Exception as e:
        raise AudioProcessingError(f"Denoising failed: {str(e)}")
    
    processing_time = (time.perf_counter() - start_time) * 1000  # ms
    
    # Encode denoised audio to base64
    denoised_b64 = base64.b64encode(result["denoised_bytes"]).decode("utf-8")
    
    return {
        "denoised_audio": denoised_b64,
        "sample_rate": result["sample_rate"],
        "duration_seconds": result["duration_seconds"],
        "wavelet_used": result["wavelet_used"],
        "decomposition_level": result["decomposition_level"],
        "threshold_applied": result["threshold_applied"],
        "snr_improvement_db": result["snr_improvement_db"],
        "processing_time_ms": round(processing_time, 1),
        "coefficients_zeroed_percent": result["coefficients_zeroed_percent"],
    }
