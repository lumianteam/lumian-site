import io
import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

from ..config import get_settings
from ..schemas import UploadOut
from ..security import current_admin

router = APIRouter(prefix="/api/admin/uploads", tags=["admin: uploads"], dependencies=[Depends(current_admin)])

_FORMATS = {"JPEG": "jpg", "PNG": "png", "WEBP": "webp", "GIF": "gif"}


@router.post("", response_model=UploadOut, status_code=201)
async def upload_image(file: UploadFile) -> UploadOut:
    s = get_settings()
    data = await file.read(s.max_upload_mb * 1024 * 1024 + 1)
    if len(data) > s.max_upload_mb * 1024 * 1024:
        raise HTTPException(413, f"Image is larger than {s.max_upload_mb} MB")
    try:
        with Image.open(io.BytesIO(data)) as img:
            fmt = img.format or ""
            width, height = img.size
            img.verify()
    except (UnidentifiedImageError, OSError):
        raise HTTPException(400, "File is not a valid image")
    ext = _FORMATS.get(fmt)
    if ext is None:
        raise HTTPException(400, "Only JPG, PNG, WEBP and GIF images are allowed")

    s.upload_dir.mkdir(parents=True, exist_ok=True)
    name = f"{uuid.uuid4().hex}.{ext}"
    (s.upload_dir / name).write_bytes(data)
    return UploadOut(src=f"/uploads/{name}", width=width, height=height)
