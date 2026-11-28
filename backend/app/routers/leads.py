import csv
import io
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import StreamingResponse
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..db import get_db
from ..models import Lead
from ..schemas import LeadCreate, LeadCreated, LeadList, LeadOut, LeadStats, LeadStatus, LeadUpdate
from ..security import current_admin

public = APIRouter(prefix="/api/leads", tags=["leads"])
admin = APIRouter(prefix="/api/admin/leads", tags=["admin: leads"], dependencies=[Depends(current_admin)])

_hits: dict[str, deque[float]] = defaultdict(deque)


def _client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.client.host if request.client else ""


def _rate_limited(ip: str) -> bool:
    s = get_settings()
    now = time.monotonic()
    q = _hits[ip]
    while q and now - q[0] > s.lead_rate_window_sec:
        q.popleft()
    if len(q) >= s.lead_rate_limit:
        return True
    q.append(now)
    return False


# ---------------- public: the contact form ----------------
@public.post("", response_model=LeadCreated, status_code=201)
def create_lead(body: LeadCreate, request: Request, db: Session = Depends(get_db)) -> LeadCreated:
    if body.website:  # honeypot filled → a bot; pretend it worked
        return LeadCreated()
    ip = _client_ip(request)
    if _rate_limited(ip):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many requests, try again later")
    lead = Lead(
        name=body.name,
        phone=body.phone,
        message=body.message.strip(),
        lang=body.lang,
        source=body.source,
        ip=ip,
    )
    db.add(lead)
    db.commit()
    return LeadCreated()


# ---------------- admin ----------------
def _filtered(status_: LeadStatus | None, q: str | None, open_: bool = False):
    stmt = select(Lead)
    if open_:  # still waiting for a call
        stmt = stmt.where(Lead.status.in_(("new", "to_call")))
    if status_:
        stmt = stmt.where(Lead.status == status_)
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(or_(Lead.name.ilike(like), Lead.phone.ilike(like), Lead.message.ilike(like)))
    return stmt


@admin.get("", response_model=LeadList)
def list_leads(
    status_: LeadStatus | None = Query(default=None, alias="status"),
    q: str | None = None,
    open_: bool = Query(default=False, alias="open"),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> LeadList:
    stmt = _filtered(status_, q, open_)
    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    items = db.scalars(stmt.order_by(Lead.created_at.desc()).limit(limit).offset(offset)).all()
    return LeadList(items=[LeadOut.model_validate(i) for i in items], total=total)


@admin.get("/stats", response_model=LeadStats)
def lead_stats(db: Session = Depends(get_db)) -> LeadStats:
    rows = db.execute(select(Lead.status, func.count()).group_by(Lead.status)).all()
    by_status = {"new": 0, "to_call": 0, "contacted": 0, "won": 0, "lost": 0}
    by_status.update({s: c for s, c in rows})
    since = datetime.now(timezone.utc) - timedelta(hours=24)
    today = db.scalar(select(func.count()).select_from(Lead).where(Lead.created_at >= since)) or 0
    return LeadStats(total=sum(by_status.values()), by_status=by_status, today=today)


@admin.get("/export.csv")
def export_csv(
    status_: LeadStatus | None = Query(default=None, alias="status"),
    q: str | None = None,
    open_: bool = Query(default=False, alias="open"),
    db: Session = Depends(get_db),
) -> StreamingResponse:
    items = db.scalars(_filtered(status_, q, open_).order_by(Lead.created_at.desc())).all()
    buf = io.StringIO()
    buf.write("﻿")  # BOM so Excel reads Persian correctly
    w = csv.writer(buf)
    w.writerow(["id", "name", "phone", "status", "message", "admin_note", "created_at", "contacted_at"])
    for i in items:
        w.writerow([i.id, i.name, i.phone, i.status, i.message, i.admin_note, i.created_at.isoformat(),
                    i.contacted_at.isoformat() if i.contacted_at else ""])
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="leads.csv"'},
    )


@admin.get("/{lead_id}", response_model=LeadOut)
def get_lead(lead_id: int, db: Session = Depends(get_db)) -> Lead:
    lead = db.get(Lead, lead_id)
    if lead is None:
        raise HTTPException(404, "Lead not found")
    return lead


@admin.patch("/{lead_id}", response_model=LeadOut)
def update_lead(lead_id: int, body: LeadUpdate, db: Session = Depends(get_db)) -> Lead:
    lead = db.get(Lead, lead_id)
    if lead is None:
        raise HTTPException(404, "Lead not found")
    if body.status is not None:
        lead.status = body.status
        if body.status in ("contacted", "won", "lost") and lead.contacted_at is None:
            lead.contacted_at = datetime.now(timezone.utc)
    if body.admin_note is not None:
        lead.admin_note = body.admin_note
    if body.name is not None:
        lead.name = body.name
    db.commit()
    db.refresh(lead)
    return lead


@admin.delete("/{lead_id}", status_code=204)
def delete_lead(lead_id: int, db: Session = Depends(get_db)) -> None:
    lead = db.get(Lead, lead_id)
    if lead is None:
        raise HTTPException(404, "Lead not found")
    db.delete(lead)
    db.commit()
