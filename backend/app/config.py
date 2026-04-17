"""Configuration management for the backend application."""
import os
from pathlib import Path
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Server
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    api_reload: bool = True
    
    # CORS
    allowed_origins: str = "http://localhost:5173,http://localhost:3000"
    
    # File limits
    max_image_size_mb: int = 10
    max_audio_size_mb: int = 5
    
    # Processing limits
    max_image_dimension: int = 4096
    max_audio_duration_sec: int = 30
    
    # Logging
    log_level: str = "INFO"
    
    # Paths
    assets_dir: Path = Path(__file__).parent.parent / "assets"
    
    @property
    def max_image_size_bytes(self) -> int:
        return self.max_image_size_mb * 1024 * 1024
    
    @property
    def max_audio_size_bytes(self) -> int:
        return self.max_audio_size_mb * 1024 * 1024
    
    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",")]
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
