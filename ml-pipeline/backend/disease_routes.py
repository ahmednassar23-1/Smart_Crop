from io import BytesIO
from fastapi import APIRouter, UploadFile, File, HTTPException
from PIL import Image, UnidentifiedImageError
from .disease_service import model_status, predict_image, disease_knowledge

router = APIRouter(prefix="/disease", tags=["Plant Disease Detection"])

@router.get("/status")
def disease_status():
    return model_status()

@router.post("/predict")
async def disease_predict(file: UploadFile = File(...)):
    if file.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=415, detail="Upload a JPG, PNG, or WEBP image.")
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(raw) > 12 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image size must be 12 MB or less.")
    try:
        image = Image.open(BytesIO(raw)).convert("RGB")
    except (UnidentifiedImageError, OSError):
        raise HTTPException(status_code=400, detail="The uploaded file is not a valid image.")
    try:
        result = predict_image(image)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    result["knowledge"] = disease_knowledge(result["crop"], result["condition"])
    return result
