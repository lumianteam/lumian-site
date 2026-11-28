# sudo studio — backend (FastAPI)

Backend for the site: the "request a call" form (leads), the portfolio projects, and the admin panel login.

- **Stack:** FastAPI · SQLAlchemy 2 · SQLite (any SQLAlchemy URL works) · JWT
- **Admin panel:** lives in the Next.js app at `/admin` (Persian, RTL)
- The browser never talks to this server directly: Next.js proxies `/api/*` and `/uploads/*` to it (see `next.config.ts`).

## Run locally

```powershell
cd backend
copy .env.example .env   # then set SECRET_KEY and ADMIN_PASSWORD
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

On first start it creates the tables, creates the admin from `ADMIN_USERNAME` / `ADMIN_PASSWORD` (only if no admin exists yet), and seeds the 7 portfolio projects from `seed/projects.json`.

Then run the site (`npm run dev` in the repo root) and open http://localhost:3000/admin.
API docs: http://127.0.0.1:8000/docs

Tests: `uv run pytest`

## API

| Method | Path | Auth | What |
|---|---|---|---|
| POST | `/api/leads` | — | contact form: `{name, phone, lang?, message?}` (rate-limited per IP, honeypot field `website`) |
| GET | `/api/projects` · `/api/projects/{slug}` | — | published projects, in display order |
| POST | `/api/auth/login` | — | `{username, password}` → `{access_token}` |
| GET | `/api/auth/me` · POST `/api/auth/password` | admin | current admin · change password |
| GET | `/api/admin/leads?status=&open=&q=&limit=&offset=` | admin | leads inbox |
| GET | `/api/admin/leads/stats` · `/api/admin/leads/export.csv` | admin | counts · CSV export |
| PATCH / DELETE | `/api/admin/leads/{id}` | admin | `{status, admin_note}` |
| GET / POST | `/api/admin/projects` | admin | all projects (incl. drafts) · create |
| GET / PUT / DELETE | `/api/admin/projects/{id}` | admin | read · update · delete |
| POST | `/api/admin/projects/reorder` | admin | `{ids: [...]}` in the new order |
| POST | `/api/admin/uploads` | admin | multipart `file` → `{src, width, height}` |

Lead statuses: `new` → `to_call` → `contacted` → `won` / `lost`.

## Deploy notes

- Set a long random `SECRET_KEY` and a strong `ADMIN_PASSWORD` in `.env`.
- Set `BACKEND_URL` for the Next.js app if the API isn't at `http://127.0.0.1:8000`.
- Persist and back up `data/` (the SQLite DB) and `uploads/` (project images).
- Run with e.g. `uv run uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 2` behind the same server as Next.js.
