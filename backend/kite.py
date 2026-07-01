import os
import time
from pathlib import Path
from kiteconnect import KiteConnect
from dotenv import load_dotenv

ENV_FILE = Path(__file__).parent / ".env"
load_dotenv(ENV_FILE)

API_KEY = os.getenv("KITE_API_KEY", "")
API_SECRET = os.getenv("KITE_API_SECRET", "")

_auth_cache: dict = {"ok": False, "ts": 0.0}
_CACHE_TTL = 30.0


def get_kite() -> KiteConnect:
    kite = KiteConnect(api_key=API_KEY)
    token = os.getenv("KITE_ACCESS_TOKEN", "")
    if token:
        kite.set_access_token(token)
    return kite


def get_login_url() -> str:
    return KiteConnect(api_key=API_KEY).login_url()


def generate_session(request_token: str) -> dict:
    kite = KiteConnect(api_key=API_KEY)
    data = kite.generate_session(request_token, api_secret=API_SECRET)
    _save_access_token(data["access_token"])
    _auth_cache.update({"ok": True, "ts": time.monotonic()})
    return data


def invalidate_auth_cache() -> None:
    _auth_cache["ts"] = 0.0


def load_token_from_db() -> None:
    """Called at startup to restore token from DB into os.environ."""
    try:
        from db import SessionLocal
        from models import AppConfig
        db = SessionLocal()
        try:
            cfg = db.query(AppConfig).filter_by(key="kite_access_token").first()
            if cfg and cfg.value:
                os.environ["KITE_ACCESS_TOKEN"] = cfg.value
        finally:
            db.close()
    except Exception:
        pass


def is_authenticated() -> bool:
    if not os.getenv("KITE_ACCESS_TOKEN", ""):
        _auth_cache.update({"ok": False, "ts": time.monotonic()})
        return False
    now = time.monotonic()
    if now - _auth_cache["ts"] < _CACHE_TTL:
        return _auth_cache["ok"]
    try:
        get_kite().profile()
        _auth_cache.update({"ok": True, "ts": now})
        return True
    except Exception:
        _auth_cache.update({"ok": False, "ts": now})
        return False


def _save_access_token(token: str) -> None:
    os.environ["KITE_ACCESS_TOKEN"] = token

    # Persist to DB (survives container restarts on Render)
    try:
        from db import SessionLocal
        from models import AppConfig
        db = SessionLocal()
        try:
            cfg = db.query(AppConfig).filter_by(key="kite_access_token").first()
            if cfg:
                cfg.value = token
            else:
                db.add(AppConfig(key="kite_access_token", value=token))
            db.commit()
        finally:
            db.close()
    except Exception:
        pass

    # Also write to .env for local dev convenience
    if not ENV_FILE.exists():
        return
    lines = ENV_FILE.read_text().splitlines()
    found = False
    updated = []
    for line in lines:
        if line.startswith("KITE_ACCESS_TOKEN="):
            updated.append(f"KITE_ACCESS_TOKEN={token}")
            found = True
        else:
            updated.append(line)
    if not found:
        updated.append(f"KITE_ACCESS_TOKEN={token}")
    ENV_FILE.write_text("\n".join(updated) + "\n")
