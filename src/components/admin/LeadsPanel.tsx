"use client";

import { useState, useSyncExternalStore } from "react";
import { useFeedback, useUnsaved } from "./feedback";
import { Empty, Loading, PanelHead, Problem, SearchBox, errText } from "./fields";
import Icon from "./Icon";
import { LEAD_STATUSES, STATUS_LABEL, ago, faNum, when, type Lead, type LeadStatus } from "./types";
import type { LeadPatch, Leads } from "./useLeads";

/* wide screens show the list and the open request side by side; narrower
   ones open the request under its own row */
const WIDE = "(min-width: 1180px)";
const useWide = () =>
  useSyncExternalStore(
    (cb) => {
      const m = matchMedia(WIDE);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(WIDE).matches,
    () => false,
  );

const PAGE = 30;

/* Customer requests from the contact page, and their follow-up. */
export default function LeadsPanel({ leads, focus }: { leads: Leads; focus?: { lead?: number; status?: LeadStatus } }) {
  const { list, at, error, busy, load } = leads;
  const { toast, ask, leave } = useFeedback();
  const wide = useWide();
  const [filter, setFilter] = useState<LeadStatus | "all">(focus?.status ?? "all");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<number | null>(focus?.lead ?? null);
  const [limit, setLimit] = useState(PAGE);

  const patch = async (id: number, body: LeadPatch) => {
    try {
      await leads.patch(id, body);
      toast(body.status ? `وضعیت شد «${STATUS_LABEL[body.status]}»` : "یادداشت ذخیره شد");
    } catch (e) {
      toast(errText(e), "err");
    }
  };

  const remove = async (l: Lead) => {
    if (!(await ask({ title: `درخواست «${l.name}» حذف شود؟`, body: "پیام و یادداشت‌هایش برای همیشه پاک می‌شود و برگشتی ندارد.", ok: "حذف درخواست", danger: true }))) return;
    try {
      await leads.remove(l.id);
      setPicked(null);
      toast("درخواست حذف شد");
    } catch (e) {
      toast(errText(e), "err");
    }
  };

  const open = async (id: number | null) => {
    if (await leave()) setPicked(id);
  };

  const all = list ?? [];
  const count = (s: LeadStatus | "all") => all.filter((l) => s === "all" || l.status === s).length;
  const words = query.trim().toLowerCase();
  const found = all.filter((l) => (filter === "all" || l.status === filter) && (!words || [l.name, l.contact, l.message, l.note, ...l.needs].some((t) => t.toLowerCase().includes(words))));
  const shown = found.slice(0, limit);
  /* side by side, the first request opens by itself; the picked one stays
     open even when a new status moves it out of the current filter */
  const current = all.find((l) => l.id === picked) ?? (wide ? found[0] : undefined);
  const detail = current && <LeadDetail key={current.id} lead={current} onPatch={(b) => patch(current.id, b)} onRemove={() => remove(current)} />;

  return (
    <section className="adm-panel is-wide">
      <PanelHead
        title="درخواست‌ها"
        tools={
          <button type="button" className="adm-mini" onClick={load} disabled={busy}>
            <Icon name="refresh" />
            {busy ? "در حال دریافت…" : "به‌روزرسانی"}
          </button>
        }
      >
        پیام‌هایی که از فرم «تماس با ما» می‌رسند. وضعیت هر کدام را به‌روز کنید و یادداشت بگذارید.
      </PanelHead>

      <div className="adm-bar">
        <SearchBox value={query} onChange={setQuery} label="جستجو در نام، شماره یا متن پیام" />
        <div className="adm-filters" role="group" aria-label="فیلتر وضعیت">
          {(["all", ...LEAD_STATUSES] as const).map((s) => (
            <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}>
              {s === "all" ? "همه" : STATUS_LABEL[s]}
              <b>{faNum(count(s))}</b>
            </button>
          ))}
        </div>
      </div>

      {error && <Problem text={error} retry={load} />}
      {list === null && !error && <Loading rows={6} />}
      {list && found.length === 0 && (
        <Empty title={all.length === 0 ? "هنوز درخواستی نرسیده" : "چیزی پیدا نشد"}>{all.length === 0 ? "پیام‌های فرم «تماس با ما» اینجا می‌آیند." : "فیلتر یا عبارت جستجو را عوض کنید."}</Empty>
      )}

      {found.length > 0 && (
        <div className="adm-desk">
          <div>
            <ul className="adm-leads">
              {shown.map((l) => {
                const isOpen = current?.id === l.id;
                return (
                  <li key={l.id} className={`adm-lead${isOpen ? " is-open" : ""}${l.status === "new" ? " is-new" : ""}`}>
                    <button type="button" className="adm-lead__sum" aria-expanded={isOpen} onClick={() => open(isOpen && !wide ? null : l.id)}>
                      <b>{l.name}</b>
                      <span className={`adm-badge is-${l.status}`}>{STATUS_LABEL[l.status]}</span>
                      <span className="adm-lead__line">{l.needs.join("، ") || l.message}</span>
                      <time dateTime={l.created_at}>{ago(l.created_at, at)}</time>
                    </button>
                    {isOpen && !wide && detail}
                  </li>
                );
              })}
            </ul>
            {found.length > limit && (
              <button type="button" className="adm-mini adm-desk__more" onClick={() => setLimit(limit + PAGE)}>
                نمایش {faNum(Math.min(PAGE, found.length - limit))} درخواست دیگر
              </button>
            )}
          </div>
          {wide && <div className="adm-desk__side">{detail}</div>}
        </div>
      )}
    </section>
  );
}

function LeadDetail({ lead, onPatch, onRemove }: { lead: Lead; onPatch: (b: LeadPatch) => void; onRemove: () => void }) {
  const { toast } = useFeedback();
  const [note, setNote] = useState(lead.note);
  useUnsaved(note !== lead.note);

  const c = lead.contact.trim();
  const digits = c.replace(/[^\d+]/g, "");
  const reach = /^\S+@\S+\.\S+$/.test(c)
    ? { icon: "mail" as const, label: "نوشتن ایمیل", href: `mailto:${c}` }
    : /^[+\d\s()-]{7,}$/.test(c)
      ? { icon: "phone" as const, label: "تماس", href: `tel:${digits}` }
      : /^@\w{4,}$/.test(c)
        ? { icon: "send" as const, label: "باز کردن در تلگرام", href: `https://t.me/${c.slice(1)}` }
        : null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c);
      toast("کپی شد");
    } catch {
      toast("مرورگر اجازه‌ی کپی نداد", "err");
    }
  };

  return (
    <article className="adm-lead__detail">
      <header>
        <h2>{lead.name}</h2>
        <time dateTime={lead.created_at}>{when(lead.created_at)}</time>
      </header>

      <div className="adm-lead__reach">
        <b dir="ltr">{c}</b>
        {reach && (
          <a className="adm-mini is-strong" href={reach.href} {...(reach.icon === "send" ? { target: "_blank", rel: "noreferrer" } : {})}>
            <Icon name={reach.icon} />
            {reach.label}
          </a>
        )}
        <button type="button" className="adm-mini" onClick={copy}>
          <Icon name="copy" />
          کپی
        </button>
      </div>

      <p className="adm-lead__msg" dir="auto">
        {lead.message}
      </p>

      <dl className="adm-dl">
        {lead.needs.length > 0 && (
          <div>
            <dt>نیاز</dt>
            <dd>{lead.needs.join("، ")}</dd>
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
          <dd>{lead.lang === "fa" ? "فارسی" : "انگلیسی"}</dd>
        </div>
      </dl>

      <div className="adm-field">
        <span className="adm-field__label" id={`st-${lead.id}`}>
          وضعیت پیگیری
        </span>
        <div className="adm-steps" role="group" aria-labelledby={`st-${lead.id}`}>
          {LEAD_STATUSES.map((s) => (
            <button key={s} type="button" className={`is-${s}`} aria-pressed={lead.status === s} onClick={() => lead.status !== s && onPatch({ status: s })}>
              <i aria-hidden="true" />
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>
      </div>

      <label className="adm-field">
        <span className="adm-field__label">یادداشت پیگیری</span>
        <textarea className="adm-input" rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="مثلاً: شنبه تماس گرفتم، منتظر نمونه‌ی طراحی است" />
      </label>
      <div className="adm-row">
        <button type="button" className="rd-btn rd-btn--primary rd-btn--sm" disabled={note === lead.note} onClick={() => onPatch({ note })}>
          ذخیره‌ی یادداشت
        </button>
        <button type="button" className="adm-mini is-danger" onClick={onRemove}>
          <Icon name="trash" />
          حذف درخواست
        </button>
      </div>
    </article>
  );
}
