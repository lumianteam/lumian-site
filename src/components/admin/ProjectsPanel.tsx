"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Field, ImageUpload, LField, ListEditor, SaveBar, Text, Toggle, errText } from "./fields";
import OrbitPicker from "./OrbitPicker";
import { emptyL, emptyProject, when, type Feature, type L, type Project, type ProjectData } from "./types";

type Draft = { id: number | null; slug: string; published: boolean; sort: number; data: ProjectData };

/* Projects the admin adds — they show up on the works page and get a page
   of their own at /works/<slug>. */
export default function ProjectsPanel({ token }: { token: string }) {
  const [list, setList] = useState<Project[] | null>(null);
  const [err, setErr] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);

  const load = useCallback(async () => {
    try {
      setList(await api<Project[]>("/api/admin/projects", { token }));
    } catch (e) {
      setErr(errText(e));
    }
  }, [token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on open
    load();
  }, [load]);

  const remove = async (p: Project) => {
    if (!confirm(`پروژه‌ی «${p.data.name.fa || p.slug}» برای همیشه حذف شود؟`)) return;
    try {
      await api(`/api/admin/projects/${p.id}`, { method: "DELETE", token });
      setList((l) => l?.filter((x) => x.id !== p.id) ?? null);
    } catch (e) {
      alert(errText(e));
    }
  };

  if (draft) {
    return (
      <ProjectForm
        token={token}
        draft={draft}
        onClose={() => {
          setDraft(null);
          load();
        }}
      />
    );
  }

  return (
    <section className="adm-panel">
      <header className="adm-panel__head">
        <div>
          <h2>پروژه‌ها</h2>
          <p>پروژه‌هایی که اینجا تعریف می‌کنید در صفحه‌ی نمونه‌کارها و بخش «همه‌ی پروژه‌ها» نمایش داده می‌شوند.</p>
        </div>
        <button type="button" className="rd-btn rd-btn--primary rd-btn--sm" onClick={() => setDraft({ id: null, slug: "", published: true, sort: 0, data: emptyProject() })}>
          + پروژه‌ی جدید
        </button>
      </header>

      <OrbitPicker token={token} projects={list} />

      {err && <p className="adm-status is-err">{err}</p>}
      {list === null && !err && <p className="adm-empty">در حال بارگذاری…</p>}
      {list?.length === 0 && <p className="adm-empty">هنوز پروژه‌ای از اینجا تعریف نشده. پروژه‌های فعلی سایت سر جایشان هستند؛ پروژه‌های تازه را اینجا اضافه کنید.</p>}

      <div className="adm-projects">
        {list?.map((p) => (
          <article key={p.id} className={`adm-project${p.published ? "" : " is-off"}`}>
            <div className="adm-project__cover" style={{ background: p.data.theme.tint }}>
              {p.data.cover.src && (
                // eslint-disable-next-line @next/next/no-img-element -- uploaded image, preview only
                <img src={p.data.cover.src} alt="" />
              )}
            </div>
            <div className="adm-project__body">
              <b>{p.data.name.fa || p.data.name.en || p.slug}</b>
              <span>{p.data.category.fa}</span>
              <span className="adm-project__meta">
                {p.published ? "منتشر شده" : "پیش‌نویس"} · {when(p.updated_at)}
              </span>
            </div>
            <div className="adm-row">
              <button type="button" className="adm-mini" onClick={() => setDraft({ id: p.id, slug: p.slug, published: p.published, sort: p.sort, data: p.data })}>
                ویرایش
              </button>
              {p.published && (
                <a className="adm-mini" href={`/works/${p.slug}`} target="_blank" rel="noreferrer">
                  مشاهده
                </a>
              )}
              <button type="button" className="adm-mini is-danger" onClick={() => remove(p)}>
                حذف
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProjectForm({ token, draft, onClose }: { token: string; draft: Draft; onClose: () => void }) {
  const [p, setP] = useState(draft);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const d = p.data;
  const set = (patch: Partial<ProjectData>) => {
    setP({ ...p, data: { ...d, ...patch } });
    setMsg("");
  };
  const theme = (k: keyof ProjectData["theme"], v: string) => set({ theme: { ...d.theme, [k]: v } });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const body = { slug: p.slug.trim(), published: p.published, sort: p.sort, data: { ...d, url: d.url?.trim() || null } };
    try {
      const saved = p.id
        ? await api<Project>(`/api/admin/projects/${p.id}`, { method: "PATCH", token, json: body })
        : await api<Project>("/api/admin/projects", { method: "POST", token, json: body });
      setP({ id: saved.id, slug: saved.slug, published: saved.published, sort: saved.sort, data: saved.data });
      setMsg("ذخیره شد");
    } catch (err) {
      setError(errText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="adm-panel" onSubmit={save}>
      <header className="adm-panel__head">
        <div>
          <button type="button" className="adm-back" onClick={onClose}>
            → بازگشت به پروژه‌ها
          </button>
          <h2>{p.id ? `ویرایش «${d.name.fa || p.slug}»` : "پروژه‌ی جدید"}</h2>
          <p>بعد از ذخیره، صفحه‌ی پروژه در /works/{p.slug || "…"} ساخته می‌شود.</p>
        </div>
        <Toggle checked={p.published} onChange={(published) => setP({ ...p, published })} label={p.published ? "منتشر شده" : "پیش‌نویس"} />
      </header>

      <fieldset className="adm-card adm-grid">
        <legend>مشخصات</legend>
        <Field label="آدرس (slug)" hint="حروف کوچک انگلیسی و خط تیره — مثلاً green-shop">
          <Text value={p.slug} onChange={(slug) => setP({ ...p, slug })} dir="ltr" required />
        </Field>
        <Field label="ترتیب نمایش" hint="عدد کوچک‌تر = جلوتر">
          <Text value={String(p.sort)} onChange={(v) => setP({ ...p, sort: Number(v.replace(/\D/g, "")) || 0 })} dir="ltr" />
        </Field>
        <LField label="نام پروژه" value={d.name} onChange={(name) => set({ name })} />
        <LField label="دسته" value={d.category} onChange={(category) => set({ category })} hint="مثلاً «فروشگاه اینترنتی»" />
        <LField label="خلاصه (یک خط)" value={d.summary} onChange={(summary) => set({ summary })} multiline rows={2} />
        <LField label="شرح کامل" value={d.overview} onChange={(overview) => set({ overview })} multiline rows={5} />
        <Field label="آدرس سایت" wide>
          <Text value={d.url} onChange={(url) => set({ url })} dir="ltr" placeholder="https://" />
        </Field>
      </fieldset>

      <fieldset className="adm-card adm-grid">
        <legend>تصاویر</legend>
        <ImageUpload label="کاور (دسکتاپ)" aspect={16 / 10} token={token} value={d.cover.src} onChange={(src) => set({ cover: { ...d.cover, src: src ?? "" } })} onSize={(width, height) => setP((cur) => ({ ...cur, data: { ...cur.data, cover: { ...cur.data.cover, width, height } } }))} />
        <ImageUpload label="نمای موبایل" aspect={750 / 1624} token={token} value={d.mobile} onChange={(mobile) => set({ mobile })} />
        <LField label="متن جایگزین کاور" value={d.cover.alt} onChange={(alt) => set({ cover: { ...d.cover, alt } })} />
      </fieldset>

      <fieldset className="adm-card adm-grid">
        <legend>خدمات و ویژگی‌ها</legend>
        <ListEditor<L> label="خدمات انجام‌شده" items={d.services} onChange={(services) => set({ services })} make={emptyL} render={(s, put) => <LField label="خدمت" value={s} onChange={put} />} />
        <ListEditor<Feature>
          label="ویژگی‌ها"
          items={d.features}
          onChange={(features) => set({ features })}
          make={() => ({ title: emptyL(), description: emptyL() })}
          render={(f, put) => (
            <div className="adm-grid">
              <LField label="عنوان" value={f.title} onChange={(title) => put({ ...f, title })} />
              <LField label="توضیح" value={f.description} onChange={(description) => put({ ...f, description })} multiline rows={2} />
            </div>
          )}
        />
      </fieldset>

      <fieldset className="adm-card adm-grid">
        <legend>رنگ‌های صفحه‌ی پروژه</legend>
        {(
          [
            ["accent", "رنگ اصلی"],
            ["second", "رنگ دوم"],
            ["tint", "پس‌زمینه‌ی روشن"],
            ["deep", "پس‌زمینه‌ی تیره"],
            ["onAccent", "متن روی رنگ اصلی"],
          ] as const
        ).map(([k, label]) => (
          <Field key={k} label={label}>
            <span className="adm-color">
              <input type="color" value={d.theme[k]} onChange={(e) => theme(k, e.target.value)} />
              <Text value={d.theme[k]} onChange={(v) => theme(k, v)} dir="ltr" />
            </span>
          </Field>
        ))}
      </fieldset>

      <SaveBar saving={saving} msg={msg} error={error} label={p.id ? "ذخیره‌ی تغییرات" : "ساخت پروژه"} />
    </form>
  );
}
