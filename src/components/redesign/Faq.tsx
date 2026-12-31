"use client";

/* Frequently asked questions — the section before the call to action on the
   home page. Native <details>, so every answer is in the HTML (readable by
   search engines and without JavaScript). The same list is the page's
   FAQPage structured data (app/page.tsx). */
import { useLang } from "@/i18n/LanguageProvider";
import { HOME_FAQ, type QA } from "./faqData";
import SectionHeader from "./ui/SectionHeader";
import "./faq.css";

const COPY = {
  fa: { kick: "سؤالات متداول", title: "پرسش‌های رایج درباره‌ی طراحی سایت", lead: "پاسخ کوتاه به سؤال‌هایی که معمولاً پیش از شروع پروژه پرسیده می‌شود." },
  en: { kick: "FAQ", title: "Common questions about building your site", lead: "Short answers to what people usually ask before a project starts." },
} as const;

/** the questions themselves; the service pages use the same list */
export function FaqList({ items }: { items: QA[] }) {
  return (
    <div className="fq-list">
      {items.map((x, i) => (
        <details key={x.q} className="fq-item" open={i === 0}>
          <summary>
            <h3>{x.q}</h3>
            <i aria-hidden="true" />
          </summary>
          <p>{x.a}</p>
        </details>
      ))}
    </div>
  );
}

export default function Faq() {
  const { lang } = useLang();
  const c = COPY[lang];
  return (
    <section id="faq" className="rd fq" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang} aria-labelledby="faq-title">
      <SectionHeader kicker={c.kick} title={<span id="faq-title">{c.title}</span>} lead={c.lead} />
      <FaqList items={HOME_FAQ[lang]} />
    </section>
  );
}
