
import hashlib
import hmac
import os
import secrets

from dotenv import load_dotenv
from fastapi import Header, HTTPException, status
from sqlalchemy.orm import Session

from app.models import Project

load_dotenv()


def generate_project_api_key() -> str:
    return f"dt_live_{secrets.token_urlsafe(32)}"


def hash_api_key(api_key: str) -> str:
    return hashlib.sha256(api_key.encode("utf-8")).hexdigest()


def verify_admin_key(
    x_admin_key: str | None = Header(default=None),
):
    expected_key = os.getenv("DEVTRACE_ADMIN_KEY")

    if not expected_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Admin key is not configured",
        )

    if not x_admin_key or not hmac.compare_digest(
        x_admin_key,
        expected_key,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin API key",
        )


def get_project_from_api_key(
    db: Session,
    api_key: str | None,
) -> Project:
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Project API key is required",
        )

    project = (
        db.query(Project)
        .filter(Project.api_key_hash == hash_api_key(api_key))
        .first()
    )

    if not project:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid project API key",
        )

    return project
