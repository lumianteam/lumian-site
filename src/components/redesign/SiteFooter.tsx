"use client";

/* The site footer, shared by every page that scrolls (home, team,
   portfolios, project pages, contact). Compact: brand + description,
   two link columns (services, studio), a contact column (phone, Telegram,
   email on the site's pixel icon tiles) with a "start a project" button,
   then a bottom row with a status note, copyright and a pixel "back to top"
   button. A halftone «Sudo Studio» wordmark (HalftoneWord) is cropped by the bottom edge. */
import Link from "next/link";
import { useLang } from "@/i18n/LanguageProvider";
import { CONTACT } from "@/data/contact";
import { SERVICES } from "@/data/services";
import BoxMark from "./BoxMark";
import HalftoneWord from "./HalftoneWord";
import Button from "./ui/Button";
import PixelIcon from "./ui/PixelIcon";
import "./site-footer.css";

const COPY = {
  fa: { contact: "ارتباط با ما", phone: "تلفن", telegram: "تلگرام", email: "ایمیل", start: "شروع پروژه", top: "بازگشت به بالا", year: "۱۴۰۵", all: "همه‌ی خدمات" },
  en: { contact: "Get in touch", phone: "Phone", telegram: "Telegram", email: "Email", start: "Start a project", top: "Back to top", year: "2026", all: "All services" },
} as const;

/* the services people look for most; the rest are one click away in /services */
const LISTED = ["web-design", "online-store", "web-development", "custom-software", "telegram-bot", "seo", "website-cost"];
const listed = SERVICES.filter((s) => LISTED.includes(s.slug));

export default function SiteFooter() {
  const { lang, t } = useLang();
  const f = t.footer;
  const c = COPY[lang];

  const cols = [
    {
      title: f.services,
      links: [...listed.map((s) => [s.name[lang], `/services/${s.slug}`]), [c.all, "/services"]],
    },
    {
      title: f.studio,
      links: [
        [f.links.work, "/works"],
        [f.links.team, "/team"],
        [f.links.contact, "/contact"],
      ],
    },
  ];

  const reach = [
    { icon: "phone" as const, label: c.phone, value: CONTACT.phone.display, href: `tel:${CONTACT.phone.tel}` },
    { icon: "telegram" as const, label: c.telegram, value: `@${CONTACT.telegram.handle}`, href: CONTACT.telegram.url },
    { icon: "mail" as const, label: c.email, value: CONTACT.email, href: `mailto:${CONTACT.email}` },
  ];

  const toTop = () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  return (
    <footer className="rd ft" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      <div className="ft-in">
        <div className="ft-top">
          <div className="ft-brand">
            <Link href="/" className="ft-logo" aria-label="sudo studio">
              <BoxMark className="ft-logo__mark" tone="auto" />
              <span>sudo studio</span>
            </Link>
            <p className="ft-desc">{f.desc}</p>
            <p className="ft-cmd" dir="ltr">
              <b>$</b> sudo = superuser do
            </p>
          </div>

          <nav className="ft-cols" aria-label="footer">
            {cols.map((col) => (
              <div key={col.title}>
                <p className="ft-h">{col.title}</p>
                <ul>
                  {col.links.map(([label, href]) => (
                    <li key={label}>
                      <Link href={href}>{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="ft-reach">
            <p className="ft-h">{c.contact}</p>
            <ul>
              {reach.map((r) => (
                <li key={r.icon}>
                  <a href={r.href} {...(r.icon === "telegram" ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    <PixelIcon name={r.icon} size="sm" />
                    <span>
                      <small>{r.label}</small>
                      <b dir="ltr">{r.value}</b>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <Button href="/contact" size="sm" className="ft-start">
              {c.start}
            </Button>
          </div>
        </div>

        <div className="ft-bottom">
          <span className="ft-status">
            <i aria-hidden="true" />
            {f.status}
          </span>
          <p className="ft-copy">
            © {c.year} <span dir="ltr">sudo studio</span>. {f.rights}
          </p>
          <button type="button" className="ft-top-btn" onClick={toTop} aria-label={c.top}>
            <PixelIcon name="up" size="sm" />
          </button>
        </div>
      </div>

      <HalftoneWord word="Sudo Studio" />
    </footer>
  );
}
