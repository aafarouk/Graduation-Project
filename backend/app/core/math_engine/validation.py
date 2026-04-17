"""Mathematical constraints validation."""
import numpy as np


def validate_rank_parameter(k: int, max_rank: int) -> bool:
    """Validate that k is within valid range [1, max_rank]."""
    return isinstance(k, int) and 1 <= k <= max_rank


def validate_matrix_shape(matrix: np.ndarray) -> bool:
    """Validate that matrix is 2D and non-empty."""
    return matrix.ndim == 2 and matrix.shape[0] > 0 and matrix.shape[1] > 0


def validate_signal_length(signal: np.ndarray, level: int) -> bool:
    """
    Validate that signal is long enough for the requested decomposition level.
    Signal length must be >= 2^level.
    """
    min_length = 2 ** level
    return signal.ndim == 1 and len(signal) >= min_length


def validate_wavelet_name(wavelet: str) -> bool:
    """Check if the wavelet name is supported by PyWavelets."""
    import pywt
    return wavelet in pywt.wavelist()


def validate_threshold(threshold: float) -> bool:
    """Validate threshold is a non-negative number."""
    return isinstance(threshold, (int, float)) and threshold >= 0


def validate_decomposition_level(level: int) -> bool:
    """Validate decomposition level is between 1 and 10."""
    return isinstance(level, int) and 1 <= level <= 10


def get_max_rank(height: int, width: int) -> int:
    """Get maximum possible rank for a matrix of given dimensions."""
    return min(height, width)
