"""Pure SVD mathematics isolated from I/O.

Implements Singular Value Decomposition operations for image compression.
A = U @ diag(Sigma) @ V^T
"""
import numpy as np
from typing import Tuple


def compute_svd(matrix: np.ndarray) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
    """
    Compute reduced SVD: A = U @ diag(Sigma) @ VT.
    
    Uses economy-mode SVD for memory efficiency.
    
    Args:
        matrix: 2D numpy array of shape (m, n).
    
    Returns:
        U: (m, min(m,n)) left singular vectors
        Sigma: (min(m,n),) singular values (1D, NOT diagonal matrix)
        VT: (min(m,n), n) right singular vectors (transposed)
    """
    U, Sigma, VT = np.linalg.svd(matrix, full_matrices=False)
    return U, Sigma, VT


def truncate_svd(
    U: np.ndarray, Sigma: np.ndarray, VT: np.ndarray, k: int
) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
    """
    Truncate SVD to rank-k approximation.
    
    A_k = U_k @ diag(Sigma_k) @ VT_k
    
    Memory savings example (512x512 image, k=50):
    - Full: ~4.2 MB → Truncated: ~410 KB (90% reduction)
    
    Args:
        U: Left singular vectors (m, r)
        Sigma: Singular values (r,)
        VT: Right singular vectors (r, n)
        k: Target rank (1 <= k <= r)
    
    Returns:
        Truncated (U_k, Sigma_k, VT_k) components.
    """
    U_k = U[:, :k]
    Sigma_k = Sigma[:k]
    VT_k = VT[:k, :]
    return U_k, Sigma_k, VT_k


def reconstruct_matrix(
    U_k: np.ndarray, Sigma_k: np.ndarray, VT_k: np.ndarray
) -> np.ndarray:
    """
    Reconstruct matrix from truncated SVD components.
    
    A_k = U_k @ diag(Sigma_k) @ VT_k
    
    Args:
        U_k: Truncated left singular vectors (m, k)
        Sigma_k: Truncated singular values (k,)
        VT_k: Truncated right singular vectors (k, n)
    
    Returns:
        Reconstructed matrix of shape (m, n).
    """
    return U_k @ np.diag(Sigma_k) @ VT_k


def compute_energy_preserved(Sigma: np.ndarray, k: int) -> float:
    """
    Calculate the percentage of 'energy' preserved by rank-k approximation.
    
    Energy = sum(sigma_i^2 for i in 1..k) / sum(sigma_i^2 for all i) * 100
    
    Args:
        Sigma: Full singular values array.
        k: Number of singular values retained.
    
    Returns:
        Energy preserved as a percentage (0-100).
    """
    total_energy = np.sum(Sigma ** 2)
    if total_energy == 0:
        return 0.0
    retained_energy = np.sum(Sigma[:k] ** 2)
    return float(retained_energy / total_energy * 100)
