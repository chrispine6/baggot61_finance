from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from db import get_db
from models import JournalEntry, JournalEntryCreate, JournalEntryOut, JournalEntryUpdate

router = APIRouter(prefix="/api/journal", tags=["journal"])


@router.get("", response_model=List[JournalEntryOut])
def list_entries(db: Session = Depends(get_db)):
    return db.query(JournalEntry).order_by(JournalEntry.date.desc()).all()


@router.post("", response_model=JournalEntryOut)
def create_entry(entry: JournalEntryCreate, db: Session = Depends(get_db)):
    db_entry = JournalEntry(**entry.model_dump())
    db.add(db_entry)
    db.commit()
    db.refresh(db_entry)
    return db_entry


@router.put("/{entry_id}", response_model=JournalEntryOut)
def update_entry(entry_id: int, entry: JournalEntryUpdate, db: Session = Depends(get_db)):
    db_entry = db.query(JournalEntry).filter(JournalEntry.id == entry_id).first()
    if not db_entry:
        raise HTTPException(404, "Entry not found")
    for key, val in entry.model_dump(exclude_none=True).items():
        setattr(db_entry, key, val)
    db.commit()
    db.refresh(db_entry)
    return db_entry


@router.delete("/{entry_id}")
def delete_entry(entry_id: int, db: Session = Depends(get_db)):
    db_entry = db.query(JournalEntry).filter(JournalEntry.id == entry_id).first()
    if not db_entry:
        raise HTTPException(404, "Entry not found")
    db.delete(db_entry)
    db.commit()
    return {"status": "deleted"}
