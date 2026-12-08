"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/i18n/LanguageProvider";
import { useTheme } from "@/components/theme/ThemeToggle";
import Button from "./ui/Button";

const NAV = {
  fa: {
    links: [["خدمات", "/#services"], ["نمونه‌کارها", "/works"], ["تیم", "/#team"], ["تماس", "/#contact"]],
    start: "شروع پروژه",
    theme: ["حالت روشن", "حالت تاریک"],
    lang: "زبان",
    menu: ["باز کردن منو", "بستن منو"],
  },
  en: {
    links: [["Services", "/#services"], ["Work", "/works"], ["Team", "/#team"], ["Contact", "/#contact"]],
    start: "Start a project",
    theme: ["Light mode", "Dark mode"],
    lang: "Language",
    menu: ["Open menu", "Close menu"],
  },
} as const;

/** The redesign's top bar: logo, links, فا/EN switch, light/dark toggle, CTA.
    Below 960px the links move into a menu sheet behind a menu button.
    Sits inside an element with the .rd class (styles in redesign.css). */
export default function SiteNav() {
  const { lang, setLang } = useLang();
  const { theme, toggle } = useTheme();
  const path = usePathname();
  const c = NAV[lang];
  const dark = theme === "dark";
  const themeLabel = dark ? c.theme[0] : c.theme[1];
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);

  /* a background once the page scrolls (matters where the bar is fixed) */
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const onScroll = () => el.classList.toggle("is-scrolled", scrollY > 24);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  /* Esc closes the menu */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header ref={bar} className={`nav${open ? " is-open" : ""}`}>
      <div className="in">
        <Link className="brand" href="/" aria-label="sudo studio" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="logo-l" src="/images/logo/sudo-black.png" alt="" width={30} height={30} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="logo-d" src="/images/logo/sudo-white.png" alt="" width={30} height={30} />
          sudo studio
        </Link>
        <nav className="links">
          {c.links.map(([label, href]) => (
            <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="acts">
          <div className="lang" role="group" aria-label={c.lang}>
            <button type="button" aria-pressed={lang === "fa"} onClick={() => setLang("fa")}>
              فا
            </button>
            <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
              EN
            </button>
          </div>
          <button type="button" className="mode" onClick={toggle} aria-label={themeLabel} title={themeLabel}>
            {dark ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="4.2" />
                <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1Z" />
              </svg>
            )}
          </button>
          <Button size="sm" className="start" href="/#contact">
            <i className="dot" />
            {c.start}
          </Button>
          <button type="button" className="mode menu-btn" aria-expanded={open} aria-controls="site-menu" aria-label={open ? c.menu[1] : c.menu[0]} onClick={() => setOpen((o) => !o)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className="menu-btn__a" d="M4 8h16" />
              <path className="menu-btn__b" d="M4 16h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* phones & tablets: the links in a sheet under the bar */}
      <div className="menu-scrim" onClick={close} aria-hidden="true" />
      <div id="site-menu" className="menu-sheet" inert={!open}>
        <nav>
          {c.links.map(([label, href], i) => (
            <Link key={href} href={href} onClick={close} style={{ transitionDelay: open ? `${0.04 * i + 0.05}s` : "0s" }}>
              {label}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={lang === "fa" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
              </svg>
            </Link>
          ))}
        </nav>
        <Button href="/#contact" onClick={close} className="menu-sheet__cta">
          <i className="dot" />
          {c.start}
        </Button>
      </div>
    </header>
  );
}
