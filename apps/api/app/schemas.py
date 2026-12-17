
from datetime import datetime, timezone
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ProjectCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    environment: str = Field(
        default="production",
        min_length=2,
        max_length=50,
    )


class ProjectCreated(BaseModel):
    id: str
    name: str
    environment: str
    api_key: str
    created_at: datetime


class EventCreate(BaseModel):
    event_id: UUID
    service: str = Field(min_length=1, max_length=120)
    environment: str = Field(min_length=1, max_length=50)

    severity: Literal["debug", "info", "warning", "error", "critical"] = "error"

    message: str = Field(min_length=1, max_length=10000)
    exception_type: str | None = Field(default=None, max_length=255)
    stack_trace: str | None = Field(default=None, max_length=50000)

    request_method: str | None = Field(default=None, max_length=10)
    request_path: str | None = Field(default=None, max_length=500)
    status_code: int | None = Field(default=None, ge=100, le=599)

    occurred_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


class EventAccepted(BaseModel):
    id: str
    event_id: UUID
    status: str
    received_at: datetime


class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    event_id: UUID
    project_id: str
    service: str
    environment: str
    severity: str
    message: str
    exception_type: str | None
    stack_trace: str | None
    request_method: str | None
    request_path: str | None
    status_code: int | None
    occurred_at: datetime
    received_at: datetime
