"""Memory usage monitoring and pre-emptive OOM prevention."""
import psutil


class MemoryManager:
    """Estimate and check memory availability for large computations."""
    
    AVAILABLE_MEMORY_BUFFER = 0.2  # Keep 20% free
    
    @staticmethod
    def estimate_svd_memory(height: int, width: int, channels: int = 1) -> int:
        """
        Estimate peak memory (bytes) for SVD computation.
        
        Peak = original matrix + SVD components + reconstruction, with 50% safety margin.
        """
        m, n = height, width
        r = min(m, n)
        
        original = m * n * channels * 8  # float64
        svd_components = (m * r + r + r * n) * 8
        reconstruction = m * n * channels * 8
        
        peak_memory = original + svd_components + reconstruction
        return int(peak_memory * 1.5)
    
    @staticmethod
    def check_memory_availability(required_bytes: int) -> bool:
        """Check if system has enough available memory."""
        available = psutil.virtual_memory().available
        safe_limit = available * (1 - MemoryManager.AVAILABLE_MEMORY_BUFFER)
        return required_bytes <= safe_limit
    
    @staticmethod
    def get_memory_info() -> dict:
        """Get current system memory information."""
        mem = psutil.virtual_memory()
        return {
            "total_gb": round(mem.total / 1e9, 2),
            "available_gb": round(mem.available / 1e9, 2),
            "used_percent": mem.percent,
        }
