from fastapi import APIRouter, HTTPException
from kite import get_kite, is_authenticated

router = APIRouter(prefix="/api/market", tags=["market"])

INDICES = [
    ("NSE:NIFTY 50",          "NIFTY 50"),
    ("NSE:NIFTY BANK",        "NIFTY BANK"),
    ("NSE:NIFTY IT",          "NIFTY IT"),
    ("NSE:NIFTY FIN SERVICE", "NIFTY FIN SERVICE"),
    ("NSE:NIFTY OIL AND GAS", "NIFTY OIL AND GAS"),
]


@router.get("/indices")
def indices():
    if not is_authenticated():
        raise HTTPException(401, "Not authenticated")
    symbols = [s for s, _ in INDICES]
    quotes = get_kite().quote(symbols)

    result = []
    for symbol, name in INDICES:
        q = quotes.get(symbol, {})
        last_price = q.get("last_price", 0)
        prev_close = q.get("ohlc", {}).get("close", 0)
        net_change = q.get("net_change", 0)
        change_pct = (net_change / prev_close * 100) if prev_close else 0
        result.append({
            "name": name,
            "last_price": round(last_price, 2),
            "net_change": round(net_change, 2),
            "change_pct": round(change_pct, 2),
        })

    return result
