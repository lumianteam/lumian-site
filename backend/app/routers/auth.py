from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Admin
from ..schemas import LoginIn, MeOut, PasswordChangeIn, TokenOut
from ..security import create_token, current_admin, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=TokenOut)
def login(body: LoginIn, db: Session = Depends(get_db)) -> TokenOut:
    admin = db.scalar(select(Admin).where(Admin.username == body.username.strip()))
    if admin is None or not verify_password(body.password, admin.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid username or password")
    return TokenOut(access_token=create_token(admin.username), username=admin.username)


@router.get("/me", response_model=MeOut)
def me(admin: Admin = Depends(current_admin)) -> MeOut:
    return MeOut(username=admin.username)


@router.post("/password", status_code=204)
def change_password(
    body: PasswordChangeIn,
    admin: Admin = Depends(current_admin),
    db: Session = Depends(get_db),
) -> None:
    if not verify_password(body.current_password, admin.password_hash):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Current password is wrong")
    admin.password_hash = hash_password(body.new_password)
    db.add(admin)
    db.commit()
