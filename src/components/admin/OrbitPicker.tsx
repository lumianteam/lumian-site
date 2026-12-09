"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { portfolioProjects } from "@/data/portfolio";
import { errText } from "./fields";
import type { Project } from "./types";

const MAX = 6;
const fa = (n: number) => n.toLocaleString("fa-IR");

type Choice = { slug: string; name: string; thumb: string };

/* Which projects ride the orbit at the top of the works page: up to six,
   in the order they're picked. Built-in projects and the panel's published
   ones can both be chosen. */
export default function OrbitPicker({ token, projects }: { token: string; projects: Project[] | null }) {
  const [picked, setPicked] = useState<string[] | null>(null);
  const [custom, setCustom] = useState(false); // false: the site's built-in orbit
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let on = true;
    api<{ slugs: string[] | null }>("/api/settings/works-orbit")
      .then((r) => {
        if (!on) return;
        setCustom(!!r.slugs);
        setPicked(r.slugs ?? ["buddy", "tennisor", "tog-academy", "vakilvakil", "discant", "pet-online"]);
      })
      .catch((e) => on && setError(errText(e)));
    return () => {
      on = false;
    };
  }, []);

  const choices: Choice[] = [
    ...portfolioProjects.map((p) => ({ slug: p.slug, name: p.name.fa, thumb: p.shot.thumb })),
    ...(projects ?? []).filter((p) => p.published && p.data.cover.src && !portfolioProjects.some((b) => b.slug === p.slug)).map((p) => ({ slug: p.slug, name: p.data.name.fa || p.slug, thumb: p.data.cover.src })),
  ];

  const toggle = (slug: string) => {
    if (!picked) return;
    setMsg("");
    setError("");
    if (picked.includes(slug)) setPicked(picked.filter((s) => s !== slug));
    else if (picked.length < MAX) setPicked([...picked, slug]);
    else setError(`حداکثر ${fa(MAX)} پروژه — اول یکی را بردارید.`);
  };

  const save = async () => {
    if (!picked?.length) return setError("دست‌کم یک پروژه انتخاب کنید.");
    setSaving(true);
    setError("");
    try {
      const r = await api<{ slugs: string[] }>("/api/admin/settings/works-orbit", { method: "PUT", token, json: { slugs: picked } });
      setPicked(r.slugs);
      setCustom(true);
      setMsg("ذخیره شد — تا نیم دقیقه‌ی دیگر روی سایت می‌آید");
    } catch (e) {
      setError(errText(e));
    } finally {
      setSaving(false);
    }
  };

  const reset = async () => {
    setSaving(true);
    setError("");
    try {
      await api("/api/admin/settings/works-orbit", { method: "DELETE", token });
      setCustom(false);
      setPicked(["buddy", "tennisor", "tog-academy", "vakilvakil", "discant", "pet-online"]);
      setMsg("به حالت پیش‌فرض سایت برگشت");
    } catch (e) {
      setError(errText(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="adm-card adm-orbit">
      <div className="adm-orbit__head">
        <div>
          <h3 className="adm-card__title">مدار بالای صفحه‌ی نمونه‌کارها</h3>
          <p className="adm-field__hint">
            پروژه‌هایی که دور تیتر می‌چرخند — حداکثر {fa(MAX)} تا، به همان ترتیبی که انتخاب می‌کنید.
            {!custom && " الان حالت پیش‌فرض سایت نمایش داده می‌شود."}
          </p>
        </div>
        <span className={`adm-orbit__count${picked && picked.length >= MAX ? " is-full" : ""}`}>
          {fa(picked?.length ?? 0)} از {fa(MAX)}
        </span>
      </div>

      {picked === null && !error && <p className="adm-empty">در حال بارگذاری…</p>}
      {picked && (
        <div className="adm-orbit__grid">
          {choices.map((c) => {
            const n = picked.indexOf(c.slug);
            return (
              <button key={c.slug} type="button" className={`adm-orbit__item${n >= 0 ? " is-on" : ""}`} aria-pressed={n >= 0} onClick={() => toggle(c.slug)} disabled={n < 0 && picked.length >= MAX}>
                <span className="adm-orbit__thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element -- small preview */}
                  <img src={c.thumb} alt="" loading="lazy" />
                  {n >= 0 && <b>{fa(n + 1)}</b>}
                </span>
                <span className="adm-orbit__name">{c.name}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="adm-row">
        <button type="button" className="rd-btn rd-btn--primary rd-btn--sm" onClick={save} disabled={saving || !picked?.length}>
          {saving ? "در حال ذخیره…" : "ذخیره‌ی مدار"}
        </button>
        {custom && (
          <button type="button" className="adm-mini is-ghost" onClick={reset} disabled={saving}>
            برگشت به پیش‌فرض
          </button>
        )}
        {error ? (
          <span className="adm-status is-err" role="alert">
            {error}
          </span>
        ) : msg ? (
          <span className="adm-status is-ok" role="status">
            ✓ {msg}
          </span>
        ) : null}
      </div>
    </div>
  );
}
