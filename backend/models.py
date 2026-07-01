from datetime import datetime, date
from typing import Optional
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean, Date
from pydantic import BaseModel
from db import Base


class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(DateTime, nullable=False)
    symbol = Column(String, nullable=False)
    action = Column(String, nullable=False)  # BUY / SELL
    quantity = Column(Float, nullable=False)
    price = Column(Float, nullable=False)
    charges = Column(Float, default=0.0)
    net_pnl = Column(Float, nullable=True)
    notes = Column(Text, default="")
    tags = Column(String, default="")
    created_at = Column(DateTime, default=datetime.utcnow)


class JournalEntryCreate(BaseModel):
    date: datetime
    symbol: str
    action: str
    quantity: float
    price: float
    charges: float = 0.0
    net_pnl: Optional[float] = None
    notes: str = ""
    tags: str = ""


class JournalEntryUpdate(BaseModel):
    date: Optional[datetime] = None
    symbol: Optional[str] = None
    action: Optional[str] = None
    quantity: Optional[float] = None
    price: Optional[float] = None
    charges: Optional[float] = None
    net_pnl: Optional[float] = None
    notes: Optional[str] = None
    tags: Optional[str] = None


class JournalEntryOut(BaseModel):
    id: int
    date: datetime
    symbol: str
    action: str
    quantity: float
    price: float
    charges: float
    net_pnl: Optional[float]
    notes: str
    tags: str
    created_at: datetime

    class Config:
        from_attributes = True


class AnalysisLog(Base):
    __tablename__ = "analysis_log"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, unique=True, nullable=False, default=date.today)
    check_gift_nifty = Column(Boolean, default=False)
    read_news = Column(Boolean, default=False)
    journal_trades = Column(Boolean, default=False)
    read_postmarket = Column(Boolean, default=False)


class AppConfig(Base):
    __tablename__ = "app_config"

    key = Column(String, primary_key=True)
    value = Column(Text, default="")
