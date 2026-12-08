"""Projects added from the dashboard (the original ones live in the site's code)."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import Project, User, get_db
from ..schemas import ProjectIn, ProjectOut, ProjectPatch
from ..security import admin_user

router = APIRouter(tags=["projects"])


@router.get("/api/projects", response_model=list[ProjectOut])
def list_public(db: Session = Depends(get_db)):
    return list(db.scalars(select(Project).where(Project.published.is_(True)).order_by(Project.sort, Project.id)))


@router.get("/api/projects/{slug}", response_model=ProjectOut)
def get_public(slug: str, db: Session = Depends(get_db)):
    p = db.scalar(select(Project).where(Project.slug == slug, Project.published.is_(True)))
    if not p:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "no such project")
    return p


@router.get("/api/admin/projects", response_model=list[ProjectOut])
def list_all(_: User = Depends(admin_user), db: Session = Depends(get_db)):
    return list(db.scalars(select(Project).order_by(Project.sort, Project.id)))


@router.post("/api/admin/projects", response_model=ProjectOut, status_code=201)
def create(body: ProjectIn, _: User = Depends(admin_user), db: Session = Depends(get_db)):
    if db.scalar(select(Project).where(Project.slug == body.slug)):
        raise HTTPException(status.HTTP_409_CONFLICT, "a project with that address exists")
    p = Project(slug=body.slug, published=body.published, sort=body.sort, data=body.data.model_dump())
    db.add(p)
    db.commit()
    db.refresh(p)
    return p


@router.patch("/api/admin/projects/{pid}", response_model=ProjectOut)
def update(pid: int, body: ProjectPatch, _: User = Depends(admin_user), db: Session = Depends(get_db)):
    p = db.get(Project, pid)
    if not p:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "no such project")
    if body.slug and body.slug != p.slug:
        if db.scalar(select(Project).where(Project.slug == body.slug)):
            raise HTTPException(status.HTTP_409_CONFLICT, "a project with that address exists")
        p.slug = body.slug
    if body.published is not None:
        p.published = body.published
    if body.sort is not None:
        p.sort = body.sort
    if body.data is not None:
        p.data = body.data.model_dump()
    db.commit()
    db.refresh(p)
    return p


@router.delete("/api/admin/projects/{pid}", status_code=204)
def delete(pid: int, _: User = Depends(admin_user), db: Session = Depends(get_db)):
    p = db.get(Project, pid)
    if not p:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "no such project")
    db.delete(p)
    db.commit()
