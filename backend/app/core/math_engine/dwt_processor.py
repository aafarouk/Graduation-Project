"""Pure Discrete Wavelet Transform operations for audio denoising.

Implements wavelet decomposition, thresholding, and reconstruction
for signal denoising in the context of Hilbert space projections.
"""
import numpy as np
import pywt
from typing import Dict, List, Tuple


def decompose_signal(
    signal: np.ndarray, wavelet: str, level: int
) -> List[np.ndarray]:
    """
    Multi-level wavelet decomposition.
    
    DWT: x → [cA_L, cD_L, cD_{L-1}, ..., cD_1]
    
    Uses PyWavelets' wavedec which returns coefficients in order:
    [approximation, detail_highest_level, ..., detail_level_1]
    
    Args:
        signal: 1D signal array.
        wavelet: Wavelet family name (e.g., 'db4', 'sym4', 'haar').
        level: Decomposition level (1-5).
    
    Returns:
        List of coefficient arrays [cA_L, cD_L, ..., cD_1].
    """
    coeffs = pywt.wavedec(signal, wavelet, level=level)
    return coeffs


def hard_threshold(
    coeffs: np.ndarray, threshold: float
) -> Tuple[np.ndarray, float]:
    """
    Apply hard thresholding operator H_λ to wavelet coefficients.
    
    H_λ(x) = x if |x| > λ, else 0
    
    This zeros out coefficients below the threshold, effectively
    projecting onto a sparser subspace in the Hilbert space.
    
    Args:
        coeffs: Wavelet coefficient array.
        threshold: Threshold value λ.
    
    Returns:
        Tuple of (thresholded_coefficients, sparsity_ratio).
        sparsity_ratio is the fraction of non-zero coefficients.
    """
    mask = np.abs(coeffs) > threshold
    thresholded = coeffs * mask
    sparsity = float(np.sum(mask) / len(coeffs)) if len(coeffs) > 0 else 0.0
    return thresholded, sparsity


def soft_threshold(
    coeffs: np.ndarray, threshold: float
) -> Tuple[np.ndarray, float]:
    """
    Apply soft thresholding operator S_λ to wavelet coefficients.
    
    S_λ(x) = sign(x) * max(|x| - λ, 0)
    
    Provides smoother denoising than hard thresholding.
    
    Args:
        coeffs: Wavelet coefficient array.
        threshold: Threshold value λ.
    
    Returns:
        Tuple of (thresholded_coefficients, sparsity_ratio).
    """
    thresholded = np.sign(coeffs) * np.maximum(np.abs(coeffs) - threshold, 0)
    mask = np.abs(thresholded) > 0
    sparsity = float(np.sum(mask) / len(coeffs)) if len(coeffs) > 0 else 0.0
    return thresholded, sparsity


def reconstruct_signal(coeffs: List[np.ndarray], wavelet: str) -> np.ndarray:
    """
    Reconstruct signal from wavelet coefficients.
    
    Uses PyWavelets' waverec for perfect reconstruction
    (up to numerical precision).
    
    Args:
        coeffs: List of coefficient arrays [cA_L, cD_L, ..., cD_1].
        wavelet: Wavelet family name (must match decomposition).
    
    Returns:
        Reconstructed 1D signal array.
    """
    return pywt.waverec(coeffs, wavelet)


def get_available_wavelets() -> Dict[str, List[str]]:
    """
    Get available wavelet families and their members.
    
    Returns:
        Dictionary mapping family names to wavelet names.
    """
    families = {
        "Daubechies": pywt.wavelist("db"),
        "Symlets": pywt.wavelist("sym"),
        "Coiflets": pywt.wavelist("coif"),
        "Haar": ["haar"],
    }
    return families


def estimate_threshold(coeffs: List[np.ndarray], method: str = "universal") -> float:
    """
    Estimate an appropriate threshold value.
    
    Universal threshold (VisuShrink): λ = σ * sqrt(2 * log(N))
    where σ is estimated from the finest detail coefficients.
    
    Args:
        coeffs: Wavelet coefficients from decomposition.
        method: Threshold estimation method ('universal').
    
    Returns:
        Estimated threshold value.
    """
    # Use MAD (Median Absolute Deviation) to estimate noise σ
    # from the finest (last) detail coefficients
    detail_coeffs = coeffs[-1]
    sigma = float(np.median(np.abs(detail_coeffs)) / 0.6745)
    n = sum(len(c) for c in coeffs)
    threshold = sigma * np.sqrt(2 * np.log(n))
    return float(threshold)
