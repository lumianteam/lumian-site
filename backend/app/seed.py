"""Create the tables, the admin account and one account per team member
(with the portfolio the site shows today). Safe to run again: existing
accounts are left alone.

    python -m app.seed            (from backend/)

New passwords are printed once and written to data/initial-passwords.txt
(git-ignored) — share them, then ask everyone to change theirs."""
import json
import secrets

from sqlalchemy import select

from .config import BASE_DIR, settings
from .db import Portfolio, SessionLocal, User, init_db
from .schemas import PortfolioData
from .security import hash_password


def _password() -> str:
    return secrets.token_urlsafe(12)


def main() -> None:
    init_db()
    created: list[tuple[str, str, str]] = []
    with SessionLocal() as db:
        if not db.scalar(select(User).where(User.username == settings.admin_username)):
            pw = settings.admin_password or _password()
            db.add(User(username=settings.admin_username, password_hash=hash_password(pw), role="admin"))
            created.append((settings.admin_username, "admin", pw if not settings.admin_password else "(from ADMIN_PASSWORD)"))

        team = json.loads((BASE_DIR / "seed" / "team.json").read_text(encoding="utf-8"))
        for t in team:
            if db.scalar(select(User).where(User.username == t["username"])):
                continue
            pw = _password()
            user = User(username=t["username"], password_hash=hash_password(pw), role="member")
            db.add(user)
            db.flush()
            data = PortfolioData.model_validate(t["data"]).model_dump()
            db.add(Portfolio(user_id=user.id, slug=t["slug"], data=data, published=True))
            created.append((t["username"], "member", pw))
        db.commit()

    if not created:
        print("nothing to do — all accounts already exist")
        return
    out = BASE_DIR / "data" / "initial-passwords.txt"
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("a", encoding="utf-8") as f:
        for username, role, pw in created:
            line = f"{role:7} {username:12} {pw}"
            print(line)
            f.write(line + "\n")
    print(f"\npasswords also saved to {out} — change them after the first sign-in")


if __name__ == "__main__":
    main()
