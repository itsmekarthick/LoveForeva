"""Media upload API - stores files in Supabase Storage bucket"""
import uuid
import logging
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from supabase import create_client

from app.config import settings
from app.core.security import get_current_user_id

logger = logging.getLogger(__name__)
router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
BUCKET_NAME = "media"


def _get_supabase():
    key = settings.SUPABASE_SERVICE_KEY or settings.SUPABASE_PUBLISHABLE_KEY
    return create_client(settings.SUPABASE_URL, key)


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    user_id: str = Depends(get_current_user_id),
):
    """Upload a single image file to Supabase Storage. Returns the public URL."""
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"File type {file.content_type} not allowed")

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")

    ext = file.filename.rsplit(".", 1)[-1] if "." in (file.filename or "") else "jpg"
    storage_path = f"{user_id}/{uuid.uuid4().hex}.{ext}"

    try:
        key = settings.SUPABASE_SERVICE_KEY or settings.SUPABASE_PUBLISHABLE_KEY
        logger.info(f"Using Supabase URL: {settings.SUPABASE_URL}, key starts with: {key[:20]}...")
        supabase = create_client(settings.SUPABASE_URL, key)

        supabase.storage.from_(BUCKET_NAME).upload(
            path=storage_path,
            file=contents,
            file_options={"content-type": file.content_type},
        )

        public_url = supabase.storage.from_(BUCKET_NAME).get_public_url(storage_path)

        logger.info(f"File uploaded to Supabase: {storage_path} by user {user_id}")
        return {"url": public_url, "filename": storage_path}

    except Exception as e:
        logger.error(f"Supabase upload failed: {type(e).__name__}: {e}")
        raise HTTPException(status_code=500, detail="Failed to upload file")
