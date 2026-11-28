"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import LogoMark from "@/components/ui/LogoMark";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { auth } from "./api";

const NAV = [
  { href: "/admin", label: "درخواست‌های تماس", icon: "phone" },
  { href: "/admin/projects", label: "پروژه‌ها", icon: "grid" },
] as const;

function Icon({ name }: { name: "phone" | "grid" | "out" | "site" }) {
  const p = {
    phone:
      "M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z",
    grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    out: "M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10",
    site: "M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0Zm0 0h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  }[name];
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d={p}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const noop = () => () => {};

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname.startsWith("/admin/login");
  // the token lives in localStorage: unknown (undefined) while server-
  // rendering / hydrating, then the real value (or null) on the client
  const token = useSyncExternalStore(noop, auth.token, () => undefined);
  const user = useSyncExternalStore(noop, auth.user, () => null);

  useEffect(() => {
    if (!isLogin && token === null) router.replace("/admin/login");
  }, [isLogin, token, router]);

  if (isLogin) return <>{children}</>;
  if (!token) return <div className="adm-boot" />;

  const logout = () => {
    auth.clear();
    router.replace("/admin/login");
  };

  return (
    <div className="adm-app">
      <aside className="adm-side">
        <div className="adm-brand">
          <LogoMark size={28} />
          <div>
            <b>sudo studio</b>
            <small>پنل مدیریت</small>
          </div>
        </div>
        <nav className="adm-nav">
          {NAV.map((n) => {
            const active =
              n.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`adm-nav__item${active ? " is-active" : ""}`}
              >
                <Icon name={n.icon} />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="adm-side__foot">
          <a href="/" target="_blank" className="adm-nav__item">
            <Icon name="site" />
            مشاهده سایت
          </a>
          <button type="button" onClick={logout} className="adm-nav__item">
            <Icon name="out" />
            خروج {user ? <span className="adm-muted">({user})</span> : null}
          </button>
          <div className="adm-theme">
            <ThemeToggle />
          </div>
        </div>
      </aside>
      <main className="adm-main">{children}</main>
    </div>
  );
}
