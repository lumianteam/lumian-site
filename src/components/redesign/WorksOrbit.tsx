"use client";

/* Works page hero. Project screenshots ride a big circle around the headline.
   Click a card: the orbit eases to a stop with that card swung into view.
   Click it again: it grows to fill the screen and becomes the project page.
   Click anywhere else (or Esc) and the orbit starts turning again. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/i18n/LanguageProvider";
import { getPortfolioProject } from "@/data/portfolio";
import SiteNav from "./SiteNav";
import Button from "./ui/Button";
import { Kicker } from "./ui/SectionHeader";
import { heroBg, landOn, openProject, takeReturn } from "./handoff";
import "./redesign.css";
import "./works.css";

/* the built-in orbit (used until the admin picks projects in the panel):
   screenshots 2000 px wide, their heights listed */
const BUILT_IN: { slug: string; src: string; h?: number }[] = [
  { slug: "buddy", src: "/images/projects/buddy/landing", h: 1095 },
  { slug: "tennisor", src: "/images/projects/tennisor/home", h: 1090 },
  { slug: "tog-academy", src: "/images/projects/tog-academy/home", h: 1091 },
  { slug: "vakilvakil", src: "/images/projects/lawyer-platform/home", h: 1093 },
  { slug: "buddy", src: "/images/projects/buddy/finance", h: 1098 },
  { slug: "discant", src: "/images/projects/discant/home", h: 1098 },
  { slug: "pet-online", src: "/images/projects/pet-online/home", h: 1095 },
  { slug: "buddy", src: "/images/projects/buddy/health", h: 1091 },
];

type Card = { slug: string; full: string; thumb: string; ratio: number };
export const ORBIT_MAX = 6;

const DEFAULT_CARDS: Card[] = BUILT_IN.map((k) => ({ slug: k.slug, full: `${k.src}.webp`, thumb: `${k.src}-thumb.webp`, ratio: (k.h ?? 1095) / 2000 }));

/** the admin's picks (up to six, one card each), else the built-in orbit */
function cardsFor(slugs: string[] | null | undefined): Card[] {
  if (!slugs?.length) return DEFAULT_CARDS;
  const out: Card[] = [];
  for (const slug of slugs.slice(0, ORBIT_MAX)) {
    const known = DEFAULT_CARDS.find((c) => c.slug === slug);
    const p = getPortfolioProject(slug);
    if (known) out.push(known);
    else if (p) out.push({ slug, full: p.shot.full, thumb: p.shot.thumb, ratio: p.cover.height / p.cover.width });
  }
  return out.length ? out : DEFAULT_CARDS;
}

const COPY = {
  fa: {
    kick: "نمونه‌کارها",
    h1: ["کارهایی که", "فراتر از انتظار", "ساختیم."],
    lead: "روی هر کار بزن تا مدار بایستد؛ دوباره بزن تا باز شود.",
    cta: "پروژه‌ی تو بعدی است",
    cta2: "بازگشت به خانه",
    open: "دوباره بزن تا باز شود",
    count: (n: number) => `${n.toLocaleString("fa-IR")} پروژه`,
  },
  en: {
    kick: "Selected work",
    h1: ["Work we built", "beyond expectations", ""],
    lead: "Tap a project to stop the orbit; tap it again to open it.",
    cta: "Yours could be next",
    cta2: "Back to home",
    open: "Tap again to open",
    count: (n: number) => `${n} projects`,
  },
} as const;

const SPIN = (Math.PI * 2) / 46; // one turn every 46s

export default function WorksOrbit({ slugs }: { slugs?: string[] | null }) {
  const { lang } = useLang();
  const c = COPY[lang];
  const router = useRouter();
  const rootRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tagRef = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [opening, setOpening] = useState(false);
  const selRef = useRef<number | null>(null);
  const hoverRef = useRef(false);
  const key = slugs?.join(",") ?? "";
  // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed by the slugs' text, not the array's identity
  const CARDS = useMemo(() => cardsFor(slugs), [key]);
  const projects = new Set(CARDS.map((k) => k.slug)).size;

  /* the orbit itself: one rAF loop writes every card's position */
  useEffect(() => {
    const root = rootRef.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = CARDS.length, step = (Math.PI * 2) / n;
    let base = -Math.PI / 2, speed = SPIN, raf = 0, last = performance.now();
    let W = 0, H = 0, R = 0, CY = 0, narrow = false;
    const measure = () => {
      W = root.clientWidth;
      H = root.clientHeight;
      narrow = W < 700;
      R = narrow ? Math.min(W * 0.74, H * 0.42) : Math.min(W * 0.4, H * 0.58, 600);
      CY = H * (narrow ? 0.5 : 0.53);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);

    /* when a card is picked, turn the orbit so it rests where it's fully visible:
       the nearer side on desktop, the bottom on phones */
    const restFor = (i: number) => {
      const a = base + i * step;
      const goals = narrow ? [Math.PI / 2] : [0, Math.PI];
      let best = 0, bestD = Infinity;
      for (const gl of goals) {
        const d = Math.atan2(Math.sin(gl - a), Math.cos(gl - a));
        if (Math.abs(d) < bestD) {
          bestD = Math.abs(d);
          best = d;
        }
      }
      return base + best;
    };
    let target: number | null = null, targetFor: number | null = null;

    /* coming back from a project: park its card at its resting spot at once,
       fly the image home onto it, then let the orbit turn again */
    const ret = takeReturn();
    if (ret) {
      let i = CARDS.findIndex((k) => k.slug === ret.slug && k.full === ret.src);
      if (i < 0) i = CARDS.findIndex((k) => k.slug === ret.slug);
      if (i >= 0) {
        selRef.current = i;
        const card = cardRefs.current[i];
        /* plain DOM classes: this must apply before the first paint */
        card?.classList.add("is-landing");
        root.classList.add("is-home");
        const settle = () => {
          card?.classList.remove("is-landing");
          root.classList.remove("is-home");
        };
        /* safety net: never leave cards hidden if the flight can't run
           (e.g. the tab was in the background) */
        const guard = setTimeout(() => {
          settle();
          document.querySelectorAll(".po-img, .po-veil").forEach((n) => n.remove());
          if (selRef.current === i) selRef.current = null;
        }, 3200);
        base = restFor(i);
        target = base;
        targetFor = i;
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const img = card?.querySelector("img");
            if (!img) return settle();
            landOn(ret.src, ret.rect, img, () => {
              clearTimeout(guard);
              settle();
              setTimeout(() => {
                if (selRef.current === i) selRef.current = null;
              }, 900);
            });
          }),
        );
      }
    }

    const frame = (ms: number) => {
      const dt = Math.min(0.05, (ms - last) / 1000);
      last = ms;
      const s = selRef.current;
      if (s !== null) {
        if (targetFor !== s) {
          target = restFor(s);
          targetFor = s;
        }
        base += (target! - base) * Math.min(1, dt * 4.5);
        speed = 0;
      } else {
        targetFor = null;
        const want = still ? 0 : hoverRef.current ? SPIN * 0.35 : SPIN;
        speed += (want - speed) * Math.min(1, dt * 2.5);
        base += speed * dt;
      }
      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const a = base + i * step;
        const x = W / 2 + Math.cos(a) * R, y = CY + Math.sin(a) * R;
        el.style.transform = `translate3d(${(x - el.offsetWidth / 2).toFixed(1)}px,${(y - el.offsetHeight / 2).toFixed(1)}px,0)`;
        if (i === s && tagRef.current) {
          const t = tagRef.current;
          const below = y + el.offsetHeight * 0.68 + 14;
          const tx = Math.min(W - t.offsetWidth / 2 - 12, Math.max(t.offsetWidth / 2 + 12, x));
          t.style.transform = `translate3d(${(tx - t.offsetWidth / 2).toFixed(1)}px,${(below > H - t.offsetHeight - 12 ? y - el.offsetHeight * 0.68 - t.offsetHeight - 14 : below).toFixed(1)}px,0)`;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [CARDS]);

  const pick = useCallback((i: number | null) => {
    selRef.current = i;
    setSel(i);
  }, []);

  /* second click: the card flies into the project's hero while the page
     fades to that project's colour, then the route changes */
  const open = useCallback(
    (i: number) => {
      const card = CARDS[i];
      const href = `/works/${card.slug}`;
      router.prefetch(href);
      setOpening(true);
      openProject({
        slug: card.slug,
        src: card.full,
        ratio: card.ratio,
        img: cardRefs.current[i]?.querySelector("img"),
        bg: heroBg(),
        go: () => router.push(href),
      });
    },
    [router, CARDS],
  );

  /* Esc or a click on empty space starts the orbit again */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && pick(null);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [pick]);

  const selCard = sel !== null ? CARDS[sel] : null;
  const selProject = selCard ? getPortfolioProject(selCard.slug) : null;

  return (
    <section
      ref={rootRef}
      className={`rd wo${sel !== null ? " has-sel" : ""}${opening ? " is-opening" : ""}`}
      dir={lang === "fa" ? "rtl" : "ltr"}
      lang={lang}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest(".wo-card, .wo-tag, .nav, .wo-copy a")) pick(null);
      }}
    >
      <div className="bg" aria-hidden="true">
        <div className="dome" />
        <div className="grid" />
      </div>
      <SiteNav />

      <div className="wo-orbit" onPointerEnter={() => (hoverRef.current = true)} onPointerLeave={() => (hoverRef.current = false)}>
        {CARDS.map((k, i) => {
          const p = getPortfolioProject(k.slug);
          const name = p ? p.name[lang] : k.slug;
          return (
            <button
              key={`${k.full}-${i}`}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              type="button"
              className={`wo-card${sel === i ? " is-sel" : ""}`}
              aria-label={sel === i ? `${name} — ${c.open}` : name}
              aria-pressed={sel === i}
              onClick={() => (sel === i ? open(i) : pick(i))}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={k.thumb} alt="" draggable={false} loading={i < 4 ? "eager" : "lazy"} />
            </button>
          );
        })}
      </div>

      <div ref={tagRef} className={`wo-tag${selProject ? " on" : ""}`} aria-live="polite">
        {selProject && sel !== null && (
          <button type="button" onClick={() => open(sel)}>
            <b>{selProject.name[lang]}</b>
            <span>{selProject.category[lang]}</span>
            <em>
              {c.open}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={lang === "fa" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
              </svg>
            </em>
          </button>
        )}
      </div>

      <div className="wo-copy">
        <Kicker className="kick">
          {c.kick} · {c.count(projects)}
        </Kicker>
        <h1>
          {c.h1[0]}
          <br />
          <em>{c.h1[1]}</em> {c.h1[2]}
        </h1>
        <p className="lead">{c.lead}</p>
        <div className="ctas">
          <Button href="/contact">{c.cta}</Button>
          <Button variant="secondary" href="/">
            {c.cta2}
          </Button>
        </div>
      </div>
    </section>
  );
}
