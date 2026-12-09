"""Site settings the admin picks in the panel. For now: which projects
ride the orbit at the top of the works page (at most six)."""
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

from ..db import Setting, User, get_db
from ..schemas import SLUG
from ..security import admin_user

router = APIRouter(tags=["settings"])

ORBIT = "works-orbit"
ORBIT_MAX = 6


class OrbitIn(BaseModel):
    slugs: list[str] = Field(min_length=1, max_length=ORBIT_MAX)

    @field_validator("slugs")
    @classmethod
    def check(cls, v: list[str]) -> list[str]:
        out: list[str] = []
        for s in v:
            s = s.strip().lower()
            if not SLUG.match(s):
                raise ValueError(f"not a project address: {s!r}")
            if s not in out:
                out.append(s)
        return out


class OrbitOut(BaseModel):
    slugs: list[str] | None  # None: the site's built-in choice


@router.get("/api/settings/works-orbit", response_model=OrbitOut)
def get_orbit(db: Session = Depends(get_db)):
    row = db.get(Setting, ORBIT)
    return OrbitOut(slugs=(row.value or {}).get("slugs") if row else None)


@router.put("/api/admin/settings/works-orbit", response_model=OrbitOut)
def set_orbit(body: OrbitIn, _: User = Depends(admin_user), db: Session = Depends(get_db)):
    row = db.get(Setting, ORBIT) or Setting(key=ORBIT)
    row.value = {"slugs": body.slugs}
    db.add(row)
    db.commit()
    return OrbitOut(slugs=body.slugs)


@router.delete("/api/admin/settings/works-orbit", response_model=OrbitOut)
def reset_orbit(_: User = Depends(admin_user), db: Session = Depends(get_db)):
    row = db.get(Setting, ORBIT)
    if row:
        db.delete(row)
        db.commit()
    return OrbitOut(slugs=None)
