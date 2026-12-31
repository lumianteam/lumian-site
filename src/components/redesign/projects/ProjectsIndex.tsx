"use client";

/* Works page, under the orbit: every project as one tidy list, so it stays
   calm however many projects there are.
   Desktop: each row is a line of text; hover one and its screenshot floats
   beside the pointer (eased, so it trails a little), with one of the
   hero's people peeking over it and saying how it went.
   Phones / touch: no hover, so every row carries its own thumbnail (and
   its person) and reads like a card. Clicking opens the project with the
   same fly-in as everywhere else. */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/i18n/LanguageProvider";
import { portfolioProjects } from "@/data/portfolio";
import { projectKit, type ProjectKit } from "@/data/projectMedia";
import { Kicker } from "../ui/SectionHeader";
import { heroBg, openProject } from "../handoff";
import { PEEPS } from "./ProjectsShowcase";
import "./projects-index.css";

const COPY = {
  fa: { kick: "$ ls ~/projects --all", title: "همه‌ی پروژه‌ها", count: (n: number) => `${n.toLocaleString("fa-IR")} پروژه`, view: "مشاهده‌ی پروژه", more: (n: number) => `مشاهده‌ی بیشتر · ${n.toLocaleString("fa-IR")} پروژه‌ی دیگر`, less: "نمایش کمتر" },
  en: { kick: "$ ls ~/projects --all", title: "All projects", count: (n: number) => `${n} projects`, view: "View project", more: (n: number) => `Show more · ${n} more`, less: "Show less" },
} as const;

const FIRST = 5; // rows shown before "show more"

const pad = (n: number, lang: "fa" | "en") => {
  const s = String(n).padStart(2, "0");
  return lang === "fa" ? Number(s).toLocaleString("fa-IR", { minimumIntegerDigits: 2 }) : s;
};
const field = (s: string) => s.split("·")[0].trim();

function Peep({ slug, lang, k }: { slug: string; lang: "fa" | "en"; k: number }) {
  const p = PEEPS[slug];
  if (!p) return null;
  return (
    <span className="pi-peep" style={{ "--c": p.cell % 5, "--r": Math.floor(p.cell / 5), "--k": k % 3 } as React.CSSProperties} aria-hidden="true">
      <span className="pi-say" dir={lang === "fa" ? "rtl" : "ltr"}>
        <b>✓</b>
        {p.say[lang]}
      </span>
      <i className="pi-peep__im" />
    </span>
  );
}

export default function ProjectsIndex() {
  const { lang } = useLang();
  const c = COPY[lang];
  const router = useRouter();
  const kits = portfolioProjects.map((p) => projectKit(p.slug)).filter((k): k is ProjectKit => !!k);
  const [hover, setHover] = useState<number | null>(null);
  const [all, setAll] = useState(false);
  const root = useRef<HTMLElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });

  /* the floating preview trails the pointer */
  useEffect(() => {
    const el = float.current;
    const sec = root.current;
    if (!el || !sec || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let x = 0, y = 0, raf = 0, on = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = () => {
      const t = target.current;
      x += (t.x - x) * (still ? 1 : 0.16);
      y += (t.y - y) * (still ? 1 : 0.16);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      raf = on ? requestAnimationFrame(loop) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = sec.getBoundingClientRect();
      const w = el.offsetWidth;
      /* sit beside the pointer, away from the text (left of it in Persian,
         right in English), switching sides when there's no room */
      const rtl = sec.dir === "rtl";
      const right = rtl ? e.clientX - 28 - w < r.left : e.clientX + 28 + w < r.right;
      target.current = { x: e.clientX - r.left + (right ? 28 : -28 - w), y: e.clientY - r.top - el.offsetHeight * 0.55 };
      if (!on) {
        on = true;
        if (!x && !y) ({ x, y } = target.current);
        raf = requestAnimationFrame(loop);
      }
    };
    const leave = () => {
      on = false;
    };
    sec.addEventListener("pointermove", move);
    sec.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      sec.removeEventListener("pointermove", move);
      sec.removeEventListener("pointerleave", leave);
    };
  }, []);

  const open = (k: ProjectKit, i: number, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const href = `/works/${k.project.slug}`;
    router.prefetch(href);
    /* fly from whichever picture is on screen: the row's own thumbnail on
       phones, the floating preview on desktop */
    const own = e.currentTarget.querySelector<HTMLElement>(".pi-thumb img");
    const img = own && own.offsetWidth ? own : float.current?.querySelectorAll<HTMLElement>(".pi-float__img")[i] ?? null;
    openProject({
      slug: k.project.slug,
      src: k.hero.src,
      ratio: k.hero.h / k.hero.w,
      img,
      bg: heroBg(),
      go: () => {
        scrollTo({ top: 0, behavior: "instant" });
        router.push(href);
      },
    });
  };

  return (
    <section ref={root} id="all-projects" className="rd pi" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang} onPointerLeave={() => setHover(null)}>
      <header className="pi-head">
        <Kicker mono>{c.kick}</Kicker>
        <h2 className="rd-h2">{c.title}</h2>
        <span className="pi-count">{c.count(kits.length)}</span>
      </header>

      <ol className="pi-list">
        {/* every link is in the page from the start (search engines follow
            them); the button only reveals the rest */}
        {kits.map((k, i) => (
          <li key={k.project.slug} hidden={!all && i >= FIRST} className={i >= FIRST ? "is-new" : undefined} style={{ "--d": i - FIRST } as React.CSSProperties}>
            <a
              className={`pi-row${hover === i ? " is-on" : ""}${hover !== null && hover !== i ? " is-dim" : ""}`}
              href={`/works/${k.project.slug}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={(e) => open(k, i, e)}
              aria-label={`${c.view}: ${k.project.name[lang]}`}
              style={{ "--pa": k.theme.accent } as React.CSSProperties}
            >
              <span className="pi-num">{pad(i + 1, lang)}</span>
              {/* phones: the row's own picture */}
              <span className="pi-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={k.project.shot.thumb} alt="" loading="lazy" decoding="async" />
                <Peep slug={k.project.slug} lang={lang} k={i} />
              </span>
              <span className="pi-text">
                <span className="pi-name">
                  <span>{k.project.name[lang]}</span>
                </span>
                <span className="pi-sum">{k.project.summary[lang]}</span>
              </span>
              <span className="pi-field">{field(k.project.category[lang])}</span>
              <span className="pi-go px-tile" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d={lang === "fa" ? "M17 17L7 7M7 15V7h8" : "M7 17L17 7M9 7h8v8"} />
                </svg>
              </span>
            </a>
          </li>
        ))}
      </ol>

      {kits.length > FIRST && (
        <div className="pi-more">
          <button
            type="button"
            className="rd-btn rd-btn--secondary rd-btn--md"
            aria-expanded={all}
            onClick={() => {
              setAll((a) => !a);
              setHover(null);
            }}
          >
            {all ? c.less : c.more(kits.length - FIRST)}
            <svg viewBox="0 0 24 24" aria-hidden="true" style={{ rotate: all ? "180deg" : "0deg" }}>
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </div>
      )}

      {/* desktop: the preview that follows the pointer */}
      <div ref={float} className={`pi-float${hover !== null ? " is-on" : ""}`} aria-hidden="true">
        <div className="pi-float__frame">
          {kits.map((k, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={k.project.slug} className={`pi-float__img${hover === i ? " is-on" : ""}`} src={k.project.shot.thumb} alt="" loading="lazy" decoding="async" />
          ))}
        </div>
        {kits.map((k, i) => (
          <span key={k.project.slug} className={`pi-float__peep${hover === i ? " is-on" : ""}`}>
            <Peep slug={k.project.slug} lang={lang} k={i} />
          </span>
        ))}
      </div>
    </section>
  );
}
