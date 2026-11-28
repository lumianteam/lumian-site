from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Project
from ..schemas import ProjectIn, ProjectOut, ReorderIn
from ..security import current_admin

public = APIRouter(prefix="/api/projects", tags=["projects"])
admin = APIRouter(prefix="/api/admin/projects", tags=["admin: projects"], dependencies=[Depends(current_admin)])

_ORDER = (Project.sort_order.asc(), Project.id.asc())


# ---------------- public ----------------
@public.get("", response_model=list[ProjectOut])
def list_published(db: Session = Depends(get_db)) -> list[Project]:
    return list(db.scalars(select(Project).where(Project.published.is_(True)).order_by(*_ORDER)))


@public.get("/{slug}", response_model=ProjectOut)
def get_published(slug: str, db: Session = Depends(get_db)) -> Project:
    p = db.scalar(select(Project).where(Project.slug == slug, Project.published.is_(True)))
    if p is None:
        raise HTTPException(404, "Project not found")
    return p


# ---------------- admin ----------------
def _apply(p: Project, body: ProjectIn) -> None:
    data = body.model_dump(exclude={"sort_order"})
    for k, v in data.items():
        setattr(p, k, v)
    if body.sort_order is not None:
        p.sort_order = body.sort_order


def _slug_taken(db: Session, slug: str, exclude_id: int | None = None) -> bool:
    stmt = select(Project.id).where(Project.slug == slug)
    if exclude_id is not None:
        stmt = stmt.where(Project.id != exclude_id)
    return db.scalar(stmt) is not None


@admin.get("", response_model=list[ProjectOut])
def list_all(db: Session = Depends(get_db)) -> list[Project]:
    return list(db.scalars(select(Project).order_by(*_ORDER)))


@admin.post("", response_model=ProjectOut, status_code=201)
def create_project(body: ProjectIn, db: Session = Depends(get_db)) -> Project:
    if _slug_taken(db, body.slug):
        raise HTTPException(status.HTTP_409_CONFLICT, "A project with this slug already exists")
    p = Project()
    _apply(p, body)
    if body.sort_order is None:
        p.sort_order = (db.scalar(select(func.max(Project.sort_order))) or 0) + 1
    db.add(p)
    db.commit()
    db.refresh(p)
    return p


@admin.post("/reorder", response_model=list[ProjectOut])
def reorder(body: ReorderIn, db: Session = Depends(get_db)) -> list[Project]:
    projects = {p.id: p for p in db.scalars(select(Project))}
    for i, pid in enumerate(body.ids):
        if pid in projects:
            projects[pid].sort_order = i
    db.commit()
    return list(db.scalars(select(Project).order_by(*_ORDER)))


@admin.get("/{project_id}", response_model=ProjectOut)
def get_project(project_id: int, db: Session = Depends(get_db)) -> Project:
    p = db.get(Project, project_id)
    if p is None:
        raise HTTPException(404, "Project not found")
    return p


@admin.put("/{project_id}", response_model=ProjectOut)
def update_project(project_id: int, body: ProjectIn, db: Session = Depends(get_db)) -> Project:
    p = db.get(Project, project_id)
    if p is None:
        raise HTTPException(404, "Project not found")
    if _slug_taken(db, body.slug, exclude_id=project_id):
        raise HTTPException(status.HTTP_409_CONFLICT, "A project with this slug already exists")
    _apply(p, body)
    db.commit()
    db.refresh(p)
    return p


@admin.delete("/{project_id}", status_code=204)
def delete_project(project_id: int, db: Session = Depends(get_db)) -> None:
    p = db.get(Project, project_id)
    if p is None:
        raise HTTPException(404, "Project not found")
    db.delete(p)
    db.commit()
