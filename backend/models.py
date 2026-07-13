"""SQLAlchemy ORM models — mirrors the on-device schema.

Everything is keyed by an anonymous ``device_uuid``. There is no user account,
email, or password anywhere in the data model.
"""

from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
)
from sqlalchemy.orm import relationship

from database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Device(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    device_uuid = Column(String, unique=True, index=True, nullable=False)
    created_at = Column(DateTime, default=_utcnow, nullable=False)

    entries = relationship(
        "WaterEntry", back_populates="device", cascade="all, delete-orphan"
    )
    settings = relationship(
        "Settings",
        back_populates="device",
        uselist=False,
        cascade="all, delete-orphan",
    )


class Settings(Base):
    __tablename__ = "settings"

    id = Column(Integer, primary_key=True, index=True)
    device_uuid = Column(
        String, ForeignKey("devices.device_uuid"), unique=True, nullable=False
    )
    daily_goal_ml = Column(Integer, default=2000, nullable=False)
    theme_color = Column(String, default="blue", nullable=False)
    container_type = Column(String, default="glass", nullable=False)
    units = Column(String, default="ml", nullable=False)
    reminders_enabled = Column(Boolean, default=False, nullable=False)
    reminder_interval_hours = Column(Integer, default=2, nullable=False)
    reminder_start_minutes = Column(Integer, default=480, nullable=False)  # 08:00
    reminder_end_minutes = Column(Integer, default=1320, nullable=False)  # 22:00

    device = relationship("Device", back_populates="settings")


class WaterEntry(Base):
    __tablename__ = "water_entries"

    id = Column(Integer, primary_key=True, index=True)
    device_uuid = Column(
        String, ForeignKey("devices.device_uuid"), index=True, nullable=False
    )
    entry_uuid = Column(String, unique=True, index=True, nullable=False)
    amount_ml = Column(Integer, nullable=False)
    logged_at = Column(DateTime, nullable=False)

    device = relationship("Device", back_populates="entries")
