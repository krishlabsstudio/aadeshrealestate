import cloudinary
import cloudinary.uploader
from fastapi import HTTPException, UploadFile

from app.core.config import settings

cloudinary.config(cloud_name=settings.CLOUDINARY_CLOUD_NAME, api_key=settings.CLOUDINARY_API_KEY,
                  api_secret=settings.CLOUDINARY_API_SECRET, secure=True)

IMG = {"image/jpeg", "image/png", "image/webp"}
VID = {"video/mp4", "video/webm"}
MAX_BYTES = 50 * 1024 * 1024


def upload(file: UploadFile, folder: str = "aadesh") -> dict:
    if not settings.CLOUDINARY_CLOUD_NAME:
        raise HTTPException(503, "Cloudinary is not configured")
    ctype = file.content_type or ""
    if ctype not in IMG | VID:
        raise HTTPException(415, "Unsupported file type")
    data = file.file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "File too large (max 50MB)")
    kind = "video" if ctype in VID else "image"
    res = cloudinary.uploader.upload(data, folder=folder, resource_type=kind)
    return {"url": res["secure_url"], "public_id": res["public_id"], "media_type": kind}


def destroy(public_id: str | None, media_type: str = "image"):
    if public_id and settings.CLOUDINARY_CLOUD_NAME:
        cloudinary.uploader.destroy(public_id, resource_type=media_type)
