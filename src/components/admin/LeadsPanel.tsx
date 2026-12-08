"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { errText } from "./fields";
import { LEAD_STATUSES, STATUS_LABEL, when, type Lead, type LeadStatus } from "./types";

/* Customer requests from the contact page, and their follow-up. */
export default function LeadsPanel({ token, onChange }: { token: string; onChange?: () => void }) {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [filter, setFilter] = useState<LeadStatus | "all">("all");
  const [open, setOpen] = useState<number | null>(null);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    try {
      setLeads(await api<Lead[]>("/api/leads", { token }));
      setErr("");
    } catch (e) {
      setErr(errText(e));
    }
  }, [token]);

  useEffect(() => {
    // fetch on open; the state is set once the request comes back
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const patch = async (id: number, body: Partial<Pick<Lead, "status" | "note">>) => {
    try {
      const next = await api<Lead>(`/api/leads/${id}`, { method: "PATCH", json: body, token });
      setLeads((ls) => ls?.map((l) => (l.id === id ? next : l)) ?? null);
      onChange?.();
    } catch (e) {
      setErr(errText(e));
    }
  };

  const remove = async (l: Lead) => {
    if (!confirm(`درخواست «${l.name}» برای همیشه حذف شود؟`)) return;
    try {
      await api(`/api/leads/${l.id}`, { method: "DELETE", token });
      setLeads((ls) => ls?.filter((x) => x.id !== l.id) ?? null);
      onChange?.();
    } catch (e) {
      setErr(errText(e));
    }
  };

  const count = (s: LeadStatus | "all") => (leads ?? []).filter((l) => s === "all" || l.status === s).length;
  const shown = (leads ?? []).filter((l) => filter === "all" || l.status === filter);

  return (
    <section className="adm-panel">
      <header className="adm-panel__head">
        <div>
          <h2>درخواست‌های مشتری‌ها</h2>
          <p>هر پیامی که از فرم «تماس با ما» می‌رسد اینجاست — وضعیتش را به‌روز کنید و یادداشت بگذارید.</p>
        </div>
        <button type="button" className="adm-mini" onClick={load}>
          ↻ به‌روزرسانی
        </button>
      </header>

      <div className="adm-filters" role="tablist" aria-label="فیلتر وضعیت">
        {(["all", ...LEAD_STATUSES] as const).map((s) => (
          <button key={s} type="button" role="tab" aria-selected={filter === s} className={filter === s ? "is-on" : ""} onClick={() => setFilter(s)}>
            {s === "all" ? "همه" : STATUS_LABEL[s]}
            <b>{count(s).toLocaleString("fa-IR")}</b>
          </button>
        ))}
      </div>

      {err && <p className="adm-status is-err">{err}</p>}
      {leads === null && !err && <p className="adm-empty">در حال بارگذاری…</p>}
      {leads && shown.length === 0 && <p className="adm-empty">درخواستی در این بخش نیست.</p>}

      <ul className="adm-leads">
        {shown.map((l) => (
          <li key={l.id} className={`adm-lead is-${l.status}${open === l.id ? " is-open" : ""}`}>
            <button type="button" className="adm-lead__sum" aria-expanded={open === l.id} onClick={() => setOpen(open === l.id ? null : l.id)}>
              <span className={`adm-badge is-${l.status}`}>{STATUS_LABEL[l.status]}</span>
              <span className="adm-lead__name">{l.name}</span>
              <span className="adm-lead__contact" dir="ltr">
                {l.contact}
              </span>
              <span className="adm-lead__date">{when(l.created_at)}</span>
            </button>
            {open === l.id && <LeadDetail lead={l} onPatch={(b) => patch(l.id, b)} onRemove={() => remove(l)} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

function LeadDetail({ lead, onPatch, onRemove }: { lead: Lead; onPatch: (b: Partial<Pick<Lead, "status" | "note">>) => void; onRemove: () => void }) {
  const [note, setNote] = useState(lead.note);
  const reach = lead.contact.includes("@") ? `mailto:${lead.contact}` : /^[+\d\s-]{7,}$/.test(lead.contact) ? `tel:${lead.contact.replace(/\s/g, "")}` : null;
  return (
    <div className="adm-lead__detail">
      <dl className="adm-dl">
        <div>
          <dt>راه ارتباطی</dt>
          <dd dir="ltr">{reach ? <a href={reach}>{lead.contact}</a> : lead.contact}</dd>
        </div>
        {lead.needs.length > 0 && (
          <div>
            <dt>نیاز</dt>
            <dd className="adm-tags">
              {lead.needs.map((n) => (
                <span key={n}>{n}</span>
              ))}
            </dd>
          </div>
        )}
        {lead.timeline && (
          <div>
            <dt>زمان‌بندی</dt>
            <dd>{lead.timeline}</dd>
          </div>
        )}
        <div>
          <dt>زبان فرم</dt>
          <dd>{lead.lang === "fa" ? "فارسی" : "English"}</dd>
        </div>
      </dl>
      <p className="adm-lead__msg" dir="auto">
        {lead.message}
      </p>

      <div className="adm-lead__steps" role="group" aria-label="وضعیت">
        {LEAD_STATUSES.map((s) => (
          <button key={s} type="button" className={`adm-badge is-${s}${lead.status === s ? " is-current" : ""}`} aria-pressed={lead.status === s} onClick={() => onPatch({ status: s })}>
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      <label className="adm-field is-wide">
        <span className="adm-field__label">یادداشت پیگیری</span>
        <textarea className="adm-input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="مثلاً: شنبه تماس گرفتم، منتظر نمونه‌ی طراحی است…" />
      </label>
      <div className="adm-row">
        <button type="button" className="rd-btn rd-btn--primary rd-btn--sm" disabled={note === lead.note} onClick={() => onPatch({ note })}>
          ذخیره‌ی یادداشت
        </button>
        <button type="button" className="adm-mini is-danger" onClick={onRemove}>
          حذف درخواست
        </button>
      </div>
    </div>
  );
}
