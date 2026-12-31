"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import BoxMark from "@/components/redesign/BoxMark";
import { useTheme } from "@/components/theme/ThemeToggle";
import { ApiError, api } from "@/lib/api";
import Account from "./Account";
import Feedback, { useFeedback } from "./feedback";
import Icon, { type IconName } from "./Icon";
import LeadsPanel from "./LeadsPanel";
import Login from "./Login";
import Overview from "./Overview";
import PortfolioEditor from "./PortfolioEditor";
import ProjectsPanel from "./ProjectsPanel";
import UsersPanel from "./UsersPanel";
import { faNum, type LeadStatus, type Tab, type User } from "./types";
import { useLeads } from "./useLeads";
import "@/components/redesign/redesign.css";
import "./admin.css";

const KEY = "sudo-admin-token";

const TABS: Record<Tab, { label: string; short: string; icon: IconName }> = {
  home: { label: "داشبورد", short: "داشبورد", icon: "home" },
  leads: { label: "درخواست‌ها", short: "درخواست‌ها", icon: "inbox" },
  projects: { label: "پروژه‌ها", short: "پروژه‌ها", icon: "folder" },
  users: { label: "کاربران", short: "کاربران", icon: "users" },
  portfolio: { label: "پورتفولیوی من", short: "پورتفولیو", icon: "card" },
  account: { label: "حساب من", short: "حساب", icon: "lock" },
};
const ADMIN_TABS: Tab[] = ["home", "leads", "projects", "users", "account"];
const MEMBER_TABS: Tab[] = ["portfolio", "account"];
const tabsFor = (u: User) => (u.role === "admin" ? ADMIN_TABS : MEMBER_TABS);

/* the open section is kept in the address (/login#leads), so a refresh or a
   saved link comes back to it */
const startTab = (u: User): Tab => {
  const wanted = location.hash.slice(1) as Tab;
  return tabsFor(u).includes(wanted) ? wanted : tabsFor(u)[0];
};

/* The studio's back office: members edit their portfolio, the admin also
   follows up customer requests, manages accounts and adds projects. */
export default function AdminApp() {
  const [session, setSession] = useState<{ token: string; me: User } | null>(null);
  const [booting, setBooting] = useState(true);

  // pick up a session saved in this browser
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (!saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- storage only exists in the browser
      setBooting(false);
      return;
    }
    api<User>("/api/auth/me", { token: saved })
      .then((me) => setSession({ token: saved, me }))
      .catch((e) => {
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) localStorage.removeItem(KEY);
      })
      .finally(() => setBooting(false));
  }, []);

  return (
    <div className="rd adm" dir="rtl" lang="fa">
      <Feedback>
        {booting ? (
          <div className="adm-boot" role="status" aria-label="در حال بارگذاری">
            <BoxMark tone="auto" />
          </div>
        ) : session ? (
          <Shell
            token={session.token}
            me={session.me}
            onOut={() => {
              localStorage.removeItem(KEY);
              setSession(null);
            }}
          />
        ) : (
          <Login
            onIn={(token, me) => {
              localStorage.setItem(KEY, token);
              setSession({ token, me });
            }}
          />
        )}
      </Feedback>
    </div>
  );
}

export type Go = (tab: Tab, focus?: { lead?: number; status?: LeadStatus; create?: boolean }) => void;

function Shell({ token, me, onOut }: { token: string; me: User; onOut: () => void }) {
  const isAdmin = me.role === "admin";
  const tabs = tabsFor(me);
  const { leave } = useFeedback();
  const { theme, toggle } = useTheme();
  const leads = useLeads(token, isAdmin);
  const fresh = leads.list?.filter((l) => l.status === "new").length ?? 0;
  /* `n` changes on every move, so a section always opens clean */
  const [view, setView] = useState<{ tab: Tab; focus?: Parameters<Go>[1]; n: number }>(() => ({ tab: startTab(me), n: 0 }));
  const { tab, focus } = view;

  const go: Go = useCallback(
    async (next, f) => {
      if (!(await leave())) return;
      setView((v) => ({ tab: next, focus: f, n: v.n + 1 }));
      history.replaceState(null, "", `#${next}`);
      scrollTo({ top: 0, behavior: "instant" });
    },
    [leave],
  );

  const signOut = async () => {
    if (await leave()) onOut();
  };

  const name = me.name?.fa || me.username;
  const dark = theme === "dark";
  const themeLabel = dark ? "حالت روشن" : "حالت تاریک";

  return (
    <div className="adm-shell">
      <aside className="adm-side">
        <Link className="adm-brand" href="/" aria-label="sudo studio — صفحه‌ی اصلی">
          <BoxMark tone="light" />
          <span>sudo studio</span>
        </Link>

        <nav className="adm-nav" aria-label="بخش‌های پنل">
          {tabs.map((k) => (
            <button key={k} type="button" aria-current={tab === k ? "page" : undefined} onClick={() => go(k)}>
              <Icon name={TABS[k].icon} />
              <span className="adm-nav__long">{TABS[k].label}</span>
              <span className="adm-nav__short">{TABS[k].short}</span>
              {k === "leads" && fresh > 0 && (
                <b className="adm-nav__count" aria-label={`${faNum(fresh)} درخواست جدید`}>
                  {faNum(fresh)}
                </b>
              )}
            </button>
          ))}
        </nav>

        <div className="adm-side__foot">
          <a className="adm-side__link" href="/" target="_blank" rel="noreferrer">
            <Icon name="globe" />
            <span>دیدن سایت</span>
          </a>
          <button type="button" className="adm-side__link" onClick={toggle} aria-label={themeLabel}>
            <Icon name={dark ? "sun" : "moon"} />
            <span>{themeLabel}</span>
          </button>
          <div className="adm-me">
            <span className="adm-avatar" aria-hidden="true">
              {name.slice(0, 1)}
            </span>
            <div>
              <b>{name}</b>
              <span>{isAdmin ? "مدیر سامانه" : "عضو تیم"}</span>
            </div>
            <button type="button" className="adm-side__out" onClick={signOut} aria-label="خروج از حساب" title="خروج از حساب">
              <Icon name="out" />
            </button>
          </div>
        </div>
      </aside>

      <main className="adm-main" key={view.n}>
        {tab === "home" && isAdmin && <Overview token={token} name={name} leads={leads} go={go} />}
        {tab === "leads" && isAdmin && <LeadsPanel leads={leads} focus={focus} />}
        {tab === "projects" && isAdmin && <ProjectsPanel token={token} create={focus?.create} />}
        {tab === "users" && isAdmin && <UsersPanel token={token} me={me} create={focus?.create} />}
        {tab === "portfolio" && <PortfolioEditor token={token} path="/api/me/portfolio" title="پورتفولیوی من" />}
        {tab === "account" && <Account token={token} me={me} />}
      </main>
    </div>
  );
}
