"""Image uploads (portfolio photos, project covers) — signed-in users only."""
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from ..config import settings
from ..db import User
from ..security import current_user

router = APIRouter(tags=["uploads"])

_TYPES = {"image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp"}
_MAX = 5 * 1024 * 1024


@router.post("/api/uploads")
async def upload(file: UploadFile = File(...), _: User = Depends(current_user)):
    ext = _TYPES.get(file.content_type or "")
    if not ext:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "only PNG, JPEG or WebP images")
    data = await file.read(_MAX + 1)
    if len(data) > _MAX:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "image is larger than 5 MB")
    # check the bytes really are that image type (not just the label)
    magic = {".png": b"\x89PNG", ".jpg": b"\xff\xd8\xff", ".webp": b"RIFF"}[ext]
    if not data.startswith(magic):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "the file isn't a valid image")
    settings.upload_dir.mkdir(parents=True, exist_ok=True)
    name = f"{uuid.uuid4().hex}{ext}"
    (settings.upload_dir / name).write_bytes(data)
    return {"url": f"{settings.public_url}/uploads/{name}"}
