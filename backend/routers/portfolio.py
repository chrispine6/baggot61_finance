from fastapi import APIRouter, HTTPException
from kite import get_kite, is_authenticated

router = APIRouter(prefix="/api/portfolio", tags=["portfolio"])


@router.get("/holdings")
def holdings():
    if not is_authenticated():
        raise HTTPException(401, "Not authenticated")
    return get_kite().holdings()


@router.get("/summary")
def summary():
    if not is_authenticated():
        raise HTTPException(401, "Not authenticated")
    kite = get_kite()
    holdings_data = kite.holdings()
    positions_data = kite.positions()
    margins = kite.margins("equity")

    total_invested = sum(h["average_price"] * h["quantity"] for h in holdings_data)
    total_pnl = sum(h["pnl"] for h in holdings_data)
    day_pnl = sum(p["pnl"] for p in positions_data.get("day", []))
    fund_size = margins.get("net", 0)

    return {
        "fund_size": round(fund_size, 2),
        "total_invested": round(total_invested, 2),
        "total_pnl": round(total_pnl, 2),
        "total_pnl_pct": round((total_pnl / total_invested * 100) if total_invested else 0, 2),
        "day_pnl": round(day_pnl, 2),
    }
