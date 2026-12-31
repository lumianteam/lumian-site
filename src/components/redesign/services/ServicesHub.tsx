"use client";

/* /services: every service, grouped by what the visitor came to do. */
import { useLang } from "@/i18n/LanguageProvider";
import CtaBand from "../CtaBand";
import SiteFooter from "../SiteFooter";
import SiteNav from "../SiteNav";
import ServiceLinks from "./ServiceLinks";
import "../redesign.css";
import "./services.css";

const GROUPS = [
  { slugs: ["web-design", "corporate-website", "online-store"], fa: ["ساخت سایت", "سایت تازه می‌خواهید یا سایت فعلی دیگر جواب نمی‌دهد."], en: ["Websites", "You need a new site, or the current one no longer does the job."] },
  { slugs: ["web-development", "custom-software", "web-app", "admin-panel", "telegram-bot"], fa: ["برنامه‌نویسی", "چیزی لازم دارید که با قالب و نرم‌افزار آماده درست نمی‌شود."], en: ["Programming", "You need something themes and ready-made software can't do."] },
  { slugs: ["ui-ux-design", "seo", "website-support"], fa: ["طراحی، سئو و نگهداری", "محصول دارید و می‌خواهید بهتر دیده شود و بهتر کار کند."], en: ["Design, SEO and care", "You have a product and want it to be found and to work better."] },
  { slugs: ["website-cost"], fa: ["پیش از شروع", "هنوز دارید حساب‌وکتاب می‌کنید."], en: ["Before you start", "You're still doing the maths."] },
];

const COPY = {
  fa: { h1: "خدمات طراحی سایت و برنامه‌نویسی", lead: "از یک صفحه‌ی معرفی ساده تا سامانه‌ای که کل شرکت با آن کار می‌کند. هر خدمت صفحه‌ی خودش را دارد: چه تحویل می‌گیرید، کار چطور پیش می‌رود و سؤال‌هایی که معمولاً پرسیده می‌شود." },
  en: { h1: "Web design and development services", lead: "From a simple company page to the system a whole business runs on. Each service has its own page: what you get, how the work goes, and the questions people usually ask." },
} as const;

export default function ServicesHub() {
  const { lang } = useLang();
  const c = COPY[lang];
  return (
    <div className="rd sv" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      <SiteNav />
      <main>
        <header className="sv-hero is-hub">
          <div className="sv-wrap">
            <p className="sv-cmd" dir="ltr">
              <b>$</b> ls /services
            </p>
            <h1>{c.h1}</h1>
            <p className="sv-lead">{c.lead}</p>
          </div>
        </header>
        <div className="sv-sheet is-hub">
          {GROUPS.map((g) => (
            <ServiceLinks key={g.slugs[0]} title={g[lang][0]} note={g[lang][1]} slugs={g.slugs} />
          ))}
        </div>
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  );
}
