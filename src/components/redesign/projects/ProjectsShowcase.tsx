"use client";

/* Home "Projects" — one row of notched project cards drifting slowly
   sideways; it stops while the pointer (or keyboard focus) is on it.
   Each card: the project's screenshot in black and white (colour comes back
   on hover, keyboard focus or tap), a small field pill on top, and a rounded
   notch bitten out of the cover's bottom corner holding the "open" arrow on
   the same stepped-pixel tile as the "why us" icons. Name, summary and two
   service tags sit underneath.
   The row is the list twice over, so the drift loops without a seam.
   Phones (and reduced motion) get a still row you swipe instead.
   Clicking flies the screenshot into the project page, the same way the
   works page opens a project (handoff.ts). */
import { useRouter } from "next/navigation";
import { useLang } from "@/i18n/LanguageProvider";
import { projectKit, type ProjectKit } from "@/data/projectMedia";
import Button from "../ui/Button";
import { Kicker } from "../ui/SectionHeader";
import { openProject } from "../handoff";
import "./projects.css";

const SLUGS = ["buddy", "tennisor", "tog-academy", "vakilvakil", "discant", "pet-online"];

const COPY = {
  fa: { kick: "$ ls ~/projects", title: "کارهایی که ساخته‌ایم", all: "مشاهده‌ی همه‌ی پروژه‌ها", view: "مشاهده‌ی پروژه" },
  en: { kick: "$ ls ~/projects", title: "Things we've built", all: "See all projects", view: "View project" },
} as const;

/* the first part of "LegalTech · Booking & Practice Management" */
const field = (s: string) => s.split("·")[0].trim();

export default function ProjectsShowcase() {
  const { lang } = useLang();
  const c = COPY[lang];
  const router = useRouter();
  const kits = SLUGS.map((s) => projectKit(s)).filter((k): k is ProjectKit => !!k);

  const open = (kit: ProjectKit, e: React.MouseEvent<HTMLAnchorElement>) => {
    /* new tab / window: let the browser do it */
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const href = `/works/${kit.project.slug}`;
    router.prefetch(href);
    openProject({
      slug: kit.project.slug,
      src: kit.hero.src,
      ratio: kit.hero.h / kit.hero.w,
      img: e.currentTarget.querySelector<HTMLElement>(".pw-cover"),
      bg: document.documentElement.dataset.theme === "dark" ? kit.theme.deep : kit.theme.tint,
      /* the veil covers the page by now: start the project page at its top */
      go: () => {
        scrollTo({ top: 0, behavior: "instant" });
        router.push(href);
      },
    });
  };

  return (
    <section id="projects" className="rd pw-sec" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      <header className="pw-head">
        <Kicker mono>{c.kick}</Kicker>
        <h2 className="rd-h2">{c.title}</h2>
      </header>

      <div className="pw-row">
        <ul className="pw-track" style={{ "--n": kits.length } as React.CSSProperties}>
          {[...kits, ...kits].map((k, i) => {
            const copy = i >= kits.length; // the second pass, for the loop
            return (
              <li key={`${k.project.slug}-${i}`} className={copy ? "is-copy" : undefined} aria-hidden={copy || undefined}>
                <a
                  className="pw-card"
                  href={`/works/${k.project.slug}`}
                  onClick={(e) => open(k, e)}
                  tabIndex={copy ? -1 : undefined}
                  aria-label={`${c.view}: ${k.project.name[lang]}`}
                  dir={lang === "fa" ? "rtl" : "ltr"}
                >
                  <span className="pw-media">
                    <span className="pw-cover">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={k.hero.src} alt={k.project.cover.alt[lang]} loading="lazy" decoding="async" />
                      <span className="pw-badge">{field(k.project.category[lang])}</span>
                    </span>
                    {/* the notch: a block with a concave corner, and a fillet
                        at each end where the cut meets the cover's edges */}
                    <i className="pw-notch" aria-hidden="true" />
                    <i className="pw-fillet pw-fillet--side" aria-hidden="true" />
                    <i className="pw-fillet pw-fillet--foot" aria-hidden="true" />
                    <span className="pw-go" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d={lang === "fa" ? "M17 17L7 7M7 15V7h8" : "M7 17L17 7M9 7h8v8"} />
                      </svg>
                    </span>
                  </span>
                  <h3>{k.project.name[lang]}</h3>
                  <p>{k.project.summary[lang]}</p>
                  <ul className="pw-tags">
                    {k.project.services.slice(0, 2).map((s, j) => (
                      <li key={j}>{s[lang]}</li>
                    ))}
                  </ul>
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="pw-all">
        <Button href="/works">
          {c.all}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={lang === "fa" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
          </svg>
        </Button>
      </div>
    </section>
  );
}
