"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  api,
  faNum,
  GROUP_LABEL,
  toInput,
  type AdminProject,
} from "@/components/admin/api";

export default function ProjectsPage() {
  const [items, setItems] = useState<AdminProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setItems(await api<AdminProject[]>("/api/admin/projects"));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // fetch on mount; state is only set once the request resolves
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const move = async (index: number, dir: -1 | 1) => {
    const j = index + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[index], next[j]] = [next[j], next[index]];
    setItems(next);
    try {
      setItems(
        await api<AdminProject[]>("/api/admin/projects/reorder", {
          method: "POST",
          json: { ids: next.map((p) => p.id) },
        }),
      );
    } catch (e) {
      setError((e as Error).message);
      load();
    }
  };

  const togglePublish = async (p: AdminProject) => {
    try {
      const updated = await api<AdminProject>(`/api/admin/projects/${p.id}`, {
        method: "PUT",
        json: { ...toInput(p), published: !p.published },
      });
      setItems((xs) => xs.map((x) => (x.id === p.id ? updated : x)));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const remove = async (p: AdminProject) => {
    if (!confirm(`پروژه «${p.name.fa || p.name.en}» برای همیشه حذف شود؟`))
      return;
    try {
      await api(`/api/admin/projects/${p.id}`, { method: "DELETE" });
      setItems((xs) => xs.filter((x) => x.id !== p.id));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="adm-page">
      <header className="adm-head">
        <div>
          <h1>پروژه‌ها</h1>
          <p className="adm-muted">
            نمونه‌کارهای سایت. ترتیب این فهرست همان ترتیب نمایش در سایت است؛
            تغییرات حداکثر تا ۳۰ ثانیه بعد در سایت دیده می‌شوند.
          </p>
        </div>
        <Link href="/admin/projects/new" className="adm-btn adm-btn--primary">
          + پروژه جدید
        </Link>
      </header>

      {error && <p className="adm-error">{error}</p>}
      {loading ? (
        <p className="adm-empty">در حال بارگذاری…</p>
      ) : !items.length ? (
        <p className="adm-empty">هنوز پروژه‌ای ثبت نشده.</p>
      ) : (
        <ul className="adm-projects">
          {items.map((p, i) => (
            <li
              key={p.id}
              className={`adm-proj${p.published ? "" : " is-draft"}`}
            >
              <span className="adm-proj__idx">{faNum(i + 1)}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.cover.src} alt="" className="adm-proj__thumb" />
              <div className="adm-proj__info">
                <b>
                  <span className="adm-swatch" style={{ background: p.tint }} />
                  {p.name.fa || p.name.en}
                  <span className="adm-muted"> · {p.name.en}</span>
                </b>
                <span className="adm-muted">
                  {GROUP_LABEL[p.group]} · /works/{p.slug}
                </span>
              </div>
              <button
                className={`adm-pill${p.published ? " is-on" : ""}`}
                onClick={() => togglePublish(p)}
                title="تغییر وضعیت انتشار"
              >
                {p.published ? "منتشر شده" : "پیش‌نویس"}
              </button>
              <div className="adm-proj__actions">
                <button
                  className="adm-icon-btn"
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                  title="بالاتر"
                >
                  ↑
                </button>
                <button
                  className="adm-icon-btn"
                  disabled={i === items.length - 1}
                  onClick={() => move(i, 1)}
                  title="پایین‌تر"
                >
                  ↓
                </button>
                {p.published && (
                  <a
                    className="adm-btn adm-btn--sm"
                    href={`/works/${p.slug}`}
                    target="_blank"
                  >
                    مشاهده
                  </a>
                )}
                <Link
                  className="adm-btn adm-btn--sm"
                  href={`/admin/projects/${p.id}`}
                >
                  ویرایش
                </Link>
                <button
                  className="adm-btn adm-btn--danger adm-btn--sm"
                  onClick={() => remove(p)}
                >
                  حذف
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
