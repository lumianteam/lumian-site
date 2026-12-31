"use client";

/* One service page (/services/[slug]): what we do, what you get, how it goes,
   real projects, questions. The copy comes from data/serviceContent.ts, both
   languages at once; Persian is what the server renders. */
import Link from "next/link";
import { useLang } from "@/i18n/LanguageProvider";
import type { Block, ServiceCopy } from "@/data/serviceContent";
import { serviceBySlug } from "@/data/services";
import CtaBand from "../CtaBand";
import { FaqList } from "../Faq";
import SiteFooter from "../SiteFooter";
import SiteNav from "../SiteNav";
import Button from "../ui/Button";
import ServiceLinks from "./ServiceLinks";
import "../redesign.css";
import "../faq.css";
import "./services.css";

export type WorkCard = { slug: string; name: { fa: string; en: string }; field: { fa: string; en: string }; thumb: string };

const COPY = {
  fa: { home: "خانه", services: "خدمات", crumbs: "مسیر صفحه", start: "شروع پروژه", works: "نمونه‌کارها", inPage: "در این صفحه", projects: "چند پروژه‌ی واقعی", faq: "سؤال‌های رایج", related: "خدمات مرتبط" },
  en: { home: "Home", services: "Services", crumbs: "Breadcrumb", start: "Start a project", works: "See our work", inPage: "On this page", projects: "Real projects", faq: "Common questions", related: "Related services" },
} as const;

/** text with [[slug|words]] links to the other service pages */
function Rich({ text }: { text: string }) {
  return text.split(/(\[\[[^\]]+\]\])/).map((part, i) => {
    const link = /^\[\[([^|]+)\|([^\]]+)\]\]$/.exec(part);
    return link ? (
      <Link key={i} href={`/services/${link[1]}`}>
        {link[2]}
      </Link>
    ) : (
      part
    );
  });
}

function Part({ id, block: b }: { id: string; block: Block }) {
  return (
    <section id={id}>
      <h2>{b.h}</h2>
      {b.p?.map((p) => (
        <p key={p}>
          <Rich text={p} />
        </p>
      ))}
      {b.steps && (
        <ol className="sv-steps">
          {b.steps.map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      )}
      {b.list && (
        <ul className="sv-ticks">
          {b.list.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      )}
      {b.table && (
        <div className="sv-table" tabIndex={0} role="group" aria-label={b.h}>
          <table>
            <thead>
              <tr>
                {b.table.head.map((x) => (
                  <th key={x} scope="col">
                    {x}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.table.rows.map(([first, ...rest]) => (
                <tr key={first}>
                  <th scope="row">{first}</th>
                  {rest.map((x, i) => (
                    <td key={i}>{x}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {b.end && (
        <p>
          <Rich text={b.end} />
        </p>
      )}
    </section>
  );
}

export default function ServicePage({ slug, fa, en, works }: { slug: string; fa: ServiceCopy; en: ServiceCopy; works: WorkCard[] }) {
  const { lang } = useLang();
  const service = serviceBySlug(slug)!;
  const t = lang === "fa" ? fa : en;
  const c = COPY[lang];
  const toc = [["gets", t.gets.h], ...t.blocks.map((b, i) => [`part-${i + 1}`, b.h]), ["faq", c.faq]];

  return (
    <div className="rd sv" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      <SiteNav />
      <main>
        <header className="sv-hero">
          <div className="sv-wrap">
            <nav className="sv-crumbs" aria-label={c.crumbs}>
              <Link href="/">{c.home}</Link>
              <Link href="/services">{c.services}</Link>
              <span aria-current="page">{service.name[lang]}</span>
            </nav>
            <div className="sv-hero__in">
              <div>
                <h1>{t.h1}</h1>
                <p className="sv-lead">{t.lead}</p>
                <div className="sv-ctas">
                  <Button href="/contact">{c.start}</Button>
                  <Button variant="secondary" href="/works">
                    {c.works}
                  </Button>
                </div>
              </div>
              {/* the site's "sudo" command, printing what this work includes */}
              <div className="sv-term">
                <p dir="ltr">
                  <b>$</b> {service.cmd}
                </p>
                <ul>
                  {t.out.map((x, i) => (
                    <li key={x} style={{ "--i": i } as React.CSSProperties}>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </header>

        <div className="sv-sheet">
          <div className="sv-wrap sv-body">
            <aside className="sv-toc">
              <nav aria-label={c.inPage}>
                <p>{c.inPage}</p>
                {toc.map(([id, h]) => (
                  <a key={id} href={`#${id}`}>
                    {h}
                  </a>
                ))}
              </nav>
            </aside>

            <article className="sv-text">
              <section id="gets">
                <h2>{t.gets.h}</h2>
                <dl className="sv-gets">
                  {t.gets.items.map(([title, text]) => (
                    <div key={title}>
                      <dt>{title}</dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              {t.blocks.map((b, i) => (
                <Part key={b.h} id={`part-${i + 1}`} block={b} />
              ))}
            </article>
          </div>

          {works.length > 0 && (
            <section className="sv-wrap sv-works">
              <h2>{c.projects}</h2>
              <ul>
                {works.map((w) => (
                  <li key={w.slug}>
                    <Link href={`/works/${w.slug}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={w.thumb} alt={w.name[lang]} loading="lazy" decoding="async" />
                      <b>{w.name[lang]}</b>
                      <span>{w.field[lang]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section id="faq" className="sv-wrap sv-faq">
            <h2>{c.faq}</h2>
            <FaqList items={t.faq} />
          </section>

          <ServiceLinks title={c.related} slugs={service.related} />
        </div>
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  );
}
