"""Business logic for image compression."""
import time
import base64
from typing import Dict, Any

from app.core.operators.image_compressor import compress_image
from app.core.signal_processing.image_handler import get_image_info
from app.core.math_engine.validation import validate_rank_parameter, get_max_rank
from app.utils.memory_manager import MemoryManager
from app.exceptions import InvalidRankError, InsufficientMemoryError, ImageProcessingError


def process_compression(image_bytes: bytes, k: int, color_mode: str) -> Dict[str, Any]:
    """
    Full compression workflow: validate → check memory → compress → encode.
    
    Args:
        image_bytes: Raw image file bytes.
        k: Target rank.
        color_mode: 'grayscale' or 'rgb'.
    
    Returns:
        Dict with base64-encoded compressed image and all metrics.
    """
    start_time = time.perf_counter()
    
    # Get image info
    try:
        info = get_image_info(image_bytes)
    except Exception as e:
        raise ImageProcessingError(f"Cannot read image: {str(e)}")
    
    height, width = info["height"], info["width"]
    max_rank = get_max_rank(height, width)
    
    # Validate rank
    if not validate_rank_parameter(k, max_rank):
        raise InvalidRankError(k, max_rank)
    
    # Check memory
    channels = 3 if color_mode == "rgb" else 1
    required_memory = MemoryManager.estimate_svd_memory(height, width, channels)
    if not MemoryManager.check_memory_availability(required_memory):
        raise InsufficientMemoryError(required_memory / 1e9)
    
    # Compress
    try:
        result = compress_image(image_bytes, k, color_mode)
    except Exception as e:
        raise ImageProcessingError(f"Compression failed: {str(e)}")
    
    processing_time = (time.perf_counter() - start_time) * 1000  # ms
    
    # Encode compressed image to base64
    compressed_bytes_data = result["compressed_bytes"]
    compressed_b64 = base64.b64encode(compressed_bytes_data).decode("utf-8")
    
    return {
        "compressed_image": compressed_b64,
        "original_dimensions": list(result["original_dimensions"]),
        "original_rank": result["original_rank"],
        "target_rank": result["target_rank"],
        "compression_ratio": result["compression_ratio"],
        "psnr_db": result["psnr"],
        "processing_time_ms": round(processing_time, 1),
        "original_size_bytes": len(image_bytes),
        "compressed_size_bytes": len(compressed_bytes_data),
        "file_size_ratio": round(len(image_bytes) / max(len(compressed_bytes_data), 1), 2),
        "svd_metadata": {
            "singular_values_retained": k,
            "energy_preserved_percent": result["energy_preserved_percent"],
            "singular_values": result["singular_values"][:20],  # Top 20 for chart
        },
    }
