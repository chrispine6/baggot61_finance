from fastapi import APIRouter, HTTPException
from kite import get_kite, is_authenticated

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.get("")
def orders():
    if not is_authenticated():
        raise HTTPException(401, "Not authenticated")
    return get_kite().orders()


@router.get("/trades")
def trades():
    if not is_authenticated():
        raise HTTPException(401, "Not authenticated")
    return get_kite().trades()
