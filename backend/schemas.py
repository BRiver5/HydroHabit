"""Pydantic request/response models."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class EntryCreate(BaseModel):
    entry_uuid: str
    amount_ml: int = Field(gt=0)
    logged_at: datetime


class EntryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    entry_uuid: str
    amount_ml: int
    logged_at: datetime


class SettingsUpdate(BaseModel):
    daily_goal_ml: Optional[int] = Field(default=None, gt=0)
    theme_color: Optional[str] = None
    container_type: Optional[str] = None
    units: Optional[str] = None
    reminders_enabled: Optional[bool] = None
    reminder_interval_hours: Optional[int] = Field(default=None, ge=1)
    reminder_start_minutes: Optional[int] = Field(default=None, ge=0, le=1440)
    reminder_end_minutes: Optional[int] = Field(default=None, ge=0, le=1440)


class SettingsOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    daily_goal_ml: int
    theme_color: str
    container_type: str
    units: str
    reminders_enabled: bool
    reminder_interval_hours: int
    reminder_start_minutes: int
    reminder_end_minutes: int
