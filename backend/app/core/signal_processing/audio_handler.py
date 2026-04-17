"""Audio I/O and format conversion.

Handles converting between raw bytes and NumPy arrays for audio processing.
"""
import io
import numpy as np
from scipy.io import wavfile


def bytes_to_signal(audio_bytes: bytes) -> tuple[np.ndarray, int]:
    """
    Decode audio bytes to a NumPy signal array.
    
    Args:
        audio_bytes: Raw WAV file bytes.
    
    Returns:
        Tuple of (signal_array, sample_rate).
        Signal is normalized to float64 in range [-1.0, 1.0].
    """
    try:
        sample_rate, data = wavfile.read(io.BytesIO(audio_bytes))
    except Exception as e:
        raise ValueError(f"Cannot decode audio: {str(e)}. File may be corrupted.")
    
    # Convert to float64 and normalize
    signal = data.astype(np.float64)
    
    if data.dtype == np.int16:
        signal /= 32768.0
    elif data.dtype == np.int32:
        signal /= 2147483648.0
    elif data.dtype == np.uint8:
        signal = (signal - 128.0) / 128.0
    # float32/float64 assumed already normalized
    
    # Convert stereo to mono if needed
    if signal.ndim == 2:
        signal = np.mean(signal, axis=1)
    
    return signal, sample_rate


def signal_to_bytes(signal: np.ndarray, sample_rate: int) -> bytes:
    """
    Encode a NumPy signal array to WAV bytes.
    
    Args:
        signal: Float64 signal array in [-1.0, 1.0] range.
        sample_rate: Sample rate in Hz.
    
    Returns:
        WAV file as bytes.
    """
    # Clip and convert to int16
    clipped = np.clip(signal, -1.0, 1.0)
    int_signal = (clipped * 32767).astype(np.int16)
    
    buffer = io.BytesIO()
    wavfile.write(buffer, sample_rate, int_signal)
    buffer.seek(0)
    return buffer.read()


def get_audio_info(audio_bytes: bytes) -> dict:
    """Get audio file information without full processing."""
    sample_rate, data = wavfile.read(io.BytesIO(audio_bytes))
    duration = len(data) / sample_rate
    return {
        "sample_rate": sample_rate,
        "duration_seconds": round(duration, 2),
        "num_samples": len(data),
        "channels": 1 if data.ndim == 1 else data.shape[1],
        "dtype": str(data.dtype),
        "size_bytes": len(audio_bytes),
    }


def validate_sample_rate(sample_rate: int) -> None:
    """Ensure sample rate is within reasonable bounds."""
    if sample_rate < 8000 or sample_rate > 192000:
        raise ValueError(f"Unusual sample rate: {sample_rate}Hz. Expected 8-192kHz.")
