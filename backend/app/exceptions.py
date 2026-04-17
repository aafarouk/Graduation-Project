"""Custom exception classes for the application."""
from fastapi import HTTPException


class FileTooLargeError(HTTPException):
    def __init__(self, size_mb: float, limit_mb: int):
        super().__init__(
            status_code=413,
            detail=f"File size {size_mb:.1f}MB exceeds limit of {limit_mb}MB",
        )


class InvalidFileTypeError(HTTPException):
    def __init__(self, content_type: str, allowed: set[str]):
        super().__init__(
            status_code=400,
            detail=f"Invalid file type '{content_type}'. Allowed: {', '.join(allowed)}",
        )


class InvalidRankError(HTTPException):
    def __init__(self, k: int, max_rank: int):
        super().__init__(
            status_code=400,
            detail=f"Invalid rank parameter: k={k} exceeds maximum rank={max_rank}",
        )


class InsufficientMemoryError(HTTPException):
    def __init__(self, required_gb: float):
        super().__init__(
            status_code=507,
            detail=f"Image too large for available memory. Required: {required_gb:.2f}GB",
        )


class AudioProcessingError(HTTPException):
    def __init__(self, message: str):
        super().__init__(status_code=400, detail=f"Audio processing error: {message}")


class ImageProcessingError(HTTPException):
    def __init__(self, message: str):
        super().__init__(status_code=400, detail=f"Image processing error: {message}")
