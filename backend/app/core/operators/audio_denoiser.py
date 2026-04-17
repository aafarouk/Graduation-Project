"""High-level DWT audio denoising orchestrator.

Coordinates the full audio denoising pipeline:
bytes → signal → DWT → threshold → reconstruct → bytes + metrics.
"""
import numpy as np
from typing import Dict, Any

from app.core.math_engine.dwt_processor import (
    decompose_signal,
    hard_threshold,
    reconstruct_signal,
    estimate_threshold,
)
from app.core.signal_processing.audio_handler import bytes_to_signal, signal_to_bytes


def denoise_audio(
    audio_bytes: bytes,
    wavelet: str = "db4",
    threshold: float | None = None,
    level: int = 3,
) -> Dict[str, Any]:
    """
    Full DWT-based audio denoising pipeline.
    
    Algorithm:
    1. Decompose signal into wavelet coefficients
    2. Apply hard thresholding to detail coefficients (keep approximation)
    3. Reconstruct denoised signal
    
    Args:
        audio_bytes: Raw WAV file bytes.
        wavelet: Wavelet family name (e.g., 'db4', 'sym4', 'haar').
        threshold: Hard threshold value. If None, auto-estimated.
        level: Decomposition level (1-5).
    
    Returns:
        Dict with denoised audio bytes and metadata.
    """
    # Decode audio
    signal, sample_rate = bytes_to_signal(audio_bytes)
    original_length = len(signal)
    
    # Decompose
    coeffs = decompose_signal(signal, wavelet, level)
    
    # Auto-estimate threshold if not provided
    if threshold is None or threshold <= 0:
        threshold = estimate_threshold(coeffs)
    
    # Apply hard thresholding to detail coefficients only (keep cA untouched)
    thresholded_coeffs = [coeffs[0]]  # Keep approximation coefficients
    total_zeroed = 0
    total_detail_coeffs = 0
    
    for i in range(1, len(coeffs)):
        thresholded, sparsity = hard_threshold(coeffs[i], threshold)
        thresholded_coeffs.append(thresholded)
        total_detail_coeffs += len(coeffs[i])
        total_zeroed += int(len(coeffs[i]) * (1 - sparsity))
    
    # Reconstruct
    denoised_signal = reconstruct_signal(thresholded_coeffs, wavelet)
    
    # Trim to original length (wavelet reconstruction may add samples)
    denoised_signal = denoised_signal[:original_length]
    
    # Encode back to WAV bytes
    denoised_bytes = signal_to_bytes(denoised_signal, sample_rate)
    
    # Compute metrics
    coefficients_zeroed_percent = (
        (total_zeroed / total_detail_coeffs * 100) if total_detail_coeffs > 0 else 0
    )
    
    # SNR improvement estimate (comparing energy of removed components)
    noise_estimate = signal - denoised_signal
    signal_power = np.mean(signal ** 2)
    noise_power = np.mean(noise_estimate ** 2)
    snr_improvement = float(10 * np.log10(signal_power / noise_power)) if noise_power > 0 else float("inf")
    
    duration = len(signal) / sample_rate
    
    return {
        "denoised_bytes": denoised_bytes,
        "sample_rate": sample_rate,
        "duration_seconds": round(duration, 2),
        "wavelet_used": wavelet,
        "decomposition_level": level,
        "threshold_applied": round(threshold, 6),
        "snr_improvement_db": round(snr_improvement, 2),
        "coefficients_zeroed_percent": round(coefficients_zeroed_percent, 2),
        "original_samples": original_length,
    }
