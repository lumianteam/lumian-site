"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import BoxMark from "@/components/redesign/BoxMark";
import { ApiError, api } from "@/lib/api";
import { Field, SaveBar, Text, errText } from "./fields";
import LeadsPanel from "./LeadsPanel";
import PortfolioEditor from "./PortfolioEditor";
import ProjectsPanel from "./ProjectsPanel";
import UsersPanel from "./UsersPanel";
import { LEAD_STATUSES, STATUS_LABEL, type Stats, type User } from "./types";
import "@/components/redesign/redesign.css";
import "./admin.css";

const KEY = "sudo-admin-token";

type Tab = "home" | "leads" | "users" | "projects" | "portfolio" | "account";

/* The studio's back office: members edit their portfolio, the admin also
   follows up customer requests, manages accounts and adds projects. */
export default function AdminApp() {
  const [token, setToken] = useState<string | null>(null);
  const [me, setMe] = useState<User | null>(null);
  const [booting, setBooting] = useState(true);
  const [tab, setTab] = useState<Tab>("home");

  const signOut = useCallback(() => {
    localStorage.removeItem(KEY);
    setToken(null);
    setMe(null);
  }, []);

  // pick up a session saved in this browser
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (!saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- storage only exists in the browser
      setBooting(false);
      return;
    }
    api<User>("/api/auth/me", { token: saved })
      .then((u) => {
        setToken(saved);
        setMe(u);
        setTab(u.role === "admin" ? "home" : "portfolio");
      })
      .catch((e) => {
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) localStorage.removeItem(KEY);
      })
      .finally(() => setBooting(false));
  }, []);

  if (booting) {
    return (
      <div className="rd adm adm-center" dir="rtl">
        <p className="adm-empty">در حال بارگذاری…</p>
      </div>
    );
  }

  if (!token || !me) {
    return (
      <Login
        onIn={(t, u) => {
          localStorage.setItem(KEY, t);
          setToken(t);
          setMe(u);
          setTab(u.role === "admin" ? "home" : "portfolio");
        }}
      />
    );
  }

  const isAdmin = me.role === "admin";
  const tabs: [Tab, string][] = isAdmin
    ? [
        ["home", "داشبورد"],
        ["leads", "درخواست‌ها"],
        ["projects", "پروژه‌ها"],
        ["users", "کاربران"],
        ["account", "حساب من"],
      ]
    : [
        ["portfolio", "پورتفولیوی من"],
        ["account", "حساب من"],
      ];

  return (
    <div className="rd adm" dir="rtl" lang="fa">
      <aside className="adm-side">
        <Link className="adm-brand" href="/" aria-label="sudo studio — صفحه‌ی اصلی">
          <BoxMark />
          <span>
            sudo <b>studio</b>
          </span>
        </Link>
        <nav className="adm-nav" aria-label="بخش‌ها">
          {tabs.map(([k, label]) => (
            <button key={k} type="button" className={tab === k ? "is-on" : ""} aria-current={tab === k ? "page" : undefined} onClick={() => setTab(k)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="adm-me">
          <span className="adm-avatar" aria-hidden="true">
            {(me.name?.fa || me.username).slice(0, 1)}
          </span>
          <div>
            <b>{me.name?.fa || me.username}</b>
            <span>{isAdmin ? "مدیر سامانه" : "عضو تیم"}</span>
          </div>
          <button type="button" className="adm-mini is-ghost" onClick={signOut}>
            خروج
          </button>
        </div>
      </aside>

      <main className="adm-main">
        {tab === "home" && isAdmin && <Overview token={token} go={setTab} />}
        {tab === "leads" && isAdmin && <LeadsPanel token={token} />}
        {tab === "projects" && isAdmin && <ProjectsPanel token={token} />}
        {tab === "users" && isAdmin && <UsersPanel token={token} me={me} />}
        {tab === "portfolio" && <PortfolioEditor token={token} path="/api/me/portfolio" title="پورتفولیوی من" />}
        {tab === "account" && <Account token={token} me={me} />}
      </main>
    </div>
  );
}

function Login({ onIn }: { onIn: (token: string, user: User) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await api<{ token: string; user: User }>("/api/auth/login", { method: "POST", json: { username: username.trim(), password } });
      onIn(r.token, r.user);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401 ? "نام کاربری یا رمز عبور درست نیست." : errText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rd adm adm-center" dir="rtl" lang="fa">
      <form className="adm-login" onSubmit={submit}>
        <div className="adm-login__bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span dir="ltr">~/sudo/login</span>
        </div>
        <div className="adm-login__body">
          <Link className="adm-brand" href="/">
            <BoxMark />
            <span>
              sudo <b>studio</b>
            </span>
          </Link>
          <h1>ورود به پنل</h1>
          <p>اعضای تیم و مدیر سامانه با نام کاربری و رمز خودشان وارد می‌شوند.</p>
          <Field label="نام کاربری">
            <Text value={username} onChange={setUsername} dir="ltr" required autoComplete="username" />
          </Field>
          <Field label="رمز عبور">
            <Text value={password} onChange={setPassword} dir="ltr" type="password" required autoComplete="current-password" />
          </Field>
          {error && (
            <p className="adm-status is-err" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="rd-btn rd-btn--primary rd-btn--md adm-login__go" disabled={busy}>
            {busy ? "در حال ورود…" : "ورود"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Overview({ token, go }: { token: string; go: (t: Tab) => void }) {
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => {
    let on = true;
    api<Stats>("/api/admin/stats", { token })
      .then((r) => on && setS(r))
      .catch(() => {});
    return () => {
      on = false;
    };
  }, [token]);
  const fa = (n: number | undefined) => (n ?? 0).toLocaleString("fa-IR");
  return (
    <section className="adm-panel">
      <header className="adm-panel__head">
        <div>
          <h2>داشبورد</h2>
          <p>نگاهی سریع به درخواست‌ها، تیم و پروژه‌ها.</p>
        </div>
      </header>
      <div className="adm-stats">
        <button type="button" className="adm-stat is-hot" onClick={() => go("leads")}>
          <span>درخواست‌های جدید</span>
          <b>{fa(s?.leads_by_status.new)}</b>
          <small>از {fa(s?.leads)} درخواست</small>
        </button>
        <button type="button" className="adm-stat" onClick={() => go("users")}>
          <span>کاربران</span>
          <b>{fa(s?.users)}</b>
          <small>{fa(s?.portfolios)} پورتفولیو</small>
        </button>
        <button type="button" className="adm-stat" onClick={() => go("projects")}>
          <span>پروژه‌های تعریف‌شده</span>
          <b>{fa(s?.projects)}</b>
          <small>از پنل</small>
        </button>
      </div>
      <div className="adm-card">
        <h3 className="adm-card__title">مسیر پیگیری</h3>
        <div className="adm-funnel">
          {LEAD_STATUSES.map((st) => (
            <div key={st} className={`adm-funnel__step is-${st}`}>
              <b>{fa(s?.leads_by_status[st])}</b>
              <span>{STATUS_LABEL[st]}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Account({ token, me }: { token: string; me: User }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMsg("");
    try {
      await api("/api/auth/password", { method: "POST", token, json: { current, new: next } });
      setCurrent("");
      setNext("");
      setMsg("رمز عوض شد");
    } catch (err) {
      setError(err instanceof ApiError && err.status === 400 ? "رمز فعلی درست نیست." : errText(err));
    } finally {
      setSaving(false);
    }
  };
  return (
    <section className="adm-panel">
      <header className="adm-panel__head">
        <div>
          <h2>حساب من</h2>
          <p dir="auto">
            وارد شده با <b dir="ltr">@{me.username}</b>
          </p>
        </div>
      </header>
      <form className="adm-card adm-grid" onSubmit={submit}>
        <h3 className="adm-card__title is-wide">تغییر رمز عبور</h3>
        <Field label="رمز فعلی">
          <Text value={current} onChange={setCurrent} dir="ltr" type="password" required autoComplete="current-password" />
        </Field>
        <Field label="رمز تازه" hint="حداقل ۸ نویسه">
          <Text value={next} onChange={setNext} dir="ltr" type="password" required minLength={8} autoComplete="new-password" />
        </Field>
        <SaveBar saving={saving} msg={msg} error={error} label="تغییر رمز" />
      </form>
    </section>
  );
}
