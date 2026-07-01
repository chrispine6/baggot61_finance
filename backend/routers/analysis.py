from datetime import date, timedelta
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from db import get_db
from models import AnalysisLog

router = APIRouter(prefix="/api/analysis", tags=["analysis"])


class AnalysisUpdate(BaseModel):
    check_gift_nifty: bool = False
    read_news: bool = False
    journal_trades: bool = False
    read_postmarket: bool = False


def _serialize(log: AnalysisLog) -> dict:
    return {
        "date": log.date.isoformat(),
        "check_gift_nifty": log.check_gift_nifty,
        "read_news": log.read_news,
        "journal_trades": log.journal_trades,
        "read_postmarket": log.read_postmarket,
        "score": sum([log.check_gift_nifty, log.read_news, log.journal_trades, log.read_postmarket]),
    }


@router.get("/today")
def get_today(db: Session = Depends(get_db)):
    today = date.today()
    log = db.query(AnalysisLog).filter(AnalysisLog.date == today).first()
    if not log:
        return {"date": today.isoformat(), "check_gift_nifty": False, "read_news": False,
                "journal_trades": False, "read_postmarket": False, "score": 0}
    return _serialize(log)


@router.put("/today")
def update_today(body: AnalysisUpdate, db: Session = Depends(get_db)):
    return _upsert(date.today(), body, db)


@router.put("/{date_str}")
def update_date(date_str: str, body: AnalysisUpdate, db: Session = Depends(get_db)):
    try:
        target = date.fromisoformat(date_str)
    except ValueError:
        from fastapi import HTTPException
        raise HTTPException(400, "Invalid date")
    return _upsert(target, body, db)


def _upsert(target: date, body: AnalysisUpdate, db) -> dict:
    log = db.query(AnalysisLog).filter(AnalysisLog.date == target).first()
    if not log:
        log = AnalysisLog(date=target)
        db.add(log)
    log.check_gift_nifty = body.check_gift_nifty
    log.read_news = body.read_news
    log.journal_trades = body.journal_trades
    log.read_postmarket = body.read_postmarket
    db.commit()
    db.refresh(log)
    return _serialize(log)


@router.get("/history")
def history(db: Session = Depends(get_db)):
    start = date.today() - timedelta(days=42)
    logs = db.query(AnalysisLog).filter(AnalysisLog.date >= start).all()
    return [_serialize(l) for l in logs]
