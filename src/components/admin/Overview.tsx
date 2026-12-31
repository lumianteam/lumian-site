"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { Go } from "./AdminApp";
import { Empty, Loading, PanelHead, Problem } from "./fields";
import Icon from "./Icon";
import { LEAD_STATUSES, STATUS_LABEL, ago, faNum, toDate, type Lead, type Stats } from "./types";
import type { Leads } from "./useLeads";

const DAY = 86_400_000;
const SPAN = 30; // days in the chart and in "this month" numbers

const startOfDay = (ms: number) => {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};

/* The admin's first page: what needs attention, how requests are going, and
   the shortest way to each section. */
export default function Overview({ token, name, leads, go }: { token: string; name: string; leads: Leads; go: Go }) {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    let on = true;
    api<Stats>("/api/admin/stats", { token })
      .then((r) => on && setStats(r))
      .catch(() => {});
    return () => {
      on = false;
    };
  }, [token]);

  const { list, at } = leads;
  const head = (
    <PanelHead
      title={`سلام، ${name}`}
      tools={
        <>
          <button type="button" className="adm-mini" onClick={() => go("users", { create: true })}>
            <Icon name="plus" />
            کاربر جدید
          </button>
          <button type="button" className="rd-btn rd-btn--primary rd-btn--sm" onClick={() => go("projects", { create: true })}>
            <Icon name="plus" />
            پروژه‌ی جدید
          </button>
        </>
      }
    >
      {new Date().toLocaleDateString("fa-IR", { weekday: "long", day: "numeric", month: "long" })}
    </PanelHead>
  );

  if (!list) {
    return (
      <section className="adm-panel">
        {head}
        {leads.error ? <Problem text={leads.error} retry={leads.load} /> : <Loading />}
      </section>
    );
  }

  const count = (s: Lead["status"]) => list.filter((l) => l.status === s).length;
  const age = (l: Lead) => at - toDate(l.created_at).getTime();
  const recent = list.filter((l) => age(l) < SPAN * DAY).length;
  const before = list.filter((l) => age(l) >= SPAN * DAY && age(l) < 2 * SPAN * DAY).length;
  const closed = count("won") + count("lost");
  const open = count("contacted") + count("in_progress");
  const oldest = Math.max(0, ...list.filter((l) => l.status === "new").map((l) => Math.floor(age(l) / DAY)));

  return (
    <section className="adm-panel">
      {head}
      {leads.error && <Problem text={leads.error} retry={leads.load} />}

      <div className="adm-stats">
        <button type="button" className="adm-stat is-hot" onClick={() => go("leads", { status: "new" })}>
          <span>درخواست‌های جدید</span>
          <b>{faNum(count("new"))}</b>
          <small>{count("new") === 0 ? "همه بررسی شده‌اند" : oldest > 0 ? `قدیمی‌ترین: ${faNum(oldest)} روز در انتظار` : "همه از امروز"}</small>
        </button>
        <button type="button" className="adm-stat" onClick={() => go("leads")}>
          <span>درخواست در {faNum(SPAN)} روز گذشته</span>
          <b>{faNum(recent)}</b>
          <small>{faNum(SPAN)} روز پیش از آن: {faNum(before)}</small>
        </button>
        <button type="button" className="adm-stat" onClick={() => go("leads", { status: "in_progress" })}>
          <span>در جریان</span>
          <b>{faNum(open)}</b>
          <small>تماس گرفته‌شده یا در حال پیگیری</small>
        </button>
        <button type="button" className="adm-stat" onClick={() => go("leads", { status: "won" })}>
          <span>نرخ قرارداد</span>
          <b>{closed ? `${faNum(Math.round((count("won") / closed) * 100))}٪` : "—"}</b>
          <small>{closed ? `${faNum(count("won"))} قرارداد از ${faNum(closed)} نتیجه` : "هنوز نتیجه‌ای ثبت نشده"}</small>
        </button>
      </div>

      <div className="adm-split">
        <Trend list={list} at={at} />
        <div className="adm-card">
          <h2 className="adm-card__title">مسیر پیگیری</h2>
          <ul className="adm-funnel">
            {LEAD_STATUSES.map((s) => (
              <li key={s}>
                <button type="button" onClick={() => go("leads", { status: s })}>
                  <span>{STATUS_LABEL[s]}</span>
                  <i aria-hidden="true">
                    <u style={{ inlineSize: `${(count(s) / Math.max(1, ...LEAD_STATUSES.map(count))) * 100}%` }} />
                  </i>
                  <b>{faNum(count(s))}</b>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="adm-split">
        <div className="adm-card">
          <div className="adm-card__head">
            <h2 className="adm-card__title">تازه‌ترین درخواست‌ها</h2>
            <button type="button" className="adm-more" onClick={() => go("leads")}>
              همه‌ی درخواست‌ها
              <Icon name="go" />
            </button>
          </div>
          {list.length === 0 ? (
            <Empty title="هنوز درخواستی نرسیده">پیام‌های فرم «تماس با ما» اینجا می‌آیند.</Empty>
          ) : (
            <ul className="adm-recent">
              {list.slice(0, 5).map((l) => (
                <li key={l.id}>
                  <button type="button" onClick={() => go("leads", { lead: l.id })}>
                    <span className="adm-avatar" aria-hidden="true">
                      {l.name.slice(0, 1)}
                    </span>
                    <span className="adm-recent__text">
                      <b>{l.name}</b>
                      <span>{l.needs.join("، ") || l.message}</span>
                    </span>
                    <span className={`adm-badge is-${l.status}`}>{STATUS_LABEL[l.status]}</span>
                    <time dateTime={l.created_at}>{ago(l.created_at, at)}</time>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="adm-card">
          <h2 className="adm-card__title">محتوای سایت</h2>
          <ul className="adm-facts">
            <li>
              <button type="button" onClick={() => go("projects")}>
                <Icon name="folder" />
                <span>پروژه‌ی اضافه‌شده از پنل</span>
                <b>{stats ? faNum(stats.projects) : "…"}</b>
              </button>
            </li>
            <li>
              <button type="button" onClick={() => go("users")}>
                <Icon name="card" />
                <span>پورتفولیوی اعضا</span>
                <b>{stats ? faNum(stats.portfolios) : "…"}</b>
              </button>
            </li>
            <li>
              <button type="button" onClick={() => go("users")}>
                <Icon name="users" />
                <span>حساب کاربری</span>
                <b>{stats ? faNum(stats.users) : "…"}</b>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

/** a round number at or above the tallest column, that halves cleanly */
const ceil = (n: number) => {
  for (const s of [2, 4, 6, 10, 20, 30, 40, 50, 100, 200, 500]) if (n <= s) return s;
  return Math.ceil(n / 1000) * 1000;
};

/* Requests per day. Time runs with the reading direction: the oldest day is
   on the right, today on the left. Point at a day (or use the arrow keys)
   to read it; the same numbers are in the table under the chart. */
function Trend({ list, at }: { list: Lead[]; at: number }) {
  const plot = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState<number | null>(null);
  const today = startOfDay(at);
  const days = Array.from({ length: SPAN }, (_, i) => {
    const start = startOfDay(today - (SPAN - 1 - i) * DAY + DAY / 2); // the half day steps over clock changes
    return { start, n: list.filter((l) => startOfDay(toDate(l.created_at).getTime()) === start).length };
  });
  const total = days.reduce((a, d) => a + d.n, 0);
  const max = ceil(Math.max(1, ...days.map((d) => d.n)));
  const label = (ms: number, long = false) => new Date(ms).toLocaleDateString("fa-IR", long ? { weekday: "long", day: "numeric", month: "long" } : { day: "numeric", month: "short" });

  const follow = (e: React.PointerEvent) => {
    const r = plot.current!.getBoundingClientRect();
    const i = Math.floor(((r.right - e.clientX) / r.width) * SPAN);
    setOn(Math.max(0, Math.min(SPAN - 1, i)));
  };
  const keys = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowLeft" ? 1 : e.key === "ArrowRight" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    setOn((i) => Math.max(0, Math.min(SPAN - 1, (i ?? SPAN - 1) + step)));
  };

  return (
    <figure className="adm-card adm-trend">
      <figcaption className="adm-card__head">
        <h2 className="adm-card__title">درخواست‌ها در روز</h2>
        <span>
          {faNum(total)} درخواست در {faNum(SPAN)} روز گذشته
        </span>
      </figcaption>

      <div className="adm-trend__plot">
        <div className="adm-trend__grid" aria-hidden="true">
          {[max, max / 2, 0].map((v) => (
            <span key={v}>{faNum(v)}</span>
          ))}
        </div>
        <div
          ref={plot}
          className="adm-trend__cols"
          tabIndex={0}
          role="img"
          aria-label={`${faNum(total)} درخواست در ${faNum(SPAN)} روز گذشته${on === null ? "" : `. ${label(days[on].start, true)}: ${faNum(days[on].n)}`}`}
          onPointerMove={follow}
          onPointerLeave={() => setOn(null)}
          onFocus={() => setOn((i) => i ?? SPAN - 1)}
          onBlur={() => setOn(null)}
          onKeyDown={keys}
        >
          {days.map((d, i) => (
            <i key={d.start} className={on === i ? "is-on" : undefined}>
              <u style={{ blockSize: `${(d.n / max) * 100}%` }} />
            </i>
          ))}
          {on !== null && (
            <div className="adm-trend__tip" style={{ insetInlineStart: `${Math.max(12, Math.min(88, ((on + 0.5) / SPAN) * 100))}%` }}>
              <b>{faNum(days[on].n)} درخواست</b>
              <span>{label(days[on].start, true)}</span>
            </div>
          )}
        </div>
      </div>
      <div className="adm-trend__axis" aria-hidden="true">
        <span>{label(days[0].start)}</span>
        <span>{label(days[SPAN / 2].start)}</span>
        <span>امروز</span>
      </div>

      <details className="adm-trend__table">
        <summary>دیدن عددها در جدول</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">روز</th>
              <th scope="col">تعداد درخواست</th>
            </tr>
          </thead>
          <tbody>
            {days
              .filter((d) => d.n > 0)
              .reverse()
              .map((d) => (
                <tr key={d.start}>
                  <td>{label(d.start, true)}</td>
                  <td>{faNum(d.n)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
