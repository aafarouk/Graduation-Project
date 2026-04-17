"""Image compression API endpoints."""
from fastapi import APIRouter, UploadFile, File, Form
from app.services.compression_service import process_compression
from app.utils.file_validator import validate_image_upload

router = APIRouter()


@router.post("/compress")
async def compress_image(
    image: UploadFile = File(..., description="Image file (PNG/JPEG)"),
    k: int = Form(..., ge=1, description="Target rank for approximation"),
    color_mode: str = Form("grayscale", pattern="^(grayscale|rgb)$"),
):
    """
    Compress an image using SVD (Singular Value Decomposition).
    
    The image matrix A is decomposed as A = UΣV^T, then truncated to rank k
    to produce a low-rank approximation A_k = U_k Σ_k V_k^T.
    """
    # Validate upload
    image_bytes = await validate_image_upload(image)
    
    # Process compression
    result = process_compression(image_bytes, k, color_mode)
    
    return result
