"use client";

import { useRef, useState } from "react";
import { api } from "@/lib/api";
import ImageCropper from "./ImageCropper";
import { emptyL, type L } from "./types";

/* Small form pieces shared by every panel. */

export function Field({ label, hint, children, wide }: { label: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`adm-field${wide ? " is-wide" : ""}`}>
      <span className="adm-field__label">{label}</span>
      {children}
      {hint && <span className="adm-field__hint">{hint}</span>}
    </label>
  );
}

export function Text({
  value,
  onChange,
  dir,
  multiline,
  rows = 3,
  ...rest
}: {
  value: string | null | undefined;
  onChange: (v: string) => void;
  dir?: "rtl" | "ltr";
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  type?: string;
  required?: boolean;
  minLength?: number;
  autoComplete?: string;
}) {
  if (multiline) {
    return <textarea className="adm-input" dir={dir} rows={rows} value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={rest.placeholder} />;
  }
  return <input className="adm-input" dir={dir} value={value ?? ""} onChange={(e) => onChange(e.target.value)} {...rest} />;
}

/** a bilingual text: فارسی and English side by side */
export function LField({ label, value, onChange, multiline, rows, hint }: { label: string; value: L | null | undefined; onChange: (v: L) => void; multiline?: boolean; rows?: number; hint?: string }) {
  const v = value ?? emptyL();
  return (
    <div className="adm-field is-wide">
      <span className="adm-field__label">{label}</span>
      <div className="adm-pair">
        <div className="adm-lang">
          <span className="adm-lang__tag">فا</span>
          <Text value={v.fa} onChange={(fa) => onChange({ ...v, fa })} dir="rtl" multiline={multiline} rows={rows} />
        </div>
        <div className="adm-lang">
          <span className="adm-lang__tag">EN</span>
          <Text value={v.en} onChange={(en) => onChange({ ...v, en })} dir="ltr" multiline={multiline} rows={rows} />
        </div>
      </div>
      {hint && <span className="adm-field__hint">{hint}</span>}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" className={`adm-toggle${checked ? " is-on" : ""}`} aria-pressed={checked} onClick={() => onChange(!checked)}>
      <span className="adm-toggle__knob" aria-hidden="true" />
      {label}
    </button>
  );
}

/** a list of rows that can be added to, removed and reordered */
export function ListEditor<T>({
  label,
  items,
  onChange,
  make,
  render,
  addLabel = "افزودن",
}: {
  label: string;
  items: T[];
  onChange: (v: T[]) => void;
  make: () => T;
  render: (item: T, set: (v: T) => void, i: number) => React.ReactNode;
  addLabel?: string;
}) {
  const set = (i: number, v: T) => onChange(items.map((x, j) => (j === i ? v : x)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = items.slice();
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="adm-list is-wide">
      <div className="adm-list__head">
        <span className="adm-field__label">{label}</span>
        <button type="button" className="adm-mini" onClick={() => onChange([...items, make()])}>
          + {addLabel}
        </button>
      </div>
      {items.length === 0 && <p className="adm-empty">هنوز چیزی اضافه نشده.</p>}
      {items.map((item, i) => (
        <div className="adm-list__row" key={i}>
          <div className="adm-list__body">{render(item, (v) => set(i, v), i)}</div>
          <div className="adm-list__tools">
            <button type="button" className="adm-icon" aria-label="بالا" onClick={() => move(i, -1)} disabled={i === 0}>
              ↑
            </button>
            <button type="button" className="adm-icon" aria-label="پایین" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
              ↓
            </button>
            <button type="button" className="adm-icon is-danger" aria-label="حذف" onClick={() => onChange(items.filter((_, j) => j !== i))}>
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

/** comma-separated words ↔ string[] */
export function Tags({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState(value.join("، "));
  return (
    <input
      className="adm-input"
      value={draft}
      placeholder={placeholder}
      onChange={(e) => {
        setDraft(e.target.value);
        onChange(
          e.target.value
            .split(/[,،]/)
            .map((s) => s.trim())
            .filter(Boolean),
        );
      }}
    />
  );
}

/** upload an image to the API and hand back its address; with `aspect`
    the picked image is cropped to that shape first */
export function ImageUpload({ value, onChange, token, label, onSize, aspect }: { value: string | null | undefined; onChange: (url: string | null) => void; token: string; label: string; onSize?: (w: number, h: number) => void; aspect?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [cropping, setCropping] = useState<File | null>(null);
  const choose = (file: File | undefined) => {
    if (!file) return;
    if (input.current) input.current.value = "";
    if (aspect) setCropping(file);
    else upload(file);
  };
  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      const body = new FormData();
      body.append("file", file);
      const { url } = await api<{ url: string }>("/api/uploads", { method: "POST", body, token });
      if (onSize) {
        const img = new Image();
        img.onload = () => onSize(img.naturalWidth, img.naturalHeight);
        img.src = url;
      }
      onChange(url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "آپلود نشد");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };
  return (
    <div className="adm-field">
      <span className="adm-field__label">{label}</span>
      <div className="adm-upload">
        <div className="adm-upload__thumb">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element -- any host, preview only
            <img src={value} alt="" />
          ) : (
            <span aria-hidden="true">＋</span>
          )}
        </div>
        <div className="adm-upload__tools">
          <button type="button" className="adm-mini" onClick={() => input.current?.click()} disabled={busy}>
            {busy ? "در حال آپلود…" : value ? "تعویض تصویر" : "انتخاب تصویر"}
          </button>
          {value && (
            <button type="button" className="adm-mini is-ghost" onClick={() => onChange(null)}>
              حذف
            </button>
          )}
          <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => choose(e.target.files?.[0])} />
        </div>
      </div>
      <span className="adm-field__hint">{err || (aspect ? "PNG، JPG یا WebP — بعد از انتخاب، برشش می‌دهید" : "PNG، JPG یا WebP — حداکثر ۵ مگابایت")}</span>
      {cropping && aspect && (
        <ImageCropper
          file={cropping}
          aspect={aspect}
          onCancel={() => setCropping(null)}
          onDone={(blob) => {
            setCropping(null);
            upload(new File([blob], "crop.jpg", { type: "image/jpeg" }));
          }}
        />
      )}
    </div>
  );
}

/** a save bar with a status line */
export function SaveBar({ saving, msg, error, label = "ذخیره", children }: { saving: boolean; msg?: string; error?: string; label?: string; children?: React.ReactNode }) {
  return (
    <div className="adm-savebar">
      <button type="submit" className="rd-btn rd-btn--primary rd-btn--md" disabled={saving}>
        {saving ? "در حال ذخیره…" : label}
      </button>
      {children}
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
  );
}

export const errText = (e: unknown) => (e instanceof Error ? e.message : "خطایی پیش آمد");

/** a password box with an eye button that shows / hides what's typed */
export function Password({ value, onChange, autoComplete, minLength, required = true }: { value: string; onChange: (v: string) => void; autoComplete: string; minLength?: number; required?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <span className="adm-pass">
      <input className="adm-input" dir="ltr" type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} minLength={minLength} required={required} />
      <button type="button" className="adm-pass__eye" aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"} aria-pressed={show} onClick={() => setShow((s) => !s)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
          {show && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </span>
  );
}
