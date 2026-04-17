"""Image I/O and format conversion.

Handles converting between raw bytes and NumPy arrays for image processing.
"""
import io
import numpy as np
from PIL import Image, UnidentifiedImageError


def bytes_to_matrix(image_bytes: bytes, color_mode: str = "grayscale") -> np.ndarray:
    """
    Decode image bytes to a normalized NumPy float array.
    
    Args:
        image_bytes: Raw image file bytes (PNG/JPEG).
        color_mode: 'grayscale' or 'rgb'.
    
    Returns:
        Normalized float64 array in range [0.0, 1.0].
        Shape: (H, W) for grayscale, (H, W, 3) for RGB.
    """
    try:
        image = Image.open(io.BytesIO(image_bytes))
    except (UnidentifiedImageError, OSError) as e:
        raise ValueError(f"Cannot decode image: {str(e)}. File may be corrupted.")
    
    if color_mode == "grayscale":
        image = image.convert("L")
    else:
        image = image.convert("RGB")
    
    matrix = np.array(image, dtype=np.float64) / 255.0
    return matrix


def matrix_to_bytes(matrix: np.ndarray, fmt: str = "JPEG", quality: int = 85) -> bytes:
    """
    Encode a NumPy matrix back to image bytes.
    
    Args:
        matrix: Float array in [0.0, 1.0] range.
        fmt: Output format ('PNG' or 'JPEG').
        quality: JPEG quality (1-100). Ignored for PNG.
    
    Returns:
        Encoded image as bytes.
    """
    # Clip and denormalize
    clipped = np.clip(matrix, 0.0, 1.0)
    img_array = (clipped * 255).astype(np.uint8)
    
    if img_array.ndim == 2:
        image = Image.fromarray(img_array, mode="L")
    else:
        image = Image.fromarray(img_array, mode="RGB")
    
    buffer = io.BytesIO()
    if fmt.upper() == "JPEG":
        # Convert grayscale to RGB for JPEG if needed
        if image.mode == "L":
            image = image.convert("RGB")
        image.save(buffer, format="JPEG", quality=quality, optimize=True)
    else:
        image.save(buffer, format="PNG", optimize=True)
    buffer.seek(0)
    return buffer.read()


def get_image_dimensions(image_bytes: bytes) -> tuple[int, int]:
    """Get (width, height) from image bytes without full decoding."""
    image = Image.open(io.BytesIO(image_bytes))
    return image.size  # (width, height)


def get_image_info(image_bytes: bytes) -> dict:
    """Get comprehensive image information."""
    image = Image.open(io.BytesIO(image_bytes))
    return {
        "width": image.size[0],
        "height": image.size[1],
        "mode": image.mode,
        "format": image.format,
        "size_bytes": len(image_bytes),
    }
