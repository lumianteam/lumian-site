"""Customer requests from the contact page, and their follow-up."""
import time
from collections import defaultdict, deque

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..db import Lead, Portfolio, Project, User, get_db
from ..schemas import LeadIn, LeadOut, LeadPatch
from ..security import admin_user

router = APIRouter(tags=["leads"])

# a small in-memory brake: at most 5 requests per address per 10 minutes
_WINDOW, _MAX = 600, 5
_hits: dict[str, deque] = defaultdict(deque)


def _throttle(ip: str) -> None:
    t = time.monotonic()
    q = _hits[ip]
    while q and t - q[0] > _WINDOW:
        q.popleft()
    if len(q) >= _MAX:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "too many requests — try again in a few minutes")
    q.append(t)


@router.post("/api/leads", status_code=201)
def create(body: LeadIn, request: Request, db: Session = Depends(get_db)):
    if body.website:  # a bot filled the hidden field: pretend it worked
        return {"ok": True}
    _throttle(request.client.host if request.client else "?")
    lead = Lead(
        name=body.name.strip(),
        contact=body.contact.strip(),
        needs=[n.strip()[:60] for n in body.needs if n.strip()],
        timeline=(body.timeline or "").strip() or None,
        message=body.message.strip(),
        lang=body.lang,
    )
    db.add(lead)
    db.commit()
    return {"ok": True, "id": lead.id}


@router.get("/api/leads", response_model=list[LeadOut])
def list_leads(status_: str | None = Query(None, alias="status"), _: User = Depends(admin_user), db: Session = Depends(get_db)):
    q = select(Lead).order_by(Lead.created_at.desc())
    if status_:
        q = q.where(Lead.status == status_)
    return list(db.scalars(q))


@router.patch("/api/leads/{lead_id}", response_model=LeadOut)
def update(lead_id: int, body: LeadPatch, _: User = Depends(admin_user), db: Session = Depends(get_db)):
    lead = db.get(Lead, lead_id)
    if not lead:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "no such request")
    if body.status:
        lead.status = body.status
    if body.note is not None:
        lead.note = body.note
    db.commit()
    db.refresh(lead)
    return lead


@router.delete("/api/leads/{lead_id}", status_code=204)
def delete(lead_id: int, _: User = Depends(admin_user), db: Session = Depends(get_db)):
    lead = db.get(Lead, lead_id)
    if not lead:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "no such request")
    db.delete(lead)
    db.commit()


@router.get("/api/admin/stats")
def stats(_: User = Depends(admin_user), db: Session = Depends(get_db)):
    by_status = dict(db.execute(select(Lead.status, func.count()).group_by(Lead.status)).all())
    return {
        "users": db.scalar(select(func.count()).select_from(User)) or 0,
        "portfolios": db.scalar(select(func.count()).select_from(Portfolio)) or 0,
        "projects": db.scalar(select(func.count()).select_from(Project)) or 0,
        "leads": sum(by_status.values()),
        "leads_by_status": by_status,
    }
