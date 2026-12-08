# sudo studio API

The site's backend: FastAPI + SQLite. It holds:

- **Accounts.** There's one admin. Every team member signs in with their own username and password.
- **Portfolios.** Each member edits and saves their own; the site shows it at `/team/<slug>`.
- **Projects.** The admin adds them; they appear on the works page, each with a page at `/works/<slug>`.
- **Customer requests (leads).** These come from the form on `/contact`, and the admin follows them up in the panel.

The panel lives at **`/login`** on the site. Nothing on the site links to it.

## Run it locally

```bash
cd backend
uv venv && uv pip install -r requirements.txt   # or: python -m venv .venv && .venv/bin/pip install -r requirements.txt
cp .env.example .env                            # then set SECRET_KEY to a long random string
.venv/bin/python -m app.seed                    # creates the tables, the admin and one account per team member
.venv/bin/uvicorn app.main:app --reload --port 8000
```

- **Seed passwords.** The seed prints the new passwords once. It also saves them to `data/initial-passwords.txt`, which is git-ignored. Hand them out, then ask everyone to change theirs: in the panel, go to «حساب من». Running the seed again leaves existing accounts alone.
- **Frontend address.** The frontend talks to `http://localhost:8000` by default. To point it elsewhere, set `NEXT_PUBLIC_API_URL`, for example in `.env.local` at the repo root.
- **API docs.** Interactive docs are at http://localhost:8000/docs.

## What lives where

| | |
|---|---|
| `app/main.py` | the app: CORS, routers, `/uploads` static files |
| `app/config.py` | settings from `.env` |
| `app/db.py` | tables: users, portfolios, projects, leads |
| `app/security.py` | PBKDF2 password hashing, JWT sign-in tokens |
| `app/schemas.py` | request/response shapes (mirror the site's TypeScript types) |
| `app/routers/` | `auth`, `users` (admin), `portfolios`, `projects`, `leads`, `uploads` |
| `app/seed.py` | first accounts + today's portfolios (from `seed/team.json`) |
| `scripts/export-seed.mjs` | regenerates `seed/team.json` from `src/data/*.ts` (run from the repo root: `node backend/scripts/export-seed.mjs`) |
| `data/` | the SQLite file and initial passwords (git-ignored) |
| `uploads/` | uploaded images (git-ignored) |

## Endpoints

| Method & path | Who | What |
|---|---|---|
| `POST /api/auth/login` | anyone | username + password → token |
| `GET /api/auth/me` · `POST /api/auth/password` | signed in | who am I · change my password |
| `GET/PUT /api/me/portfolio` | signed in | my portfolio |
| `GET /api/portfolios` · `/api/portfolios/{slug}` | public | published portfolios |
| `GET /api/projects` · `/api/projects/{slug}` | public | published projects |
| `POST /api/leads` | public | the contact form (5 per 10 min per address; hidden `website` field traps bots) |
| `POST /api/uploads` | signed in | PNG/JPG/WebP up to 5 MB → `{url}` |
| `GET/POST /api/users` · `PATCH/DELETE /api/users/{id}` | admin | manage accounts |
| `GET/PUT /api/users/{id}/portfolio` | admin | edit anyone's portfolio |
| `GET/POST /api/admin/projects` · `PATCH/DELETE /api/admin/projects/{id}` | admin | manage projects |
| `GET /api/leads?status=` · `PATCH/DELETE /api/leads/{id}` | admin | follow up requests |
| `GET /api/admin/stats` | admin | dashboard numbers |

## How the site uses it

- **Contact form.** `/contact` posts to `/api/leads`.
- **Team pages.** `/team/<slug>` shows the saved portfolio. If the API is down or has no entry, it falls back to the one in `src/data/portfolios.ts`.
- **Works pages.** `/works` and `/works/<slug>` add the panel's published projects to the built-in ones, which are kept in `src/data/portfolio.ts`.
- **Refresh time.** Pages refresh their API data every 30 seconds.

## Before going live

- **Secret key.** Set a real `SECRET_KEY`. Anyone who knows it can forge sign-ins.
- **Addresses.** Set `CORS_ORIGINS` to the site's address, and `PUBLIC_URL` to the API's public address. Uploaded image links are built from `PUBLIC_URL`.
- **Process.** Run it behind HTTPS (e.g. nginx → `uvicorn app.main:app --workers 2`).
- **Backups.** Back up `data/` and `uploads/`.
- **Rate limit.** The limit is kept in memory, per process. With several workers, each worker counts separately.
