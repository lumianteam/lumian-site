"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import type { LocalizedText, PortfolioImage } from "@/data/portfolio";
import {
  api,
  GROUP_LABEL,
  uploadImage,
  type AdminProject,
  type ProjectInput,
} from "./api";

/* ---------------------------------------------------------------------------
   Create / edit a portfolio project. Every text has a Persian and an English
   version side by side; images upload to the backend and come back with
   their real size (next/image needs it).
--------------------------------------------------------------------------- */

const empty = (): LocalizedText => ({ en: "", fa: "" });

export function blankProject(): ProjectInput {
  return {
    slug: "",
    published: false,
    group: "platforms",
    tint: "#ffa63d",
    name: empty(),
    category: empty(),
    summary: empty(),
    overview: empty(),
    challenge: empty(),
    solution: empty(),
    services: [],
    features: [],
    cover: { src: "", width: 0, height: 0, alt: empty() },
    gallery: [],
  };
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function Bi({
  label,
  value,
  onChange,
  multiline = false,
  hint,
}: {
  label: string;
  value: LocalizedText;
  onChange: (v: LocalizedText) => void;
  multiline?: boolean;
  hint?: string;
}) {
  const Field = multiline ? "textarea" : "input";
  return (
    <div className="adm-bi">
      <div className="adm-bi__label">
        {label}
        {hint && <span className="adm-muted"> — {hint}</span>}
      </div>
      <div className="adm-bi__row">
        <Field
          className={`adm-input${multiline ? " adm-textarea" : ""}`}
          placeholder="فارسی"
          value={value.fa}
          rows={multiline ? 4 : undefined}
          onChange={(e) => onChange({ ...value, fa: e.target.value })}
        />
        <Field
          className={`adm-input${multiline ? " adm-textarea" : ""}`}
          dir="ltr"
          placeholder="English"
          value={value.en}
          rows={multiline ? 4 : undefined}
          onChange={(e) => onChange({ ...value, en: e.target.value })}
        />
      </div>
    </div>
  );
}

function ImageField({
  image,
  onChange,
  onRemove,
  label,
}: {
  image: PortfolioImage;
  onChange: (img: PortfolioImage) => void;
  onRemove?: () => void;
  label: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      const up = await uploadImage(file);
      onChange({ ...image, ...up });
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="adm-img">
      <button
        type="button"
        className="adm-img__drop"
        onClick={() => input.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files[0]);
        }}
        disabled={busy}
      >
        {image.src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.src} alt="" />
        ) : (
          <span>
            {busy ? "در حال آپلود…" : `${label} — کلیک یا رها کردن تصویر`}
          </span>
        )}
        {busy && image.src && (
          <span className="adm-img__busy">در حال آپلود…</span>
        )}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        hidden
        onChange={(e) => pick(e.target.files?.[0])}
      />
      <div className="adm-img__meta">
        {image.src && (
          <span className="adm-muted" dir="ltr">
            {image.width}×{image.height}
          </span>
        )}
        <div className="flex gap-2">
          {image.src && (
            <button
              type="button"
              className="adm-btn adm-btn--sm"
              onClick={() => input.current?.click()}
            >
              تعویض
            </button>
          )}
          {onRemove && (
            <button
              type="button"
              className="adm-btn adm-btn--danger adm-btn--sm"
              onClick={onRemove}
            >
              حذف
            </button>
          )}
        </div>
      </div>
      {err && <p className="adm-error">{err}</p>}
      <div className="adm-bi__row">
        <input
          className="adm-input"
          placeholder="متن جایگزین (فارسی)"
          value={image.alt.fa}
          onChange={(e) =>
            onChange({ ...image, alt: { ...image.alt, fa: e.target.value } })
          }
        />
        <input
          className="adm-input"
          dir="ltr"
          placeholder="Alt text (English)"
          value={image.alt.en}
          onChange={(e) =>
            onChange({ ...image, alt: { ...image.alt, en: e.target.value } })
          }
        />
      </div>
    </div>
  );
}

function move<T>(arr: T[], i: number, d: -1 | 1): T[] {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export default function ProjectForm({
  initial,
  id,
}: {
  initial: ProjectInput;
  id?: number;
}) {
  const router = useRouter();
  const [p, setP] = useState<ProjectInput>(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof ProjectInput>(k: K, v: ProjectInput[K]) => {
    setP((x) => ({ ...x, [k]: v }));
    setSaved(false);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!p.name.fa.trim() && !p.name.en.trim())
      return setError("نام پروژه را وارد کنید.");
    if (!p.slug) return setError("نشانی (slug) را وارد کنید.");
    if (!p.cover.src) return setError("تصویر کاور الزامی است.");
    setSaving(true);
    setError("");
    try {
      const body = { ...p, gallery: p.gallery.filter((g) => g.src) };
      if (id) {
        await api<AdminProject>(`/api/admin/projects/${id}`, {
          method: "PUT",
          json: body,
        });
        setSaved(true);
      } else {
        const created = await api<AdminProject>("/api/admin/projects", {
          method: "POST",
          json: body,
        });
        router.replace(`/admin/projects/${created.id}`);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="adm-page" onSubmit={submit}>
      <header className="adm-head adm-head--sticky">
        <div>
          <Link href="/admin/projects" className="adm-back">
            → بازگشت به پروژه‌ها
          </Link>
          <h1>
            {id ? p.name.fa || p.name.en || "ویرایش پروژه" : "پروژه جدید"}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {saved && <span className="adm-ok">ذخیره شد ✓</span>}
          {id && p.published && (
            <a className="adm-btn" href={`/works/${p.slug}`} target="_blank">
              مشاهده در سایت
            </a>
          )}
          <button className="adm-btn adm-btn--primary" disabled={saving}>
            {saving ? "در حال ذخیره…" : id ? "ذخیره تغییرات" : "ایجاد پروژه"}
          </button>
        </div>
      </header>
      {error && <p className="adm-error">{error}</p>}

      <section className="adm-card adm-section">
        <h2>اطلاعات اصلی</h2>
        <Bi
          label="نام پروژه"
          value={p.name}
          onChange={(v) => {
            set("name", v);
            if (!slugTouched) set("slug", slugify(v.en));
          }}
        />
        <div className="adm-grid4">
          <label className="adm-label">
            نشانی (slug)
            <input
              className="adm-input"
              dir="ltr"
              value={p.slug}
              placeholder="my-project"
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", slugify(e.target.value));
              }}
            />
          </label>
          <label className="adm-label">
            دسته‌بندی فیلتر
            <select
              className="adm-input adm-select"
              value={p.group}
              onChange={(e) =>
                set("group", e.target.value as ProjectInput["group"])
              }
            >
              {Object.entries(GROUP_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="adm-label">
            رنگ شاخص
            <span className="adm-color">
              <input
                type="color"
                value={p.tint}
                onChange={(e) => set("tint", e.target.value)}
              />
              <input
                className="adm-input"
                dir="ltr"
                value={p.tint}
                onChange={(e) => set("tint", e.target.value)}
              />
            </span>
          </label>
          <label className="adm-label adm-check">
            <input
              type="checkbox"
              checked={p.published}
              onChange={(e) => set("published", e.target.checked)}
            />
            منتشر در سایت
          </label>
        </div>
        <Bi
          label="حوزه / زیرعنوان"
          hint="مثلاً «فناوری حقوقی · رزرو»"
          value={p.category}
          onChange={(v) => set("category", v)}
        />
        <Bi
          label="خلاصه"
          hint="یک تا دو جمله، در کارت‌ها نمایش داده می‌شود"
          value={p.summary}
          onChange={(v) => set("summary", v)}
          multiline
        />
      </section>

      <section className="adm-card adm-section">
        <h2>تصویر کاور</h2>
        <ImageField
          label="کاور"
          image={p.cover}
          onChange={(img) => set("cover", img)}
        />
      </section>

      <section className="adm-card adm-section">
        <h2>داستان پروژه</h2>
        <Bi
          label="معرفی"
          value={p.overview}
          onChange={(v) => set("overview", v)}
          multiline
        />
        <Bi
          label="چالش"
          value={p.challenge}
          onChange={(v) => set("challenge", v)}
          multiline
        />
        <Bi
          label="راه‌حل"
          value={p.solution}
          onChange={(v) => set("solution", v)}
          multiline
        />
      </section>

      <section className="adm-card adm-section">
        <div className="adm-section__head">
          <h2>خدمات ارائه‌شده</h2>
          <button
            type="button"
            className="adm-btn adm-btn--sm"
            onClick={() => set("services", [...p.services, empty()])}
          >
            + افزودن خدمت
          </button>
        </div>
        {!p.services.length && (
          <p className="adm-muted">مثلاً «طراحی محصول»، «وب‌اپلیکیشن».</p>
        )}
        {p.services.map((s, i) => (
          <div key={i} className="adm-repeat">
            <div className="adm-bi__row">
              <input
                className="adm-input"
                placeholder="فارسی"
                value={s.fa}
                onChange={(e) =>
                  set(
                    "services",
                    p.services.map((x, j) =>
                      j === i ? { ...x, fa: e.target.value } : x,
                    ),
                  )
                }
              />
              <input
                className="adm-input"
                dir="ltr"
                placeholder="English"
                value={s.en}
                onChange={(e) =>
                  set(
                    "services",
                    p.services.map((x, j) =>
                      j === i ? { ...x, en: e.target.value } : x,
                    ),
                  )
                }
              />
            </div>
            <RowTools
              onUp={() => set("services", move(p.services, i, -1))}
              onDown={() => set("services", move(p.services, i, 1))}
              onRemove={() =>
                set(
                  "services",
                  p.services.filter((_, j) => j !== i),
                )
              }
            />
          </div>
        ))}
      </section>

      <section className="adm-card adm-section">
        <div className="adm-section__head">
          <h2>ویژگی‌ها</h2>
          <button
            type="button"
            className="adm-btn adm-btn--sm"
            onClick={() =>
              set("features", [
                ...p.features,
                { title: empty(), description: empty() },
              ])
            }
          >
            + افزودن ویژگی
          </button>
        </div>
        {p.features.map((f, i) => (
          <div key={i} className="adm-repeat adm-repeat--block">
            <div className="flex-1">
              <Bi
                label={`ویژگی ${(i + 1).toLocaleString("fa-IR")} — عنوان`}
                value={f.title}
                onChange={(v) =>
                  set(
                    "features",
                    p.features.map((x, j) =>
                      j === i ? { ...x, title: v } : x,
                    ),
                  )
                }
              />
              <Bi
                label="توضیح"
                value={f.description}
                multiline
                onChange={(v) =>
                  set(
                    "features",
                    p.features.map((x, j) =>
                      j === i ? { ...x, description: v } : x,
                    ),
                  )
                }
              />
            </div>
            <RowTools
              onUp={() => set("features", move(p.features, i, -1))}
              onDown={() => set("features", move(p.features, i, 1))}
              onRemove={() =>
                set(
                  "features",
                  p.features.filter((_, j) => j !== i),
                )
              }
            />
          </div>
        ))}
      </section>

      <section className="adm-card adm-section">
        <div className="adm-section__head">
          <h2>گالری تصاویر</h2>
          <button
            type="button"
            className="adm-btn adm-btn--sm"
            onClick={() =>
              set("gallery", [
                ...p.gallery,
                { src: "", width: 0, height: 0, alt: empty() },
              ])
            }
          >
            + افزودن تصویر
          </button>
        </div>
        <div className="adm-gallery">
          {p.gallery.map((g, i) => (
            <div key={i}>
              <ImageField
                label={`تصویر ${(i + 1).toLocaleString("fa-IR")}`}
                image={g}
                onChange={(img) =>
                  set(
                    "gallery",
                    p.gallery.map((x, j) => (j === i ? img : x)),
                  )
                }
                onRemove={() =>
                  set(
                    "gallery",
                    p.gallery.filter((_, j) => j !== i),
                  )
                }
              />
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  className="adm-icon-btn"
                  onClick={() => set("gallery", move(p.gallery, i, -1))}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="adm-icon-btn"
                  onClick={() => set("gallery", move(p.gallery, i, 1))}
                >
                  ↓
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}

function RowTools({
  onUp,
  onDown,
  onRemove,
}: {
  onUp: () => void;
  onDown: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="adm-rowtools">
      <button
        type="button"
        className="adm-icon-btn"
        onClick={onUp}
        title="بالاتر"
      >
        ↑
      </button>
      <button
        type="button"
        className="adm-icon-btn"
        onClick={onDown}
        title="پایین‌تر"
      >
        ↓
      </button>
      <button
        type="button"
        className="adm-icon-btn adm-icon-btn--danger"
        onClick={onRemove}
        title="حذف"
      >
        ×
      </button>
    </div>
  );
}
