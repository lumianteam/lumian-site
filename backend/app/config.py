"""Settings, read from the environment (and backend/.env when present)."""
import os
import secrets
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


def _load_dotenv() -> None:
    env = BASE_DIR / ".env"
    if not env.exists():
        return
    for line in env.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


_load_dotenv()


class Settings:
    secret_key: str = os.environ.get("SECRET_KEY") or ""
    database_url: str = os.environ.get("DATABASE_URL", f"sqlite:///{BASE_DIR / 'data' / 'sudo.db'}")
    cors_origins: list[str] = [o.strip() for o in os.environ.get("CORS_ORIGINS", "http://localhost:3000").split(",") if o.strip()]
    admin_username: str = os.environ.get("ADMIN_USERNAME", "admin")
    admin_password: str = os.environ.get("ADMIN_PASSWORD", "")
    token_hours: int = int(os.environ.get("TOKEN_HOURS", "72"))
    upload_dir: Path = Path(os.environ.get("UPLOAD_DIR", str(BASE_DIR / "uploads"))).resolve()
    public_url: str = os.environ.get("PUBLIC_URL", "http://localhost:8000").rstrip("/")


settings = Settings()

if not settings.secret_key:
    # dev only: a key per process means tokens stop working after a restart
    settings.secret_key = secrets.token_urlsafe(48)
    print("[sudo-api] SECRET_KEY is not set — using a temporary one (set it in backend/.env)")

if settings.database_url.startswith("sqlite:///./"):
    settings.database_url = f"sqlite:///{BASE_DIR / settings.database_url.removeprefix('sqlite:///./')}"
