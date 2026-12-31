"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { projectTitle } from "@/lib/seo";
import { useFeedback, useUnsaved } from "./feedback";
import { Empty, Field, ImageUpload, LField, ListEditor, Loading, PanelHead, Problem, SaveBar, Text, Toggle, errText } from "./fields";
import Icon from "./Icon";
import OrbitPicker from "./OrbitPicker";
import SerpPreview from "./SerpPreview";
import { emptyL, emptyProject, when, type Feature, type L, type Project, type ProjectData } from "./types";

type Draft = { id: number | null; slug: string; published: boolean; sort: number; data: ProjectData };
const blank = (): Draft => ({ id: null, slug: "", published: true, sort: 0, data: emptyProject() });

/* Projects the admin adds — they show up on the works page and get a page
   of their own at /works/<slug>. */
export default function ProjectsPanel({ token, create }: { token: string; create?: boolean }) {
  const { toast, ask } = useFeedback();
  const [list, setList] = useState<Project[] | null>(null);
  const [err, setErr] = useState("");
  const [draft, setDraft] = useState<Draft | null>(() => (create ? blank() : null));

  const load = useCallback(async () => {
    try {
      setList(await api<Project[]>("/api/admin/projects", { token }));
      setErr("");
    } catch (e) {
      setErr(errText(e));
    }
  }, [token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on open
    load();
  }, [load]);

  const remove = async (p: Project) => {
    if (!(await ask({ title: `پروژه‌ی «${p.data.name.fa || p.slug}» حذف شود؟`, body: "صفحه‌ی این پروژه از سایت برداشته می‌شود و برگشتی ندارد. اگر فقط می‌خواهید دیده نشود، آن را پیش‌نویس کنید.", ok: "حذف پروژه", danger: true }))) return;
    try {
      await api(`/api/admin/projects/${p.id}`, { method: "DELETE", token });
      setList((l) => l?.filter((x) => x.id !== p.id) ?? null);
      toast("پروژه حذف شد");
    } catch (e) {
      toast(errText(e), "err");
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
      <PanelHead
        title="پروژه‌ها"
        tools={
          <button type="button" className="rd-btn rd-btn--primary rd-btn--sm" onClick={() => setDraft(blank())}>
            <Icon name="plus" />
            پروژه‌ی جدید
          </button>
        }
      >
        پروژه‌هایی که اینجا می‌سازید در صفحه‌ی نمونه‌کارها دیده می‌شوند و هر کدام صفحه‌ی خودش را دارد.
      </PanelHead>

      {err && <Problem text={err} retry={load} />}
      {list === null && !err && <Loading rows={3} />}
      {list?.length === 0 && <Empty title="هنوز پروژه‌ای از پنل اضافه نشده">پروژه‌های فعلی سایت سر جایشان هستند. پروژه‌ی تازه را با دکمه‌ی بالا بسازید.</Empty>}

      {!!list?.length && (
        <div className="adm-projects">
          {list.map((p) => (
            <article key={p.id} className={`adm-project${p.published ? "" : " is-off"}`}>
              <div className="adm-project__cover" style={{ background: p.data.theme.tint }}>
                {p.data.cover.src ? (
                  // eslint-disable-next-line @next/next/no-img-element -- uploaded image, preview only
                  <img src={p.data.cover.src} alt="" />
                ) : (
                  <Icon name="image" />
                )}
                <span className={`adm-badge ${p.published ? "is-won" : "is-lost"}`}>{p.published ? "منتشر شده" : "پیش‌نویس"}</span>
              </div>
              <div className="adm-project__body">
                <b>{p.data.name.fa || p.data.name.en || p.slug}</b>
                <span>{p.data.category.fa || "بدون دسته"}</span>
                <small>آخرین تغییر: {when(p.updated_at)}</small>
              </div>
              <div className="adm-row">
                <button type="button" className="adm-mini" onClick={() => setDraft({ id: p.id, slug: p.slug, published: p.published, sort: p.sort, data: p.data })}>
                  <Icon name="edit" />
                  ویرایش
                </button>
                {p.published && (
                  <a className="adm-mini" href={`/works/${p.slug}`} target="_blank" rel="noreferrer">
                    <Icon name="eye" />
                    دیدن
                  </a>
                )}
                <button type="button" className="adm-icon is-danger" onClick={() => remove(p)} aria-label={`حذف ${p.data.name.fa || p.slug}`} title="حذف">
                  <Icon name="trash" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <OrbitPicker token={token} projects={list} />
    </section>
  );
}

function ProjectForm({ token, draft, onClose }: { token: string; draft: Draft; onClose: () => void }) {
  const { toast, leave } = useFeedback();
  const [p, setP] = useState(draft);
  const [saved, setSaved] = useState(draft);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const dirty = JSON.stringify(p) !== JSON.stringify(saved);
  useUnsaved(dirty);
  const d = p.data;
  const set = (patch: Partial<ProjectData>) => setP({ ...p, data: { ...d, ...patch } });
  const theme = (k: keyof ProjectData["theme"], v: string) => set({ theme: { ...d.theme, [k]: v } });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const body = { slug: p.slug.trim(), published: p.published, sort: p.sort, data: { ...d, url: d.url?.trim() || null } };
    try {
      const r = p.id
        ? await api<Project>(`/api/admin/projects/${p.id}`, { method: "PATCH", token, json: body })
        : await api<Project>("/api/admin/projects", { method: "POST", token, json: body });
      const next = { id: r.id, slug: r.slug, published: r.published, sort: r.sort, data: r.data };
      setP(next);
      setSaved(next);
      toast(r.published ? "ذخیره شد؛ تا نیم دقیقه‌ی دیگر روی سایت می‌آید" : "پیش‌نویس ذخیره شد");
    } catch (err) {
      setError(errText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="adm-panel is-wide" onSubmit={save}>
      <PanelHead
        title={p.id ? d.name.fa || p.slug : "پروژه‌ی جدید"}
        back={{ label: "پروژه‌ها", go: async () => (await leave()) && onClose() }}
        tools={
          <>
            {saved.id && saved.published && (
              <a className="adm-mini" href={`/works/${saved.slug}`} target="_blank" rel="noreferrer">
                <Icon name="eye" />
                دیدن صفحه
              </a>
            )}
            <Toggle checked={p.published} onChange={(published) => setP({ ...p, published })} label={p.published ? "منتشر شده" : "پیش‌نویس"} />
          </>
        }
      />

      <div className="adm-editor">
        <div className="adm-editor__main">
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
            <LField label="خلاصه" value={d.summary} onChange={(summary) => set({ summary })} multiline rows={2} hint="یک یا دو جمله. نسخه‌ی فارسی همان توضیحی است که گوگل زیر عنوان نشان می‌دهد." />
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

        </div>
        <aside className="adm-editor__side">
          <SerpPreview title={projectTitle(d.name, d.category)} description={d.summary.fa} path={`/works/${p.slug || "…"}`} />
        </aside>
      </div>

      <SaveBar saving={saving} dirty={dirty} error={error} label={p.id ? "ذخیره‌ی تغییرات" : "ساخت پروژه"} />
    </form>
  );
}
