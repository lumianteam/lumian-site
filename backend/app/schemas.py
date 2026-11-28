import re
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

LeadStatus = Literal["new", "to_call", "contacted", "won", "lost"]
ProjectGroup = Literal["platforms", "commerce", "bots"]

_FA_DIGITS = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")
_SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def normalize_phone(raw: str) -> str:
    """Persian/Arabic digits → ASCII, strip spaces/dashes/parens, keep a leading +."""
    s = raw.translate(_FA_DIGITS).strip()
    digits = re.sub(r"\D", "", s)
    if s.startswith("+"):
        return "+" + digits
    if digits.startswith("00"):
        return "+" + digits[2:]
    return digits


# ---------------- auth ----------------
class LoginIn(BaseModel):
    username: str
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    username: str


class MeOut(BaseModel):
    username: str


class PasswordChangeIn(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)


# ---------------- leads ----------------
class LeadCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=6, max_length=32)
    message: str = Field(default="", max_length=2000)
    lang: Literal["en", "fa"] = "fa"
    source: str = Field(default="contact", max_length=64)
    # honeypot: real visitors never see / fill this field
    website: str = Field(default="", max_length=200)

    @field_validator("name")
    @classmethod
    def _name(cls, v: str) -> str:
        v = " ".join(v.split())
        if len(v) < 2:
            raise ValueError("name is too short")
        return v

    @field_validator("phone")
    @classmethod
    def _phone(cls, v: str) -> str:
        p = normalize_phone(v)
        digits = p.lstrip("+")
        if not 8 <= len(digits) <= 15:
            raise ValueError("invalid phone number")
        # Iranian mobile: 09xxxxxxxxx (11 digits)
        if digits.startswith("09") and not p.startswith("+") and len(digits) != 11:
            raise ValueError("invalid phone number")
        return p


class LeadCreated(BaseModel):
    ok: bool = True


class LeadUpdate(BaseModel):
    status: LeadStatus | None = None
    admin_note: str | None = Field(default=None, max_length=5000)
    name: str | None = Field(default=None, min_length=2, max_length=120)


class LeadOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    phone: str
    message: str
    status: LeadStatus
    admin_note: str
    lang: str
    source: str
    created_at: datetime
    updated_at: datetime
    contacted_at: datetime | None


class LeadList(BaseModel):
    items: list[LeadOut]
    total: int


class LeadStats(BaseModel):
    total: int
    by_status: dict[str, int]
    today: int


# ---------------- projects ----------------
class LocalizedText(BaseModel):
    en: str = ""
    fa: str = ""


class Image(BaseModel):
    src: str = Field(min_length=1)
    width: int = Field(gt=0)
    height: int = Field(gt=0)
    alt: LocalizedText = LocalizedText()


class Feature(BaseModel):
    title: LocalizedText
    description: LocalizedText


class ProjectBase(BaseModel):
    slug: str = Field(min_length=2, max_length=80)
    published: bool = True
    group: ProjectGroup = "platforms"
    tint: str = Field(default="#ffa63d", pattern=r"^#[0-9a-fA-F]{6}$")
    name: LocalizedText
    category: LocalizedText = LocalizedText()
    summary: LocalizedText = LocalizedText()
    overview: LocalizedText = LocalizedText()
    challenge: LocalizedText = LocalizedText()
    solution: LocalizedText = LocalizedText()
    services: list[LocalizedText] = []
    features: list[Feature] = []
    cover: Image
    gallery: list[Image] = []

    @field_validator("slug")
    @classmethod
    def _slug(cls, v: str) -> str:
        v = v.strip().lower()
        if not _SLUG_RE.match(v):
            raise ValueError("slug may only contain a-z, 0-9 and single dashes")
        return v


class ProjectIn(ProjectBase):
    sort_order: int | None = None


class ProjectOut(ProjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    sort_order: int
    created_at: datetime
    updated_at: datetime


class ReorderIn(BaseModel):
    ids: list[int]


class UploadOut(BaseModel):
    src: str
    width: int
    height: int
