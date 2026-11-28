"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useProjects } from "@/data/ProjectsContext";
import type { PortfolioProject } from "@/data/portfolio";
import { useLang } from "@/i18n/LanguageProvider";
import "./works.css";

/* ---------------------------------------------------------------------------
   /works — an editorial project index.
   Left: a big typographic list of projects strung on a hairline timeline (one
   node per project; the amber fill runs down to the active one).
   Right: a sticky "screen" that wipes to the active project's cover, with its
   summary, services and a link. Hovering a row or scrolling past it makes it
   active. On phones each row becomes a card with its own cover.
--------------------------------------------------------------------------- */

type Filter = "all" | "platforms" | "commerce" | "bots";

const GROUP: Record<string, Exclude<Filter, "all">> = {
  vakilvakil: "platforms",
  salamatab: "platforms",
  tennisor: "platforms",
  pishfactor: "commerce",
  atrak: "commerce",
  "tog-academy": "commerce",
  "game-account-bot": "bots",
};

const TINT: Record<string, string> = {
  vakilvakil: "#6d8cff",
  salamatab: "#22c3b0",
  tennisor: "#9bd14a",
  pishfactor: "#ffa63d",
  "game-account-bot": "#b07cff",
  atrak: "#e0794f",
  "tog-academy": "#4fb3ff",
};

const COPY = {
  en: {
    filters: {
      all: "All",
      platforms: "Platforms",
      commerce: "Commerce & ops",
      bots: "Bots",
    },
    projects: "projects",
    view: "View case study",
    did: "What we did",
    ctaTitle: "Have a project in mind?",
    ctaBody: "Tell us what you need — we'll come back with a clear plan.",
    cta: "Start a project",
  },
  fa: {
    filters: {
      all: "همه",
      platforms: "پلتفرم‌ها",
      commerce: "فروش و عملیات",
      bots: "ربات‌ها",
    },
    projects: "پروژه",
    view: "مشاهده جزئیات پروژه",
    did: "کارهایی که انجام دادیم",
    ctaTitle: "پروژه‌ای در ذهن دارید؟",
    ctaBody: "بگویید چه می‌خواهید؛ با یک برنامه شفاف برمی‌گردیم.",
    cta: "شروع همکاری",
  },
};

const groupOf = (p: PortfolioProject) => p.group ?? GROUP[p.slug];
const tintOf = (p: PortfolioProject) => p.tint ?? TINT[p.slug] ?? "#ffa63d";

const ease = [0.22, 1, 0.36, 1] as const;
const toFa = (s: string) => s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

export default function WorksIndex() {
  const { t, lang } = useLang();
  const c = COPY[lang];
  const portfolioProjects = useProjects();
  const [filter, setFilter] = useState<Filter>("all");
  const [activeSlug, setActiveSlug] = useState(portfolioProjects[0].slug);

  const list = useMemo(
    () =>
      filter === "all"
        ? portfolioProjects
        : portfolioProjects.filter((p) => groupOf(p) === filter),
    [filter, portfolioProjects],
  );
  // the active project is always one of the visible rows
  const active = list.find((p) => p.slug === activeSlug) ?? list[0];
  const activeIndex = list.indexOf(active);

  const count = (f: Filter) =>
    f === "all"
      ? portfolioProjects.length
      : portfolioProjects.filter((p) => groupOf(p) === f).length;
  const num = (n: number) => {
    const s = String(n).padStart(2, "0");
    return lang === "fa" ? toFa(s) : s;
  };
  const L = (x: { en: string; fa: string }) => x[lang];

  // ---- scroll-spy: the row crossing the middle of the screen is active ----
  const rows = useRef<(HTMLAnchorElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const slug = (e.target as HTMLElement).dataset.slug;
            if (slug) setActiveSlug(slug);
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    rows.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, [list]);

  return (
    <div className="wy">
      {/* ---------------- header ---------------- */}
      <header className="wy__head mx-auto max-w-6xl px-6">
        <motion.span
          className="eyebrow-pill"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
        >
          <span className="eyebrow-pill__dot" />
          {t.worksPage.eyebrow}
        </motion.span>

        <div className="wy__head-row">
          <h1 className="wy__title">
            {[t.worksPage.title1, t.worksPage.title2].map((line, i) => (
              <span key={i} className="wy__line">
                <motion.span
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ delay: 0.1 + i * 0.12, duration: 0.9, ease }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.div
            className="wy__head-side"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.8, ease }}
          >
            <p>{t.worksPage.lead}</p>
            <span className="wy__count">
              <i />
              <b>{num(portfolioProjects.length)}</b> {c.projects}
            </span>
          </motion.div>
        </div>

        {/* filters */}
        <div className="wy__filters" role="tablist">
          {(Object.keys(c.filters) as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              className="wy__filter"
              onClick={() => setFilter(f)}
            >
              {c.filters[f]}
              <span className="wy__filter-n">{num(count(f))}</span>
              {filter === f && (
                <motion.span
                  layoutId="wy-ink"
                  className="wy__filter-ink"
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                />
              )}
            </button>
          ))}
        </div>
      </header>

      {/* ---------------- index + sticky screen ---------------- */}
      <div className="wy__body mx-auto max-w-6xl px-6">
        {/* the list, strung on a timeline */}
        <div className="wy__list">
          <span className="wy__rail" aria-hidden>
            <span
              className="wy__rail-fill"
              style={{
                height:
                  list.length > 1
                    ? `${(activeIndex / (list.length - 1)) * 100}%`
                    : "0%",
              }}
            />
          </span>

          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p, i) => (
              <motion.div
                key={p.slug}
                layout
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: 0.6, delay: i * 0.06, ease }}
              >
                <Link
                  ref={(el) => {
                    rows.current[i] = el;
                  }}
                  href={`/works/${p.slug}`}
                  data-slug={p.slug}
                  data-active={p.slug === active.slug}
                  className="wy__row"
                  style={{ ["--tint" as string]: tintOf(p) }}
                  onMouseEnter={() => setActiveSlug(p.slug)}
                  onFocus={() => setActiveSlug(p.slug)}
                >
                  <span className="wy__node" aria-hidden />
                  <span className="wy__idx">
                    {num(portfolioProjects.indexOf(p) + 1)}
                  </span>
                  <span className="wy__text">
                    <span className="wy__name">{L(p.name)}</span>
                    <span className="wy__cat">
                      <i />
                      {L(p.category)}
                    </span>
                  </span>
                  <span className="wy__arrow" aria-hidden>
                    <Arrow />
                  </span>

                  {/* phones: each row carries its own cover */}
                  <span className="wy__thumb">
                    <span className="wy__bar" dir="ltr">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="wy__thumb-img">
                      <Image
                        src={p.cover.src}
                        alt={L(p.cover.alt)}
                        fill
                        sizes="92vw"
                        className="object-cover object-top"
                      />
                    </span>
                  </span>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* the sticky screen */}
        <aside className="wy__stage" aria-hidden>
          <div className="wy__screen-wrap">
            <span className="wy__glow" style={{ background: tintOf(active) }} />
            <div className="wy__screen">
              <div className="wy__bar" dir="ltr">
                <i />
                <i />
                <i />
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={active.slug}
                    className="wy__url"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                  >
                    sudo.studio/works/{active.slug}
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="wy__shots">
                {/* every cover is mounted (so it's loaded); the active one wipes in on top */}
                {portfolioProjects.map((p, i) => (
                  <span
                    key={p.slug}
                    className="wy__shot"
                    data-active={p.slug === active.slug}
                  >
                    <Image
                      src={p.cover.src}
                      alt=""
                      fill
                      sizes="(max-width: 1100px) 45vw, 520px"
                      priority={i < 2}
                      className="object-cover object-top"
                    />
                  </span>
                ))}
                <span className="wy__scan" key={active.slug} />
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${active.slug}-${lang}`}
              className="wy__info"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease }}
            >
              <p className="wy__summary">{L(active.summary)}</p>
              <span className="wy__label">{c.did}</span>
              <ul className="wy__chips">
                {active.services.map((s) => (
                  <li key={s.en}>{L(s)}</li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
          <Link
            href={`/works/${active.slug}`}
            className="btn-primary wy__open"
            tabIndex={-1}
          >
            {c.view}
            <Arrow />
          </Link>
        </aside>
      </div>

      {/* ---------------- closing strip ---------------- */}
      <motion.div
        className="wy__cta mx-auto max-w-6xl px-6"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.8, ease }}
      >
        <div className="wy__cta-in">
          <div>
            <h2>{c.ctaTitle}</h2>
            <p>{c.ctaBody}</p>
          </div>
          <Link href="/#contact" className="btn-primary">
            {c.cta}
            <Arrow />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

function Arrow() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className="rtl-flip"
    >
      <path
        d="M5 12h14m0 0-6-6m6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
