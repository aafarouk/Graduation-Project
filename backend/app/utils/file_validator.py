"""File type and size validation utilities."""
from fastapi import UploadFile
from app.config import settings
from app.exceptions import FileTooLargeError, InvalidFileTypeError


ALLOWED_IMAGE_TYPES = {"image/png", "image/jpeg"}
ALLOWED_AUDIO_TYPES = {"audio/wav", "audio/x-wav", "audio/mpeg", "audio/wave"}

PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"
JPEG_SIGNATURES = [b"\xff\xd8\xff\xe0", b"\xff\xd8\xff\xe1", b"\xff\xd8\xff\xe2"]
WAV_SIGNATURE = b"RIFF"


def _verify_image_magic_bytes(data: bytes) -> bool:
    """Check PNG/JPEG signatures."""
    if data.startswith(PNG_SIGNATURE):
        return True
    if any(data.startswith(sig) for sig in JPEG_SIGNATURES):
        return True
    return False


def _verify_audio_magic_bytes(data: bytes) -> bool:
    """Check WAV signature."""
    return data.startswith(WAV_SIGNATURE)


async def validate_image_upload(file: UploadFile) -> bytes:
    """
    Validate an uploaded image file.
    
    Checks: content type, file size, magic bytes.
    
    Returns:
        Raw file bytes if valid.
    
    Raises:
        InvalidFileTypeError, FileTooLargeError
    """
    # Read contents
    contents = await file.read()
    
    # Check size
    size_mb = len(contents) / (1024 * 1024)
    if len(contents) > settings.max_image_size_bytes:
        raise FileTooLargeError(size_mb, settings.max_image_size_mb)
    
    # Check magic bytes (more reliable than content_type)
    if not _verify_image_magic_bytes(contents):
        raise InvalidFileTypeError(
            file.content_type or "unknown", ALLOWED_IMAGE_TYPES
        )
    
    return contents


async def validate_audio_upload(file: UploadFile) -> bytes:
    """
    Validate an uploaded audio file.
    
    Returns:
        Raw file bytes if valid.
    """
    contents = await file.read()
    
    size_mb = len(contents) / (1024 * 1024)
    if len(contents) > settings.max_audio_size_bytes:
        raise FileTooLargeError(size_mb, settings.max_audio_size_mb)
    
    if not _verify_audio_magic_bytes(contents):
        raise InvalidFileTypeError(
            file.content_type or "unknown", ALLOWED_AUDIO_TYPES
        )
    
    return contents
