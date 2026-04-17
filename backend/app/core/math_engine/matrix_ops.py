"""Low-level matrix operations and utilities."""
import numpy as np
from typing import Dict, Tuple


def compute_frobenius_norm(matrix: np.ndarray) -> float:
    """Compute the Frobenius norm of a matrix: ||A||_F = sqrt(sum(a_ij^2))."""
    return float(np.linalg.norm(matrix, "fro"))


def compute_mse(original: np.ndarray, reconstructed: np.ndarray) -> float:
    """Compute Mean Squared Error between two matrices."""
    return float(np.mean((original - reconstructed) ** 2))


def compute_psnr(original: np.ndarray, reconstructed: np.ndarray, max_val: float = 255.0) -> float:
    """
    Compute Peak Signal-to-Noise Ratio.
    
    PSNR = 10 * log10(MAX^2 / MSE)
    
    Args:
        original: Original image matrix (0-255 range).
        reconstructed: Reconstructed image matrix (0-255 range).
        max_val: Maximum pixel value.
    
    Returns:
        PSNR in decibels. Returns float('inf') if MSE is 0.
    """
    mse = compute_mse(original, reconstructed)
    if mse == 0:
        return float("inf")
    return float(10 * np.log10(max_val ** 2 / mse))


def compute_snr(clean: np.ndarray, noisy: np.ndarray) -> float:
    """
    Compute Signal-to-Noise Ratio.
    
    SNR = 10 * log10(P_signal / P_noise)
    
    Args:
        clean: Clean signal array.
        noisy: Noisy signal array.
    
    Returns:
        SNR in decibels.
    """
    signal_power = np.mean(clean ** 2)
    noise = noisy - clean
    noise_power = np.mean(noise ** 2)
    if noise_power == 0:
        return float("inf")
    return float(10 * np.log10(signal_power / noise_power))


def assess_matrix_condition(matrix: np.ndarray) -> Dict[str, float]:
    """
    Compute condition number to detect ill-conditioned matrices.
    
    κ(A) = σ_max / σ_min
    """
    U, Sigma, VT = np.linalg.svd(matrix, full_matrices=False)
    condition_number = float(Sigma[0] / Sigma[-1]) if Sigma[-1] != 0 else float("inf")
    return {
        "condition_number": condition_number,
        "is_well_conditioned": condition_number < 100,
        "max_singular_value": float(Sigma[0]),
        "min_singular_value": float(Sigma[-1]),
    }


def estimate_memory_footprint(shape: Tuple[int, ...], dtype: np.dtype = np.float64) -> int:
    """Estimate memory footprint in bytes for an array of given shape and dtype."""
    num_elements = 1
    for dim in shape:
        num_elements *= dim
    return num_elements * np.dtype(dtype).itemsize


def compute_compression_ratio(
    original_shape: Tuple[int, int], k: int, channels: int = 1
) -> float:
    """
    Compute compression ratio for rank-k SVD approximation.
    
    Original storage: m * n * channels
    Compressed storage: channels * (m*k + k + k*n)
    Ratio: original / compressed
    """
    m, n = original_shape
    original_size = m * n * channels
    compressed_size = channels * (m * k + k + k * n)
    if compressed_size == 0:
        return float("inf")
    return float(original_size / compressed_size)
