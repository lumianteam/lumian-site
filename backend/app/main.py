import json
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import func, select

from .config import BASE_DIR, get_settings
from .db import Base, SessionLocal, engine
from .models import Admin, Project
from .routers import auth, leads, projects, uploads
from .schemas import ProjectIn
from .security import hash_password

log = logging.getLogger("lumian")
settings = get_settings()
SEED_FILE = BASE_DIR / "seed" / "projects.json"


def bootstrap() -> None:
    """Create tables, the first admin, and seed the portfolio on an empty database."""
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        if db.scalar(select(func.count()).select_from(Admin)) == 0:
            db.add(Admin(username=settings.admin_username, password_hash=hash_password(settings.admin_password)))
            log.warning("Created admin user %r from ADMIN_USERNAME / ADMIN_PASSWORD", settings.admin_username)
        if db.scalar(select(func.count()).select_from(Project)) == 0 and SEED_FILE.exists():
            for i, raw in enumerate(json.loads(SEED_FILE.read_text(encoding="utf-8"))):
                body = ProjectIn.model_validate(raw)
                p = Project(**body.model_dump(exclude={"sort_order"}))
                p.sort_order = raw.get("sort_order", i)
                db.add(p)
            log.warning("Seeded portfolio projects from %s", SEED_FILE.name)
        db.commit()


@asynccontextmanager
async def lifespan(_: FastAPI):
    bootstrap()
    yield


app = FastAPI(title="sudo studio API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(leads.public)
app.include_router(leads.admin)
app.include_router(projects.public)
app.include_router(projects.admin)
app.include_router(uploads.router)

settings.upload_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")


@app.get("/api/health", tags=["meta"])
def health() -> dict[str, str]:
    return {"status": "ok"}
