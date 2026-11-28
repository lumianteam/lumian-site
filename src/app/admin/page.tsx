"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  api,
  downloadLeadsCsv,
  faAgo,
  faDate,
  faNum,
  STATUS_LABEL,
  type Lead,
  type LeadStats,
  type LeadStatus,
} from "@/components/admin/api";

/* ---------------------------------------------------------------------------
   Leads inbox: everyone who sent the "request a call" form. Each row shows
   who to call, and the team moves it along: new → to call → contacted →
   won / lost, with a private note. Refreshes itself every 30 seconds.
--------------------------------------------------------------------------- */

const STATUSES: LeadStatus[] = ["new", "to_call", "contacted", "won", "lost"];
const PAGE = 30;

export default function LeadsPage() {
  const [filter, setFilter] = useState<LeadStatus | "open" | "all">("open");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);

  // debounce the search box
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(q);
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const params = useMemo(() => {
    const p = new URLSearchParams();
    if (filter === "open") p.set("open", "true");
    else if (filter !== "all") p.set("status", filter);
    if (query.trim()) p.set("q", query.trim());
    return p;
  }, [filter, query]);

  const load = useCallback(async () => {
    try {
      const p = new URLSearchParams(params);
      p.set("limit", String(PAGE));
      p.set("offset", String(page * PAGE));
      const [list, s] = await Promise.all([
        api<{ items: Lead[]; total: number }>(`/api/admin/leads?${p}`),
        api<LeadStats>("/api/admin/leads/stats"),
      ]);
      setLeads(list.items);
      setTotal(list.total);
      setStats(s);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [params, page]);

  useEffect(() => {
    // fetch now and every 30s; state is only set once a request resolves
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    const t = setInterval(load, 30_000);
    return () => clearInterval(t);
  }, [load]);

  const patch = async (
    id: number,
    body: Partial<Pick<Lead, "status" | "admin_note">>,
  ) => {
    const updated = await api<Lead>(`/api/admin/leads/${id}`, {
      method: "PATCH",
      json: body,
    });
    setLeads((ls) => ls.map((l) => (l.id === id ? updated : l)));
    api<LeadStats>("/api/admin/leads/stats")
      .then(setStats)
      .catch(() => {});
  };

  const remove = async (lead: Lead) => {
    if (!confirm(`درخواست «${lead.name}» برای همیشه حذف شود؟`)) return;
    await api(`/api/admin/leads/${lead.id}`, { method: "DELETE" });
    load();
  };

  const openCount = stats ? stats.by_status.new + stats.by_status.to_call : 0;
  const pages = Math.max(1, Math.ceil(total / PAGE));

  return (
    <div className="adm-page">
      <header className="adm-head">
        <div>
          <h1>درخواست‌های تماس</h1>
          <p className="adm-muted">
            افرادی که فرم «شروع همکاری» را پر کرده‌اند و منتظر تماس ما هستند.
          </p>
        </div>
        <button
          className="adm-btn"
          onClick={() => downloadLeadsCsv(params.size ? `?${params}` : "")}
        >
          خروجی اکسل (CSV)
        </button>
      </header>

      {stats && (
        <div className="adm-stats">
          <div className="adm-stat adm-stat--hot">
            <span>منتظر تماس</span>
            <b>{faNum(openCount)}</b>
          </div>
          <div className="adm-stat">
            <span>۲۴ ساعت اخیر</span>
            <b>{faNum(stats.today)}</b>
          </div>
          <div className="adm-stat">
            <span>تماس گرفته شد</span>
            <b>{faNum(stats.by_status.contacted)}</b>
          </div>
          <div className="adm-stat">
            <span>موفق</span>
            <b>{faNum(stats.by_status.won)}</b>
          </div>
          <div className="adm-stat">
            <span>کل درخواست‌ها</span>
            <b>{faNum(stats.total)}</b>
          </div>
        </div>
      )}

      <div className="adm-toolbar">
        <div className="adm-tabs" role="tablist">
          {(
            [
              ["open", `منتظر تماس${stats ? ` (${faNum(openCount)})` : ""}`],
              ["all", "همه"],
              ...STATUSES.map((s) => [
                s,
                `${STATUS_LABEL[s]}${stats ? ` (${faNum(stats.by_status[s])})` : ""}`,
              ]),
            ] as [typeof filter, string][]
          ).map(([k, label]) => (
            <button
              key={k}
              role="tab"
              aria-selected={filter === k}
              className={`adm-tab${filter === k ? " is-active" : ""}`}
              onClick={() => {
                setFilter(k);
                setPage(0);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          className="adm-input adm-search"
          placeholder="جست‌وجوی نام یا شماره…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {error && <p className="adm-error">{error}</p>}

      {loading && !leads.length ? (
        <p className="adm-empty">در حال بارگذاری…</p>
      ) : !leads.length ? (
        <p className="adm-empty">
          {filter === "open"
            ? "همه تماس‌ها گرفته شده 🎉"
            : "درخواستی پیدا نشد."}
        </p>
      ) : (
        <ul className="adm-leads">
          {leads.map((l) => (
            <LeadRow
              key={l.id}
              lead={l}
              open={openId === l.id}
              onToggle={() => setOpenId(openId === l.id ? null : l.id)}
              onPatch={(b) => patch(l.id, b)}
              onDelete={() => remove(l)}
            />
          ))}
        </ul>
      )}

      {pages > 1 && (
        <div className="adm-pager">
          <button
            className="adm-btn"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
          >
            قبلی
          </button>
          <span className="adm-muted">
            صفحه {faNum(page + 1)} از {faNum(pages)}
          </span>
          <button
            className="adm-btn"
            disabled={page + 1 >= pages}
            onClick={() => setPage(page + 1)}
          >
            بعدی
          </button>
        </div>
      )}
    </div>
  );
}

function LeadRow({
  lead,
  open,
  onToggle,
  onPatch,
  onDelete,
}: {
  lead: Lead;
  open: boolean;
  onToggle: () => void;
  onPatch: (b: Partial<Pick<Lead, "status" | "admin_note">>) => Promise<void>;
  onDelete: () => void;
}) {
  const [note, setNote] = useState(lead.admin_note);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const needsCall = lead.status === "new" || lead.status === "to_call";

  const save = async (b: Partial<Pick<Lead, "status" | "admin_note">>) => {
    setSaving(true);
    try {
      await onPatch(b);
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(lead.phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {}
  };

  return (
    <li
      className={`adm-lead adm-lead--${lead.status}${open ? " is-open" : ""}`}
    >
      <div className="adm-lead__main">
        <span className={`adm-dot adm-dot--${lead.status}`} aria-hidden />
        <div className="adm-lead__who">
          <b>{lead.name}</b>
          <span className="adm-muted" title={faDate(lead.created_at)}>
            {faAgo(lead.created_at)}
            {lead.lang === "en" ? " · انگلیسی" : ""}
          </span>
        </div>
        <div className="adm-lead__phone">
          <a href={`tel:${lead.phone}`} dir="ltr" className="adm-phone">
            {lead.phone}
          </a>
          <button className="adm-icon-btn" onClick={copy} title="کپی شماره">
            {copied ? "✓" : "⧉"}
          </button>
        </div>
        <select
          className={`adm-select adm-status adm-status--${lead.status}`}
          value={lead.status}
          disabled={saving}
          onChange={(e) => save({ status: e.target.value as LeadStatus })}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <div className="adm-lead__actions">
          {needsCall && (
            <button
              className="adm-btn adm-btn--primary adm-btn--sm"
              disabled={saving}
              onClick={() => save({ status: "contacted" })}
            >
              تماس گرفتم
            </button>
          )}
          <button className="adm-btn adm-btn--sm" onClick={onToggle}>
            {open ? "بستن" : lead.admin_note ? "یادداشت ✎" : "یادداشت"}
          </button>
        </div>
      </div>

      {open && (
        <div className="adm-lead__more">
          {lead.message && (
            <p className="adm-lead__msg">
              <span className="adm-muted">پیام: </span>
              {lead.message}
            </p>
          )}
          <textarea
            className="adm-input adm-textarea"
            rows={3}
            placeholder="یادداشت داخلی: نتیجه تماس، زمان تماس بعدی، بودجه…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="adm-lead__foot">
            <span className="adm-muted">
              ثبت: {faDate(lead.created_at)}
              {lead.contacted_at ? ` · تماس: ${faDate(lead.contacted_at)}` : ""}
            </span>
            <div className="flex gap-2">
              <button
                className="adm-btn adm-btn--danger adm-btn--sm"
                onClick={onDelete}
              >
                حذف
              </button>
              <button
                className="adm-btn adm-btn--primary adm-btn--sm"
                disabled={saving || note === lead.admin_note}
                onClick={() => save({ admin_note: note })}
              >
                ذخیره یادداشت
              </button>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}
