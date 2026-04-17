"""Shared Pydantic schemas."""
from pydantic import BaseModel


class ErrorResponse(BaseModel):
    detail: str
    error_code: str = "UNKNOWN_ERROR"


class HealthResponse(BaseModel):
    status: str = "healthy"
    version: str = "1.0.0"
    memory: dict = {}
