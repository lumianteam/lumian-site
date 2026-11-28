from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=BASE_DIR / ".env", extra="ignore")

    database_url: str = "sqlite:///./data/lumian.db"
    secret_key: str = "dev-secret-change-me"
    admin_username: str = "admin"
    admin_password: str = "change-me"
    cors_origins: str = "http://localhost:3000"
    token_expire_minutes: int = 720
    upload_dir: Path = BASE_DIR / "uploads"
    max_upload_mb: int = 8
    # contact form: max submissions per IP inside the window
    lead_rate_limit: int = 5
    lead_rate_window_sec: int = 600

    @property
    def cors_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
