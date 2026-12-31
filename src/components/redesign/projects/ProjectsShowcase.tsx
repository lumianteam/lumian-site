"use client";

/* Home "Projects" — one row of notched project cards drifting slowly
   sideways; it stops while the pointer (or keyboard focus) is on it.
   Each card: the project's screenshot in black and white (colour comes back
   on hover, keyboard focus or tap), a small field pill on top, and a rounded
   notch bitten out of the cover's bottom corner holding the "open" arrow on
   the same stepped-pixel tile as the "why us" icons. Name, summary and two
   service tags sit underneath.
   Above each card, one of the hero's people peeks over the top as if
   using that product; on hover they pop up a little and say how it went,
   in the hero's speech-bubble style.
   The row is the list twice over, so the drift loops without a seam.
   Phones (and reduced motion) get a still row you swipe instead.
   Clicking flies the screenshot into the project page, the same way the
   works page opens a project (handoff.ts).
   variant "home": the selected projects (SLUGS). variant "more": at the foot
   of a project page, every other project (`exclude` = the one being
   viewed), a little more compact, titled "More projects".
   variant "all": the foot of the works page — every project (built-in and
   the ones added from the panel), titled "All projects", no button. */
import { useRouter } from "next/navigation";
import { useLang } from "@/i18n/LanguageProvider";
import { projectKit, type ProjectKit } from "@/data/projectMedia";
import { portfolioProjects } from "@/data/portfolio";
import Button from "../ui/Button";
import { Kicker } from "../ui/SectionHeader";
import { heroBg, openProject } from "../handoff";
import "./projects.css";

const SLUGS = ["rahdari", "buddy", "tennisor", "tog-academy", "vakilvakil", "discant", "pet-online"];

const COPY = {
  fa: { kick: "$ ls ~/projects", title: "نمونه پروژه‌ها", more: "پروژه‌های دیگر", everything: "همه‌ی پروژه‌ها", all: "مشاهده‌ی همه‌ی پروژه‌ها", allShort: "مشاهده‌ی همه", view: "مشاهده‌ی پروژه" },
  en: { kick: "$ ls ~/projects", title: "Selected projects", more: "More projects", everything: "All projects", all: "See all projects", allShort: "See all", view: "View project" },
} as const;

/* who peeks over each card (a cell of the hero's sprite, 5 × 4) and what
   they say about the product on hover */
export const PEEPS: Record<string, { cell: number; say: { fa: string; en: string } }> = {
  rahdari: { cell: 3, say: { fa: "صورت‌وضعیت تأیید شد!", en: "Statement approved!" } },
  buddy: { cell: 9, say: { fa: "حساب پروژه‌هام بالاخره مرتب شد!", en: "My projects finally add up!" } },
  tennisor: { cell: 7, say: { fa: "زمین ساعت ۶ رو گرفتم!", en: "Got the 6 pm court!" } },
  "tog-academy": { cell: 10, say: { fa: "دوره‌ی عکاسی رو خریدم.", en: "Bought the photo course." } },
  vakilvakil: { cell: 12, say: { fa: "وکیلم رو پیدا کردم.", en: "Found my lawyer." } },
  discant: { cell: 17, say: { fa: "میز امشب رزرو شد!", en: "Tonight's table: booked!" } },
  "pet-online": { cell: 1, say: { fa: "نوبت دامپزشکی گرفتم.", en: "Vet visit booked." } },
  salamatab: { cell: 13, say: { fa: "نوبت دکتر رو گرفتم.", en: "Doctor's visit booked." } },
  pishfactor: { cell: 14, say: { fa: "پیش‌فاکتور رو فرستادم.", en: "Proforma sent!" } },
  "game-account-bot": { cell: 6, say: { fa: "اکانت بازی‌ام رو خریدم!", en: "Got my game account!" } },
  atrak: { cell: 5, say: { fa: "بار امروز رسید.", en: "Today's load arrived." } },
};

/* the first part of "LegalTech · Booking & Practice Management" */
const field = (s: string) => s.split("·")[0].trim();

export default function ProjectsShowcase({ variant = "home", exclude }: { variant?: "home" | "more" | "all"; exclude?: string }) {
  const { lang } = useLang();
  const c = COPY[lang];
  const router = useRouter();
  const all = variant === "all";
  const more = variant === "more" || all; // "all" shares the compact look
  const slugs = more ? portfolioProjects.map((p) => p.slug).filter((s) => s !== exclude) : SLUGS;
  const kits = slugs.map((s) => projectKit(s)).filter((k): k is ProjectKit => !!k);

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
      bg: heroBg(),
      /* the veil covers the page by now: start the project page at its top */
      go: () => {
        scrollTo({ top: 0, behavior: "instant" });
        router.push(href);
      },
    });
  };

  const allButton = (
    <Button href="/works">
      <span className="pw-all-long">{c.all}</span>
      <span className="pw-all-short">{c.allShort}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={lang === "fa" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
      </svg>
    </Button>
  );

  return (
    <section id={all ? "all-projects" : more ? "more-projects" : "projects"} className={`rd pw-sec${more ? " is-more" : ""}`} dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      <header className="pw-head">
        <div className="pw-head__text">
          <Kicker mono>{c.kick}</Kicker>
          <h2 className="rd-h2">{all ? c.everything : more ? c.more : c.title}</h2>
        </div>
        {/* project pages: the "all work" button sits beside the title */}
        {more && !all && allButton}
      </header>

      <div className="pw-row">
        <ul className="pw-track" style={{ "--n": kits.length } as React.CSSProperties}>
          {[...kits, ...kits].map((k, i) => {
            const copy = i >= kits.length; // the second pass, for the loop
            const peep = PEEPS[k.project.slug];
            return (
              <li key={`${k.project.slug}-${i}`} className={copy ? "is-copy" : undefined} aria-hidden={copy || undefined}>
                {peep && (
                  <span className="pw-peep" style={{ "--c": peep.cell % 5, "--r": Math.floor(peep.cell / 5), "--k": i % 3 } as React.CSSProperties} aria-hidden="true">
                    <span className="pw-say" dir={lang === "fa" ? "rtl" : "ltr"}>
                      <b>✓</b>
                      {peep.say[lang]}
                    </span>
                    <i className="pw-peep__im" />
                  </span>
                )}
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

      {!more && <div className="pw-all">{allButton}</div>}
    </section>
  );
}
