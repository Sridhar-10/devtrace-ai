
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Project
from app.schemas import ProjectCreate, ProjectCreated
from app.security import (
    generate_project_api_key,
    hash_api_key,
    verify_admin_key,
)

router = APIRouter(
    prefix="/projects",
    tags=["Projects"],
)


@router.post(
    "",
    response_model=ProjectCreated,
    dependencies=[Depends(verify_admin_key)],
)
def create_project(
    payload: ProjectCreate,
    db: Session = Depends(get_db),
):
    api_key = generate_project_api_key()

    project = Project(
        name=payload.name,
        environment=payload.environment,
        api_key_hash=hash_api_key(api_key),
    )

    db.add(project)
    db.commit()
    db.refresh(project)

    return ProjectCreated(
        id=project.id,
        name=project.name,
        environment=project.environment,
        api_key=api_key,
        created_at=project.created_at,
    )
