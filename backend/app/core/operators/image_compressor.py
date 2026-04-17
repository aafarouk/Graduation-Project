"""High-level SVD compression orchestrator.

Coordinates the full image compression pipeline:
bytes → matrix → SVD → truncation → reconstruction → bytes + metrics.
"""
import numpy as np
from typing import Dict, Any

from app.core.math_engine.svd_processor import (
    compute_svd,
    truncate_svd,
    reconstruct_matrix,
    compute_energy_preserved,
)
from app.core.math_engine.matrix_ops import compute_psnr, compute_compression_ratio
from app.core.signal_processing.image_handler import bytes_to_matrix, matrix_to_bytes


def compress_image(image_bytes: bytes, k: int, color_mode: str = "grayscale") -> Dict[str, Any]:
    """
    Full SVD-based image compression pipeline.
    
    For RGB images, each channel (R, G, B) is processed independently
    through the SVD pipeline.
    
    Args:
        image_bytes: Raw image file bytes.
        k: Target rank for low-rank approximation.
        color_mode: 'grayscale' or 'rgb'.
    
    Returns:
        Dict with compressed image bytes and metadata:
        - compressed_bytes: PNG-encoded compressed image
        - original_rank: Maximum possible rank
        - target_rank: Requested rank k
        - compression_ratio: Original/compressed size ratio
        - psnr: Peak Signal-to-Noise Ratio in dB
        - energy_preserved_percent: % of SVD energy retained
        - original_dimensions: (height, width)
    """
    # Convert bytes to normalized matrix
    matrix = bytes_to_matrix(image_bytes, color_mode)
    
    if color_mode == "grayscale":
        compressed_matrix, metadata = _compress_single_channel(matrix, k)
    else:
        compressed_matrix, metadata = _compress_rgb(matrix, k)
    
    # Convert back to bytes
    compressed_bytes = matrix_to_bytes(compressed_matrix)
    
    # Compute PSNR on 0-255 scale
    original_255 = matrix * 255.0
    compressed_255 = np.clip(compressed_matrix, 0.0, 1.0) * 255.0
    psnr = compute_psnr(original_255, compressed_255, max_val=255.0)
    
    height, width = matrix.shape[0], matrix.shape[1]
    channels = 1 if color_mode == "grayscale" else 3
    compression_ratio = compute_compression_ratio((height, width), k, channels)
    
    return {
        "compressed_bytes": compressed_bytes,
        "original_dimensions": (height, width),
        "original_rank": min(height, width),
        "target_rank": k,
        "compression_ratio": round(compression_ratio, 2),
        "psnr": round(psnr, 2),
        "energy_preserved_percent": round(metadata["energy_preserved"], 2),
        "singular_values": metadata.get("singular_values", []),
    }


def _compress_single_channel(matrix: np.ndarray, k: int) -> tuple[np.ndarray, dict]:
    """Compress a single-channel (grayscale) image."""
    U, Sigma, VT = compute_svd(matrix)
    U_k, Sigma_k, VT_k = truncate_svd(U, Sigma, VT, k)
    reconstructed = reconstruct_matrix(U_k, Sigma_k, VT_k)
    energy = compute_energy_preserved(Sigma, k)
    
    # Return top singular values for visualization (max 50)
    sv_count = min(len(Sigma), 50)
    
    return reconstructed, {
        "energy_preserved": energy,
        "singular_values": Sigma[:sv_count].tolist(),
    }


def _compress_rgb(matrix: np.ndarray, k: int) -> tuple[np.ndarray, dict]:
    """Compress an RGB image by processing each channel independently."""
    compressed_channels = []
    total_energy = 0.0
    all_singular_values = []
    
    for channel_idx in range(3):
        channel = matrix[:, :, channel_idx]
        U, Sigma, VT = compute_svd(channel)
        U_k, Sigma_k, VT_k = truncate_svd(U, Sigma, VT, k)
        reconstructed = reconstruct_matrix(U_k, Sigma_k, VT_k)
        compressed_channels.append(reconstructed)
        total_energy += compute_energy_preserved(Sigma, k)
        
        if channel_idx == 0:
            sv_count = min(len(Sigma), 50)
            all_singular_values = Sigma[:sv_count].tolist()
    
    compressed_image = np.stack(compressed_channels, axis=2)
    avg_energy = total_energy / 3.0
    
    return compressed_image, {
        "energy_preserved": avg_energy,
        "singular_values": all_singular_values,
    }
