"""Portfolios: public read; each member edits their own; admins edit any."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import Portfolio, User, get_db
from ..schemas import PortfolioIn, PortfolioOut
from ..security import admin_user, current_user

router = APIRouter(tags=["portfolios"])


def out(p: Portfolio) -> PortfolioOut:
    return PortfolioOut(slug=p.slug, published=p.published, updated_at=p.updated_at, data=p.data or {})


def save(p: Portfolio, body: PortfolioIn, db: Session) -> PortfolioOut:
    if body.slug and body.slug != p.slug:
        if db.scalar(select(Portfolio).where(Portfolio.slug == body.slug, Portfolio.id != p.id)):
            raise HTTPException(status.HTTP_409_CONFLICT, "that portfolio address is taken")
        p.slug = body.slug
    if body.published is not None:
        p.published = body.published
    p.data = body.data.model_dump()
    db.commit()
    db.refresh(p)
    return out(p)


# ---------- public ----------
@router.get("/api/portfolios", response_model=list[PortfolioOut])
def list_public(db: Session = Depends(get_db)):
    rows = db.scalars(select(Portfolio).join(User).where(Portfolio.published.is_(True), User.is_active.is_(True)).order_by(Portfolio.id))
    return [out(p) for p in rows]


@router.get("/api/portfolios/{slug}", response_model=PortfolioOut)
def get_public(slug: str, db: Session = Depends(get_db)):
    p = db.scalar(select(Portfolio).join(User).where(Portfolio.slug == slug, Portfolio.published.is_(True), User.is_active.is_(True)))
    if not p:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "no such portfolio")
    return out(p)


# ---------- my own ----------
@router.get("/api/me/portfolio", response_model=PortfolioOut)
def get_mine(user: User = Depends(current_user)):
    if not user.portfolio:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "this account has no portfolio")
    return out(user.portfolio)


@router.put("/api/me/portfolio", response_model=PortfolioOut)
def save_mine(body: PortfolioIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if not user.portfolio:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "this account has no portfolio")
    return save(user.portfolio, body, db)


# ---------- admin: anyone's ----------
@router.get("/api/users/{user_id}/portfolio", response_model=PortfolioOut)
def get_any(user_id: int, _: User = Depends(admin_user), db: Session = Depends(get_db)):
    u = db.get(User, user_id)
    if not u or not u.portfolio:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "no portfolio for this user")
    return out(u.portfolio)


@router.put("/api/users/{user_id}/portfolio", response_model=PortfolioOut)
def save_any(user_id: int, body: PortfolioIn, _: User = Depends(admin_user), db: Session = Depends(get_db)):
    u = db.get(User, user_id)
    if not u:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "no such user")
    if not u.portfolio:
        if not body.slug:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "pick a portfolio address (slug)")
        u.portfolio = Portfolio(slug=body.slug, data={}, published=False)
        db.flush()
    return save(u.portfolio, body, db)
