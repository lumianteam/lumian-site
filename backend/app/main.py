"""sudo studio API — run with:  uvicorn app.main:app --reload  (from backend/)."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import settings
from .db import init_db
from .routers import auth, leads, portfolios, projects, settings as site_settings, uploads, users

app = FastAPI(title="sudo studio API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

init_db()
settings.upload_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

for r in (auth, users, portfolios, projects, leads, uploads, site_settings):
    app.include_router(r.router)


@app.get("/api/health")
def health():
    return {"ok": True}
