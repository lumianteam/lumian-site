"use client";

/* Rows that lead to service pages: "related services" under a service, the
   hub's groups, and the same list on a project page. */
import Link from "next/link";
import { useLang } from "@/i18n/LanguageProvider";
import { serviceBySlug } from "@/data/services";
import PixelIcon from "../ui/PixelIcon";
import "./services.css";

export default function ServiceLinks({ title, slugs, note }: { title: string; slugs: string[]; note?: string }) {
  const { lang } = useLang();
  const list = slugs.map(serviceBySlug).filter((s) => !!s);
  if (!list.length) return null;
  return (
    <section className="sv-links sv-wrap">
      <header>
        <h2>{title}</h2>
        {note && <p>{note}</p>}
      </header>
      <ul>
        {list.map((s) => (
          <li key={s.slug}>
            <Link href={`/services/${s.slug}`}>
              <PixelIcon name={s.icon} />
              <span>
                <b>{s.name[lang]}</b>
                <span>{s.short[lang]}</span>
              </span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={lang === "fa" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
