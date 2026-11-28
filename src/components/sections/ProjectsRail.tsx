"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { motion } from "framer-motion";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useLang } from "@/i18n/LanguageProvider";
import { useProjects } from "@/data/ProjectsContext";
import "./projects.css";

/* ---------------------------------------------------------------------------
   Selected work — a horizontal rail of project cards over a hairline timeline.

   Desktop (≥900px, enough height, motion allowed): the block pins and the
   rail glides sideways as you scroll (ScrollTrigger pin + scrub). Under it a
   timeline has one node per project. The geometry is set up so the amber
   head of the timeline always sits under the "focus point" of the rail:
   when the scroll is exactly on a node, that project's card is centred
   above it, the line has reached it and the node pops amber.

   Everywhere else (phones, short screens, reduced motion): no pinning — the
   same rail is a native horizontal scroller (centred scroll-snap on phones)
   and the timeline follows the scroll position as a live indicator.

   The home page shows the first four projects plus an end card that leads
   to /works ("view all N projects"); the timeline has a stop for each, the
   end card's stop drawn as a diamond. The pin is deliberately short: the
   whole rail glides by over about one viewport of scrolling.

   Both modes share one progress p ∈ [0, 1]; stop i sits at p = i/(N-1).
   From it every card gets a focus value --f (1 in focus → 0 a card away):
   the focused card is full size and bright, neighbours recede (scale +
   opacity only, so it stays on the compositor).

   On top: each cover is revealed by a wipe with an amber edge as its card
   enters, the outlined index / category / name slide in after it, the card
   under the mouse tilts with a little parallax on the cover, and the
   "view case study" arrow is magnetic.
--------------------------------------------------------------------------- */

const SHOWN = 4;
const EPS = 0.04; // a node counts as reached a hair before the line touches it
const FALLOFF = 1.25; // in cards: how far the focus glow reaches

const COPY = {
  en: {
    view: "View case study",
    prev: "Previous project",
    next: "Next project",
    goTo: "Go to",
    allKicker: "The full portfolio",
    allTitle: (n: string) => `View all ${n} projects`,
    allGo: "Open the portfolio",
    allNode: "All",
  },
  fa: {
    view: "مشاهده پروژه",
    prev: "پروژه قبلی",
    next: "پروژه بعدی",
    goTo: "رفتن به",
    allKicker: "همه نمونه‌کارها",
    allTitle: (n: string) => `مشاهده همه ${n} پروژه`,
    allGo: "رفتن به نمونه‌کارها",
    allNode: "همه",
  },
} as const;

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
function digits(s: string, lang: "en" | "fa") {
  return lang === "fa" ? s.replace(/\d/g, (d) => FA_DIGITS[Number(d)]) : s;
}
function pad(n: number, lang: "en" | "fa") {
  return digits(String(n).padStart(2, "0"), lang);
}

const PIN_QUERY =
  "(min-width: 900px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function Arrow({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className="rtl-flip"
    >
      <path
        d="M5 12h14m0 0-6-6m6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Counter({
  now,
  total,
  lang,
  className = "",
}: {
  now: number;
  total: number;
  lang: "en" | "fa";
  className?: string;
}) {
  return (
    <span className={`pr__count ${className}`}>
      <span className="pr__count-win">
        <motion.span
          key={now}
          className="pr__count-now"
          initial={{ opacity: 0, y: "60%" }}
          animate={{ opacity: 1, y: "0%" }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {pad(now, lang)}
        </motion.span>
      </span>
      <span className="pr__count-sep">/</span>
      <span>{pad(total, lang)}</span>
    </span>
  );
}

const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
});

/* ---- card pointer effects: tilt + cover parallax + magnetic arrow ---- */
function onCardMove(e: ReactPointerEvent<HTMLAnchorElement>) {
  if (e.pointerType !== "mouse") return;
  const card = e.currentTarget;
  if (!card.closest('[data-fx="true"]')) return;
  const r = card.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5; // -0.5 … 0.5
  const y = (e.clientY - r.top) / r.height - 0.5;
  const s = card.style;
  s.setProperty("--ry", `${(x * 7).toFixed(2)}deg`);
  s.setProperty("--rx", `${(-y * 5).toFixed(2)}deg`);
  s.setProperty("--px", `${(-x * 12).toFixed(1)}px`);
  s.setProperty("--py", `${(-y * 9).toFixed(1)}px`);

  // the arrow leans toward the cursor once it is close
  const icon = card.querySelector<HTMLElement>(".pr__go-icon");
  if (!icon) return;
  const ir = icon.getBoundingClientRect();
  const dx = e.clientX - (ir.left + ir.width / 2);
  const dy = e.clientY - (ir.top + ir.height / 2);
  const reach = 110;
  const pull = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
  s.setProperty("--gx", `${(dx * 0.4 * pull).toFixed(1)}px`);
  s.setProperty("--gy", `${(dy * 0.4 * pull).toFixed(1)}px`);
}

function onCardLeave(e: ReactPointerEvent<HTMLAnchorElement>) {
  const s = e.currentTarget.style;
  for (const k of ["--rx", "--ry", "--px", "--py", "--gx", "--gy"]) {
    s.removeProperty(k);
  }
}

export default function ProjectsRail() {
  const { t, lang } = useLang();
  const copy = COPY[lang];
  const rtl = lang === "fa";

  // the rail's stops come from the CMS-backed project list
  const all = useProjects();
  const PROJECTS = all.slice(0, SHOWN);
  const MORE = all.slice(SHOWN); // teased on the end card
  const TOTAL = all.length;
  const N = PROJECTS.length + 1; // stops: the projects + the end card
  const END = N - 1;
  const LAST = Math.max(1, N - 1);

  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);

  const modeRef = useRef<"pin" | "swipe">("swipe");
  const fxRef = useRef(false); // focus effects on (motion allowed)
  const stRef = useRef<ScrollTrigger | null>(null);
  const posRef = useRef(0); // fractional project position, 0 … N-1
  // where an arrow / node click is heading, so quick repeat clicks stack
  const targetRef = useRef<number | null>(null);
  const targetTimer = useRef(0);
  const refreshTimer = useRef(0);
  const forceRefresh = useRef(false);
  const measuredHeight = useRef(0);

  const [reached, setReached] = useState(0);
  const [atStart, setAtStart] = useState(true);

  // progress → timeline + card focus (direct style writes, every frame) and
  // the reached index (React state; only re-renders when it changes)
  const apply = useCallback(
    (p: number) => {
      const c = Math.min(1, Math.max(0, p));
      const pos = c * LAST;
      posRef.current = pos;
      if (
        targetRef.current !== null &&
        Math.abs(pos - targetRef.current) < EPS
      ) {
        targetRef.current = null;
      }
      lineRef.current?.style.setProperty("--p", c.toFixed(4));
      if (fxRef.current) {
        itemRefs.current.forEach((el, i) => {
          if (!el) return;
          const f = Math.max(0, 1 - Math.abs(pos - i) / FALLOFF);
          el.style.setProperty("--f", f.toFixed(3));
        });
      }
      setReached(Math.min(N - 1, Math.floor(pos + EPS)));
      setAtStart(pos < EPS);
    },
    [N, LAST],
  );

  // debounced ScrollTrigger refresh. Image loads only refresh when the page
  // height actually moved (the covers sit in fixed-ratio frames, so they
  // normally don't), which avoids re-measuring mid-pin for nothing.
  const queueRefresh = useCallback((force = false) => {
    if (force) forceRefresh.current = true;
    window.clearTimeout(refreshTimer.current);
    refreshTimer.current = window.setTimeout(() => {
      const h = document.documentElement.scrollHeight;
      if (!forceRefresh.current && h === measuredHeight.current) return;
      forceRefresh.current = false;
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      measuredHeight.current = document.documentElement.scrollHeight;
    }, 220);
  }, []);

  /* ---- desktop: pin + scrub (rebuilt when the language / direction flips) */
  useGSAP(
    () => {
      const root = rootRef.current;
      const pin = pinRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!root || !pin || !viewport || !track) return;

      viewport.scrollLeft = 0;
      apply(0);

      const mm = gsap.matchMedia();
      mm.add(PIN_QUERY, () => {
        const distance = () =>
          Math.max(0, track.offsetWidth - viewport.clientWidth);
        if (distance() < 40) return;

        viewport.scrollLeft = 0; // e.g. swiped, then the window grew
        root.dataset.mode = "pin";
        modeRef.current = "pin";
        // RTL: the row overflows to the left, so it travels rightwards
        const dir = rtl ? 1 : -1;

        const tween = gsap.to(track, {
          x: () => dir * distance(),
          ease: "none",
          // `this` — the callback can fire while the tween is being created
          onUpdate(this: gsap.core.Tween) {
            apply(this.progress());
          },
          scrollTrigger: {
            trigger: pin,
            pin: true,
            start: "top top",
            // about one viewport of scrolling for the whole rail
            end: () =>
              `+=${Math.round(Math.min(distance(), window.innerHeight))}`,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            // a refresh re-measures with the tween rewound and restores it
            // silently — re-sync the timeline / focus with where it landed
            onRefresh: (self) => {
              const anim = self.animation;
              if (anim) apply(anim.progress());
            },
            // no `snap`: ScrollTrigger would force scroll-behavior:auto on
            // <html>, killing the site's smooth anchor scrolling
          },
        });
        stRef.current = tween.scrollTrigger ?? null;

        return () => {
          delete root.dataset.mode;
          modeRef.current = "swipe";
          stRef.current = null;
          apply(0);
        };
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [rtl, apply], revertOnUpdate: true },
  );

  /* ---- arm the entrances + focus effects (motion allowed only) ---- */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia(REDUCED_QUERY).matches) return;

    root.dataset.armed = "true";
    root.dataset.fx = "true";
    fxRef.current = true;
    apply(posRef.current / LAST);

    // cards reveal (wipe + text) as they come into view — vertically on
    // the way down, then sideways as the rail glides / is swiped
    const items = itemRefs.current.filter(Boolean) as HTMLLIElement[];
    const io = new IntersectionObserver(
      (entries) => {
        let k = 0;
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          const el = en.target as HTMLElement;
          el.style.setProperty("--d", `${k++ * 90}ms`);
          el.dataset.in = "true";
          io.unobserve(el);
        }
      },
      { threshold: 0.3 },
    );
    items.forEach((el) => io.observe(el));

    // the timeline draws itself once it is on screen
    const tlIo = new IntersectionObserver(
      ([en]) => {
        if (!en?.isIntersecting) return;
        root.dataset.tl = "true";
        tlIo.disconnect();
      },
      { threshold: 0.6 },
    );
    if (timelineRef.current) tlIo.observe(timelineRef.current);

    return () => {
      io.disconnect();
      tlIo.disconnect();
      fxRef.current = false;
      delete root.dataset.armed;
      delete root.dataset.fx;
      delete root.dataset.tl;
      items.forEach((el) => {
        delete el.dataset.in;
        el.style.removeProperty("--f");
      });
    };
  }, [apply, LAST]);

  /* ---- swipe mode: the timeline follows the native scroll position ---- */
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    let raf = 0;
    const onScroll = () => {
      if (modeRef.current !== "swipe") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = vp.scrollWidth - vp.clientWidth;
        // RTL scrollLeft runs 0 → -max
        apply(max > 0 ? Math.abs(vp.scrollLeft) / max : 0);
      });
    };
    vp.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      vp.removeEventListener("scroll", onScroll);
    };
  }, [apply]);

  /* ---- re-measure everything once the language switch has re-laid out
     the page (the provider flips <html dir> after our effects) and once
     web fonts are in ---- */
  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => queueRefresh(true));
    });
    document.fonts?.ready.then(() => queueRefresh(true)).catch(() => {});
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [lang, queueRefresh]);

  useEffect(
    () => () => {
      window.clearTimeout(refreshTimer.current);
      window.clearTimeout(targetTimer.current);
    },
    [],
  );

  const goTo = useCallback(
    (index: number) => {
      const i = Math.min(N - 1, Math.max(0, index));
      const f = i / LAST;
      targetRef.current = i;
      window.clearTimeout(targetTimer.current);
      targetTimer.current = window.setTimeout(() => {
        targetRef.current = null;
      }, 1200);
      const st = stRef.current;
      if (modeRef.current === "pin" && st) {
        window.scrollTo({ top: st.start + (st.end - st.start) * f });
        return;
      }
      const vp = viewportRef.current;
      if (!vp) return;
      const max = vp.scrollWidth - vp.clientWidth;
      const smooth = !window.matchMedia(REDUCED_QUERY).matches;
      vp.scrollTo({
        left: (rtl ? -1 : 1) * max * f,
        behavior: smooth ? "smooth" : "auto",
      });
    },
    [rtl, N, LAST],
  );

  const prev = () =>
    goTo((targetRef.current ?? Math.ceil(posRef.current - EPS)) - 1);
  const next = () =>
    goTo((targetRef.current ?? Math.floor(posRef.current + EPS)) + 1);
  const current = PROJECTS[Math.min(reached, PROJECTS.length - 1)];
  const allTitle = copy.allTitle(digits(String(TOTAL), lang));

  return (
    <section
      ref={rootRef}
      id="work"
      className="pr"
      dir={rtl ? "rtl" : "ltr"}
      aria-labelledby="work-title"
    >
      <div ref={pinRef} className="pr__pin">
        {/* ---- heading ---- */}
        <div className="pr__head mx-auto max-w-6xl px-6">
          <div>
            <motion.span className="eyebrow-pill" {...rise()}>
              <span className="eyebrow-pill__dot" />
              {t.work.eyebrow}
            </motion.span>
            <motion.h2
              id="work-title"
              className="pr__title display-title"
              {...rise(0.05)}
            >
              {t.work.title}
            </motion.h2>
          </div>
          <motion.div className="pr__aside" {...rise(0.1)}>
            <p className="pr__lead">{t.work.lead}</p>
            {/* desktop CTA (phones get it under the rail) */}
            <Link href="/works" className="btn-ghost pr__all pr__all--head">
              {t.work.cta}
              <Arrow />
            </Link>
          </motion.div>
        </div>

        {/* ---- the rail ---- */}
        <div ref={viewportRef} className="pr__viewport">
          <ul ref={trackRef} className="pr__track">
            {PROJECTS.map((p, i) => (
              <li
                key={p.slug}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                className="pr__item"
              >
                <div className="pr__focus">
                  <Link
                    href={`/works/${p.slug}`}
                    className="pr__card"
                    data-focus={i === reached ? "true" : undefined}
                    onPointerMove={onCardMove}
                    onPointerLeave={onCardLeave}
                  >
                    <div className="pr__window">
                      <div className="pr__bar" aria-hidden>
                        <span className="pr__dots">
                          <i />
                          <i />
                          <i />
                        </span>
                        <span className="pr__url">{p.slug}</span>
                      </div>
                      <div className="pr__shot">
                        <Image
                          src={p.cover.src}
                          alt={p.cover.alt[lang]}
                          fill
                          sizes="(max-width: 899px) 80vw, 440px"
                          onLoad={() => queueRefresh()}
                        />
                        <span className="pr__curtain" aria-hidden />
                      </div>
                    </div>

                    <div className="pr__body">
                      <div className="pr__top">
                        <span className="pr__num" aria-hidden>
                          <span className="pr__num-line">
                            {pad(i + 1, lang)}
                          </span>
                          <span className="pr__num-amber">
                            {pad(i + 1, lang)}
                          </span>
                        </span>
                        <div className="pr__heading">
                          <span className="pr__cat">{p.category[lang]}</span>
                          <h3 className="pr__name">{p.name[lang]}</h3>
                        </div>
                      </div>
                      <ul className="pr__chips">
                        {p.services.slice(0, 3).map((s) => (
                          <li key={s.en}>{s[lang]}</li>
                        ))}
                      </ul>
                      <span className="pr__go">
                        {copy.view}
                        <span className="pr__go-icon">
                          <Arrow size={13} />
                        </span>
                      </span>
                    </div>
                  </Link>
                </div>
              </li>
            ))}

            {/* ---- end card: the rest of the portfolio ---- */}
            <li
              ref={(el) => {
                itemRefs.current[END] = el;
              }}
              className="pr__item"
            >
              <div className="pr__focus">
                <Link
                  href="/works"
                  className="pr__card pr__card--end"
                  data-focus={reached === END ? "true" : undefined}
                  onPointerMove={onCardMove}
                  onPointerLeave={onCardLeave}
                >
                  <div className="pr__window">
                    <div className="pr__bar" aria-hidden>
                      <span className="pr__dots">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="pr__url">/works</span>
                    </div>
                    <div className="pr__shot pr__shot--end" aria-hidden>
                      <span className="pr__end-grid" />
                      {/* a dashed wire through the remaining covers */}
                      <span className="pr__end-wire" />
                      <span className="pr__end-deck">
                        {MORE.slice(0, 3).map((p) => (
                          <span key={p.slug} className="pr__end-thumb">
                            <Image
                              src={p.cover.src}
                              alt=""
                              fill
                              sizes="160px"
                            />
                          </span>
                        ))}
                      </span>
                      <span className="pr__end-arrow">
                        <Arrow size={26} />
                      </span>
                      <span className="pr__curtain" />
                    </div>
                  </div>

                  <div className="pr__body">
                    <div className="pr__top">
                      <span className="pr__num" aria-hidden>
                        <span className="pr__num-line">
                          {digits(`+${MORE.length}`, lang)}
                        </span>
                        <span className="pr__num-amber">
                          {digits(`+${MORE.length}`, lang)}
                        </span>
                      </span>
                      <div className="pr__heading">
                        <span className="pr__cat">{copy.allKicker}</span>
                        <h3 className="pr__name">{allTitle}</h3>
                      </div>
                    </div>
                    <ul className="pr__chips">
                      {MORE.slice(0, 3).map((p) => (
                        <li key={p.slug}>{p.name[lang]}</li>
                      ))}
                    </ul>
                    <span className="pr__go">
                      {copy.allGo}
                      <span className="pr__go-icon">
                        <Arrow size={13} />
                      </span>
                    </span>
                  </div>
                </Link>
              </div>
            </li>
          </ul>
        </div>

        {/* ---- timeline + controls ---- */}
        <div className="mx-auto max-w-6xl px-6">
          <div ref={timelineRef} className="pr__timeline">
            {/* desktop: the counter sits on the start of the wire … */}
            <Counter
              total={PROJECTS.length}
              now={Math.min(reached + 1, PROJECTS.length)}
              lang={lang}
              className="pr__count--rail"
            />
            <span className="pr__wire" aria-hidden />
            <div ref={lineRef} className="pr__line">
              <span className="pr__base" aria-hidden />
              <span className="pr__fill" aria-hidden />
              {/* the amber head + the needle that reads the rail above it */}
              <span className="pr__head-wrap" aria-hidden>
                <span className="pr__needle" />
                <span className="pr__tip" />
              </span>
              {[...PROJECTS.map((p) => p.name[lang]), allTitle].map(
                (label, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`pr__node${i === END ? " pr__node--end" : ""}`}
                    data-on={i <= reached ? "true" : undefined}
                    aria-current={i === reached ? "true" : undefined}
                    aria-label={i === END ? label : `${copy.goTo} ${label}`}
                    style={{
                      ["--x" as string]: `${(i / LAST) * 100}%`,
                      ["--i" as string]: i,
                    }}
                    onClick={() => goTo(i)}
                  >
                    <span className="pr__node-label" aria-hidden>
                      {i === END ? copy.allNode : pad(i + 1, lang)}
                    </span>
                  </button>
                ),
              )}
            </div>
            {/* … and the arrows on its end */}
            <div className="pr__arrows">
              <button
                type="button"
                className="pr__arrow pr__arrow--prev"
                aria-label={copy.prev}
                onClick={prev}
                disabled={atStart}
              >
                <Arrow />
              </button>
              <button
                type="button"
                className="pr__arrow"
                aria-label={copy.next}
                onClick={next}
                disabled={reached === N - 1}
              >
                <Arrow />
              </button>
            </div>
          </div>

          {/* phones: counter + current project, then the CTA */}
          <div className="pr__foot">
            <div className="pr__status">
              <Counter
                total={PROJECTS.length}
                now={Math.min(reached + 1, PROJECTS.length)}
                lang={lang}
              />
              <motion.span
                key={`${reached === END ? "all" : current.slug}-${lang}`}
                className="pr__now"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                {reached === END ? allTitle : current.name[lang]}
              </motion.span>
            </div>
            <Link href="/works" className="btn-ghost pr__all pr__all--foot">
              {t.work.cta}
              <Arrow />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
