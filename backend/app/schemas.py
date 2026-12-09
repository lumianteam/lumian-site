"""Request/response shapes. Portfolio and project bodies mirror the site's
TypeScript types (src/data/portfolios.ts, src/data/portfolio.ts) so the
frontend can render API data as-is."""
import re
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


class L(BaseModel):
    """A bilingual string."""

    fa: str = ""
    en: str = ""


def _slug(v: str) -> str:
    v = v.strip().lower()
    if not SLUG.match(v) or len(v) > 80:
        raise ValueError("use lowercase letters, numbers and dashes (e.g. sara-ahmadi)")
    return v


# ---------- auth / users ----------
class LoginIn(BaseModel):
    username: str = Field(min_length=1, max_length=64)
    password: str = Field(min_length=1, max_length=200)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    role: str
    is_active: bool
    created_at: datetime
    last_login: datetime | None = None
    slug: str | None = None
    name: L | None = None


class TokenOut(BaseModel):
    token: str
    user: UserOut


class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=64, pattern=r"^[a-zA-Z0-9_.-]+$")
    password: str = Field(min_length=8, max_length=200)
    role: Literal["admin", "member"] = "member"
    slug: str | None = None  # portfolio URL for members: /team/<slug>
    name: L = L()

    @field_validator("slug")
    @classmethod
    def check_slug(cls, v: str | None) -> str | None:
        return _slug(v) if v else v


class UserPatch(BaseModel):
    role: Literal["admin", "member"] | None = None
    is_active: bool | None = None
    password: str | None = Field(default=None, min_length=8, max_length=200)


class PasswordChange(BaseModel):
    current: str
    new: str = Field(min_length=8, max_length=200)


# ---------- portfolios ----------
class Member(BaseModel):
    name: L = L()
    role: L = L()
    bio: L = L()
    initials: str = Field(default="", max_length=4)
    accent: str = "#139ba9"
    number: str = Field(default="000", max_length=6)
    avatar: str | None = None


class Skill(BaseModel):
    group: L = L()
    items: list[str] = []


class Job(BaseModel):
    period: str = ""
    title: L = L()
    place: L = L()
    note: L = L()


class TermLine(BaseModel):
    label: L | None = None
    value: L = L()


class Terminal(BaseModel):
    command: str = Field(default="cat now.md", max_length=80)
    lines: list[TermLine] = []


class Links(BaseModel):
    """An ID or a full link per app (the site builds the address)."""

    telegram: str | None = Field(default=None, max_length=200)
    instagram: str | None = Field(default=None, max_length=200)
    linkedin: str | None = Field(default=None, max_length=200)
    github: str | None = Field(default=None, max_length=200)
    x: str | None = Field(default=None, max_length=200)
    dribbble: str | None = Field(default=None, max_length=200)
    behance: str | None = Field(default=None, max_length=200)
    youtube: str | None = Field(default=None, max_length=200)
    whatsapp: str | None = Field(default=None, max_length=200)
    email: str | None = Field(default=None, max_length=200)
    website: str | None = Field(default=None, max_length=200)


class PortfolioData(BaseModel):
    """Everything a portfolio page shows (frontend: Portfolio & { member })."""

    model_config = ConfigDict(extra="ignore")

    member: Member = Member()
    photo: str | None = None
    headline: L = L()
    about: L = L()
    location: L = L()
    since: str = ""
    available: bool = True
    pillars: list[L] = Field(default_factory=lambda: [L(), L(), L()])
    links: Links = Links()
    skills: list[Skill] = []
    tools: list[str] = []
    experience: list[Job] = []
    terminal: Terminal = Terminal()
    quote: L = L()

    @field_validator("pillars")
    @classmethod
    def three(cls, v: list[L]) -> list[L]:
        return (v + [L(), L(), L()])[:3]


class PortfolioIn(BaseModel):
    slug: str | None = None
    published: bool | None = None
    data: PortfolioData

    @field_validator("slug")
    @classmethod
    def check_slug(cls, v: str | None) -> str | None:
        return _slug(v) if v else v


class PortfolioOut(BaseModel):
    slug: str
    published: bool
    updated_at: datetime
    data: PortfolioData


# ---------- projects ----------
class Cover(BaseModel):
    src: str = ""
    width: int = 1440
    height: int = 900
    alt: L = L()


class Feature(BaseModel):
    title: L = L()
    description: L = L()


class Theme(BaseModel):
    accent: str = "#139ba9"
    second: str = "#e3f6f6"
    tint: str = "#e3f6f6"
    deep: str = "#131c1b"
    onAccent: str = "#ffffff"


class ProjectData(BaseModel):
    model_config = ConfigDict(extra="ignore")

    name: L = L()
    category: L = L()
    summary: L = L()
    overview: L = L()
    url: str | None = None
    services: list[L] = []
    features: list[Feature] = []
    cover: Cover = Cover()
    mobile: str | None = None
    theme: Theme = Theme()


class ProjectIn(BaseModel):
    slug: str
    published: bool = True
    sort: int = 0
    data: ProjectData

    @field_validator("slug")
    @classmethod
    def check_slug(cls, v: str) -> str:
        return _slug(v)


class ProjectPatch(BaseModel):
    slug: str | None = None
    published: bool | None = None
    sort: int | None = None
    data: ProjectData | None = None

    @field_validator("slug")
    @classmethod
    def check_slug(cls, v: str | None) -> str | None:
        return _slug(v) if v else v


class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    published: bool
    sort: int
    created_at: datetime
    updated_at: datetime
    data: ProjectData


# ---------- leads ----------
LeadStatus = Literal["new", "contacted", "in_progress", "won", "lost"]


class LeadIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    contact: str = Field(min_length=3, max_length=160)
    needs: list[str] = Field(default=[], max_length=12)
    timeline: str | None = Field(default=None, max_length=80)
    message: str = Field(min_length=1, max_length=4000)
    lang: Literal["fa", "en"] = "fa"
    website: str = ""  # honeypot: real visitors leave it empty


class LeadPatch(BaseModel):
    status: LeadStatus | None = None
    note: str | None = Field(default=None, max_length=4000)


class LeadOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    contact: str
    needs: list[str]
    timeline: str | None
    message: str
    lang: str
    status: str
    note: str
    created_at: datetime
    updated_at: datetime
