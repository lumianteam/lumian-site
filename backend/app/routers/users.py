"""Admin: manage team accounts. A member gets a portfolio (/team/<slug>)."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import Portfolio, User, get_db
from ..schemas import L, Member, PortfolioData, UserCreate, UserOut, UserPatch
from ..security import admin_user, hash_password

router = APIRouter(prefix="/api/users", tags=["users"])


def user_out(u: User) -> UserOut:
    out = UserOut.model_validate(u)
    if u.portfolio:
        out.slug = u.portfolio.slug
        name = (u.portfolio.data or {}).get("member", {}).get("name")
        out.name = L(**name) if isinstance(name, dict) else None
    return out


@router.get("", response_model=list[UserOut])
def list_users(_: User = Depends(admin_user), db: Session = Depends(get_db)):
    return [user_out(u) for u in db.scalars(select(User).order_by(User.created_at))]


@router.post("", response_model=UserOut, status_code=201)
def create_user(body: UserCreate, _: User = Depends(admin_user), db: Session = Depends(get_db)):
    if db.scalar(select(User).where(User.username == body.username)):
        raise HTTPException(status.HTTP_409_CONFLICT, "that username is taken")
    user = User(username=body.username, password_hash=hash_password(body.password), role=body.role)
    db.add(user)
    db.flush()
    if body.role == "member":
        slug = body.slug or body.username.lower().replace("_", "-").replace(".", "-")
        if db.scalar(select(Portfolio).where(Portfolio.slug == slug)):
            raise HTTPException(status.HTTP_409_CONFLICT, "that portfolio address is taken")
        initials = "".join(w[0] for w in (body.name.en or body.username).split()[:2]).upper()
        data = PortfolioData(member=Member(name=body.name, initials=initials))
        db.add(Portfolio(user_id=user.id, slug=slug, data=data.model_dump(), published=False))
    db.commit()
    db.refresh(user)
    return user_out(user)


@router.patch("/{user_id}", response_model=UserOut)
def update_user(user_id: int, body: UserPatch, me: User = Depends(admin_user), db: Session = Depends(get_db)):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "no such user")
    if user.id == me.id and (body.role == "member" or body.is_active is False):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "you can't demote or disable yourself")
    if body.role:
        user.role = body.role
    if body.is_active is not None:
        user.is_active = body.is_active
    if body.password:
        user.password_hash = hash_password(body.password)
    db.commit()
    db.refresh(user)
    return user_out(user)


@router.delete("/{user_id}", status_code=204)
def delete_user(user_id: int, me: User = Depends(admin_user), db: Session = Depends(get_db)):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "no such user")
    if user.id == me.id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "you can't delete yourself")
    db.delete(user)
    db.commit()
