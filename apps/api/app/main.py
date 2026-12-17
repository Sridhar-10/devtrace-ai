
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.database import Base, engine
from app import models
from app.routes import events, projects


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Development convenience only.
    # Use Alembic migrations for production schema changes.
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="DevTrace AI API",
    description="AI-powered production incident investigation platform",
    version="0.2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projects.router)
app.include_router(events.router)


@app.get("/", tags=["General"])
async def root():
    return {
        "message": "Welcome to DevTrace AI API",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health_check():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    return {
        "status": "healthy",
        "service": "devtrace-ai-api",
        "database": "connected",
        "version": "0.2.0",
    }
