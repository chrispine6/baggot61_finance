from fastapi import APIRouter, HTTPException
from kite import get_kite, is_authenticated

router = APIRouter(prefix="/api/positions", tags=["positions"])


@router.get("")
def positions():
    if not is_authenticated():
        raise HTTPException(401, "Not authenticated")
    return get_kite().positions()
