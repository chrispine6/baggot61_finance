import os
import shutil
import uuid
from pathlib import Path

from fastapi import APIRouter, File, UploadFile

router = APIRouter(prefix="/api/uploads", tags=["uploads"])

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_KEY")
BUCKET = "journal-images"

# Local fallback
_LOCAL_UPLOAD_DIR = Path(__file__).parent.parent / "uploads"


@router.post("")
async def upload_file(file: UploadFile = File(...)):
    ext = Path(file.filename or "img").suffix or ".png"
    filename = f"{uuid.uuid4()}{ext}"
    content_type = file.content_type or "image/png"

    if SUPABASE_URL and SUPABASE_KEY:
        from supabase import create_client
        sb = create_client(SUPABASE_URL, SUPABASE_KEY)
        content = await file.read()
        sb.storage.from_(BUCKET).upload(filename, content, {"content-type": content_type})
        url = sb.storage.from_(BUCKET).get_public_url(filename)
        return {"url": url}
    else:
        _LOCAL_UPLOAD_DIR.mkdir(exist_ok=True)
        dest = _LOCAL_UPLOAD_DIR / filename
        with dest.open("wb") as f:
            shutil.copyfileobj(file.file, f)
        return {"url": f"/uploads/{filename}"}
