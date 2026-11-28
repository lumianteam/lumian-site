import os
import tempfile
from pathlib import Path

_tmp = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{Path(_tmp, 'test.db').as_posix()}"
os.environ["UPLOAD_DIR"] = str(Path(_tmp, "uploads"))
os.environ["ADMIN_USERNAME"] = "admin"
os.environ["ADMIN_PASSWORD"] = "test-pass-123"
os.environ["SECRET_KEY"] = "test-secret-that-is-long-enough-for-hs256!"
os.environ["LEAD_RATE_LIMIT"] = "3"

import io  # noqa: E402

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from PIL import Image  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture(scope="module")
def auth(client):
    r = client.post("/api/auth/login", json={"username": "admin", "password": "test-pass-123"})
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_login_rejects_bad_password(client):
    assert client.post("/api/auth/login", json={"username": "admin", "password": "nope"}).status_code == 401


def test_admin_routes_need_token(client):
    assert client.get("/api/admin/leads").status_code == 401
    assert client.get("/api/admin/projects").status_code == 401


def test_seeded_projects_are_public(client):
    r = client.get("/api/projects")
    assert r.status_code == 200
    slugs = [p["slug"] for p in r.json()]
    assert slugs[0] == "vakilvakil" and len(slugs) == 7
    assert client.get("/api/projects/atrak").json()["name"]["fa"]


def test_lead_flow(client, auth):
    r = client.post("/api/leads", json={"name": "  علی   رضایی ", "phone": "۰۹۱۲ ۳۴۵ ۶۷۸۹"},
                    headers={"x-forwarded-for": "1.1.1.1"})
    assert r.status_code == 201, r.text
    leads = client.get("/api/admin/leads", headers=auth).json()
    lead = leads["items"][0]
    assert lead["name"] == "علی رضایی" and lead["phone"] == "09123456789" and lead["status"] == "new"

    r = client.patch(f"/api/admin/leads/{lead['id']}", json={"status": "contacted", "admin_note": "call back Sat"},
                     headers=auth)
    assert r.json()["status"] == "contacted" and r.json()["contacted_at"]
    # timestamps must carry a timezone so browsers don't read UTC as local time
    assert r.json()["created_at"].endswith(("+00:00", "Z"))
    stats = client.get("/api/admin/leads/stats", headers=auth).json()
    assert stats["by_status"]["contacted"] == 1
    csv = client.get("/api/admin/leads/export.csv", headers=auth)
    assert "09123456789" in csv.text


def test_lead_validation_and_honeypot(client, auth):
    h = {"x-forwarded-for": "2.2.2.2"}
    assert client.post("/api/leads", json={"name": "A B", "phone": "0912"}, headers=h).status_code == 422
    before = client.get("/api/admin/leads", headers=auth).json()["total"]
    r = client.post("/api/leads", json={"name": "Bot", "phone": "09120000000", "website": "x"}, headers=h)
    assert r.status_code == 201
    assert client.get("/api/admin/leads", headers=auth).json()["total"] == before


def test_lead_rate_limit(client):
    h = {"x-forwarded-for": "3.3.3.3"}
    codes = [client.post("/api/leads", json={"name": "Sara", "phone": "+44 7700 900123"}, headers=h).status_code
             for _ in range(4)]
    assert codes == [201, 201, 201, 429]


def test_project_crud_and_upload(client, auth):
    buf = io.BytesIO()
    Image.new("RGB", (40, 20), "orange").save(buf, "PNG")
    up = client.post("/api/admin/uploads", files={"file": ("a.png", buf.getvalue(), "image/png")}, headers=auth)
    assert up.status_code == 201, up.text
    img = up.json()
    assert img["width"] == 40 and img["height"] == 20
    assert client.get(img["src"]).status_code == 200

    body = {"slug": "new-shop", "name": {"en": "New Shop", "fa": "فروشگاه"}, "group": "commerce",
            "cover": {**img, "alt": {"en": "cover", "fa": "کاور"}}, "published": False}
    r = client.post("/api/admin/projects", json=body, headers=auth)
    assert r.status_code == 201, r.text
    pid = r.json()["id"]
    assert client.post("/api/admin/projects", json=body, headers=auth).status_code == 409
    assert client.get("/api/projects/new-shop").status_code == 404  # unpublished

    r = client.put(f"/api/admin/projects/{pid}", json={**body, "published": True}, headers=auth)
    assert r.status_code == 200
    assert client.get("/api/projects/new-shop").status_code == 200

    ids = [p["id"] for p in client.get("/api/admin/projects", headers=auth).json()]
    reordered = client.post("/api/admin/projects/reorder", json={"ids": [pid] + [i for i in ids if i != pid]},
                            headers=auth).json()
    assert reordered[0]["id"] == pid

    assert client.delete(f"/api/admin/projects/{pid}", headers=auth).status_code == 204
    assert client.get("/api/projects/new-shop").status_code == 404


def test_bad_slug_and_upload_rejected(client, auth):
    body = {"slug": "Bad Slug!", "name": {"en": "x", "fa": "x"},
            "cover": {"src": "/a.png", "width": 1, "height": 1}}
    assert client.post("/api/admin/projects", json=body, headers=auth).status_code == 422
    r = client.post("/api/admin/uploads", files={"file": ("a.png", b"not an image", "image/png")}, headers=auth)
    assert r.status_code == 400
