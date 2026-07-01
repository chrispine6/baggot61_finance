from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from kite import get_login_url, generate_session, is_authenticated

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.get("/login-url")
def login_url():
    return {"url": get_login_url()}


class CallbackRequest(BaseModel):
    request_token: str


@router.post("/callback")
def callback(body: CallbackRequest):
    try:
        data = generate_session(body.request_token)
        return {"status": "ok", "user_id": data.get("user_id", "")}
    except Exception as e:
        raise HTTPException(400, str(e))


@router.get("/status")
def status():
    return {"authenticated": is_authenticated()}
