
from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Event
from app.schemas import EventAccepted, EventCreate, EventResponse
from app.security import get_project_from_api_key

router = APIRouter(
    prefix="/events",
    tags=["Events"],
)


@router.post(
    "/ingest",
    response_model=EventAccepted,
    status_code=status.HTTP_202_ACCEPTED,
)
def ingest_event(
    payload: EventCreate,
    x_project_key: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    project = get_project_from_api_key(db, x_project_key)

    existing_event = (
        db.query(Event)
        .filter(
            Event.project_id == project.id,
            Event.event_id == str(payload.event_id),
        )
        .first()
    )

    if existing_event:
        return EventAccepted(
            id=existing_event.id,
            event_id=payload.event_id,
            status="duplicate",
            received_at=existing_event.received_at,
        )

    event = Event(
        event_id=str(payload.event_id),
        project_id=project.id,
        service=payload.service,
        environment=payload.environment,
        severity=payload.severity,
        message=payload.message,
        exception_type=payload.exception_type,
        stack_trace=payload.stack_trace,
        request_method=payload.request_method,
        request_path=payload.request_path,
        status_code=payload.status_code,
        occurred_at=payload.occurred_at,
        received_at=datetime.now(timezone.utc),
    )

    try:
        db.add(event)
        db.commit()
        db.refresh(event)
    except IntegrityError:
        db.rollback()

        existing_event = (
            db.query(Event)
            .filter(
                Event.project_id == project.id,
                Event.event_id == str(payload.event_id),
            )
            .first()
        )

        if existing_event:
            return EventAccepted(
                id=existing_event.id,
                event_id=payload.event_id,
                status="duplicate",
                received_at=existing_event.received_at,
            )

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unable to store duplicate event",
        )

    return EventAccepted(
        id=event.id,
        event_id=payload.event_id,
        status="accepted",
        received_at=event.received_at,
    )


@router.get(
    "",
    response_model=list[EventResponse],
)
def list_events(
    x_project_key: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    project = get_project_from_api_key(db, x_project_key)

    return (
        db.query(Event)
        .filter(Event.project_id == project.id)
        .order_by(Event.received_at.desc())
        .limit(100)
        .all()
    )
