"""HydroHabit backend — FastAPI + SQLAlchemy (SQLite).

Optional best-effort backup/sync for the mobile app. All endpoints are keyed by
an anonymous ``device_uuid``; there is no account system and no PII is stored.

Run with:  uvicorn main:app --host 0.0.0.0 --port 8000
"""

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
import schemas
from database import Base, engine, get_db

Base.metadata.create_all(bind=engine)

app = FastAPI(title="HydroHabit API", version="1.0.0")

# The app may call from any device on the local network; allow all origins since
# nothing here is sensitive (anonymous UUID + water volumes only).
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def _get_or_create_device(db: Session, device_uuid: str) -> models.Device:
    device = (
        db.query(models.Device)
        .filter(models.Device.device_uuid == device_uuid)
        .first()
    )
    if device is None:
        device = models.Device(device_uuid=device_uuid)
        db.add(device)
        db.commit()
        db.refresh(device)
    return device


@app.get("/")
def health():
    return {"status": "ok", "service": "hydrohabit"}


@app.post(
    "/devices/{device_uuid}/entries",
    response_model=schemas.EntryOut,
    status_code=201,
)
def create_entry(
    device_uuid: str,
    payload: schemas.EntryCreate,
    db: Session = Depends(get_db),
):
    _get_or_create_device(db, device_uuid)

    # Idempotent: the same entry_uuid can be retried without duplicating.
    existing = (
        db.query(models.WaterEntry)
        .filter(models.WaterEntry.entry_uuid == payload.entry_uuid)
        .first()
    )
    if existing:
        return existing

    entry = models.WaterEntry(
        device_uuid=device_uuid,
        entry_uuid=payload.entry_uuid,
        amount_ml=payload.amount_ml,
        logged_at=payload.logged_at,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@app.get("/devices/{device_uuid}/entries", response_model=list[schemas.EntryOut])
def list_entries(device_uuid: str, db: Session = Depends(get_db)):
    return (
        db.query(models.WaterEntry)
        .filter(models.WaterEntry.device_uuid == device_uuid)
        .order_by(models.WaterEntry.logged_at.desc())
        .all()
    )


@app.delete("/devices/{device_uuid}/entries/{entry_uuid}", status_code=204)
def delete_entry(
    device_uuid: str, entry_uuid: str, db: Session = Depends(get_db)
):
    entry = (
        db.query(models.WaterEntry)
        .filter(
            models.WaterEntry.device_uuid == device_uuid,
            models.WaterEntry.entry_uuid == entry_uuid,
        )
        .first()
    )
    if entry is None:
        # Already gone — treat as success so the client can mark it synced.
        raise HTTPException(status_code=404, detail="Entry not found")
    db.delete(entry)
    db.commit()
    return None


@app.get("/devices/{device_uuid}/settings", response_model=schemas.SettingsOut)
def get_settings(device_uuid: str, db: Session = Depends(get_db)):
    _get_or_create_device(db, device_uuid)
    settings = (
        db.query(models.Settings)
        .filter(models.Settings.device_uuid == device_uuid)
        .first()
    )
    if settings is None:
        settings = models.Settings(device_uuid=device_uuid)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings


@app.put("/devices/{device_uuid}/settings", response_model=schemas.SettingsOut)
def update_settings(
    device_uuid: str,
    payload: schemas.SettingsUpdate,
    db: Session = Depends(get_db),
):
    _get_or_create_device(db, device_uuid)
    settings = (
        db.query(models.Settings)
        .filter(models.Settings.device_uuid == device_uuid)
        .first()
    )
    if settings is None:
        settings = models.Settings(device_uuid=device_uuid)
        db.add(settings)

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(settings, field, value)

    db.commit()
    db.refresh(settings)
    return settings
