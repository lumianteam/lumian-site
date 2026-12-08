"use client";

/* Closing call to action — a full-width deep band. Its top and bottom edges
   break into small pixels that taper away from the band (every pixel stays
   attached; a few teal tips softly glow). Inside, on plain black: the hero's
   box and the text on one side, the two buttons on the other. */
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import BoxMark from "./BoxMark";
import Button from "./ui/Button";
import "./cta-band.css";

const EMAIL = "lumian.team@gmail.com";

const COPY = {
  fa: {
    cmd: "sudo start --project",
    title: "ایده‌ای دارید؟ بیایید فراتر از انتظار بسازیمش.",
    lead: "از نخستین گفت‌وگو تا راه‌اندازی، کنار شما هستیم.",
    cta: "شروع پروژه",
    cta2: "مشاهده‌ی نمونه‌کارها",
    subject: "شروع پروژه با سودو استودیو",
  },
  en: {
    cmd: "sudo start --project",
    title: "Have an idea? Let's build it beyond expectations.",
    lead: "From the first conversation to launch, we're with you.",
    cta: "Start a project",
    cta2: "See our work",
    subject: "Starting a project with sudo studio",
  },
} as const;

/* Deterministic pixel pattern (same on server and client). Each column grows
   straight out of the band as a stack of up to five pixels, each row less
   likely than the last — a soft, tapering dissolve where nothing floats.
   Teal only ever sits on a stack's tip; some of those tips glow. */
const ROWS = [0.94, 0.66, 0.42, 0.24, 0.1];
function edge(cols: number, seed: number) {
  let a = seed;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const cells: { x: number; r: number; teal: boolean; glow: boolean; d: number }[] = [];
  for (let x = 0; x < cols; x++) {
    let h = 0;
    while (h < ROWS.length && rnd() < ROWS[h]) h++;
    const tealTip = h >= 2 && rnd() < 0.2;
    const glow = tealTip && rnd() < 0.5;
    for (let r = 0; r < h; r++)
      cells.push({ x, r, teal: tealTip && r === h - 1, glow: glow && r === h - 1, d: Math.abs(x - cols / 2) / cols + r * 0.1 + rnd() * 0.08 });
  }
  return cells;
}

function PixelEdge({ cols, seed, bottom }: { cols: number; seed: number; bottom?: boolean }) {
  const cells = edge(cols, seed);
  const n = ROWS.length;
  return (
    <svg className="cb-edge" viewBox={`0 0 ${cols} ${n}`} preserveAspectRatio="xMidYMid meet" shapeRendering="crispEdges" aria-hidden="true">
      {cells.map((c) => (
        <rect
          key={`${c.x}-${c.r}`}
          x={c.x}
          y={bottom ? c.r : n - 1 - c.r}
          width={1.04}
          height={1.04}
          className={c.glow ? "is-teal is-glow" : c.teal ? "is-teal" : undefined}
          style={{ transitionDelay: `${(c.d * 0.9).toFixed(2)}s`, animationDelay: `${(c.d * 9).toFixed(2)}s` }}
        />
      ))}
    </svg>
  );
}

export default function CtaBand() {
  const { lang } = useLang();
  const c = COPY[lang];
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* the band sits on the same colour as the section right above it, on
     every page — read that section's background (or, if it's transparent,
     the nearest ancestor's) and follow it when the theme changes */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const clear = (c: string) => c === "transparent" || /rgba\(.*,\s*0\)$/.test(c);
    const match = () => {
      let prev = el.previousElementSibling as HTMLElement | null;
      for (let n: HTMLElement | null = el; !prev && n?.parentElement; n = n.parentElement) prev = n.parentElement.previousElementSibling as HTMLElement | null;
      for (let n: HTMLElement | null = prev ?? el.parentElement; n; n = n.parentElement) {
        /* read the settled colour, not one halfway through a theme fade */
        const was = n.style.transition;
        n.style.transition = "none";
        const bg = getComputedStyle(n).backgroundColor;
        n.style.transition = was;
        if (!clear(bg)) {
          el.style.backgroundColor = bg;
          return;
        }
      }
      el.style.backgroundColor = "";
    };
    match();
    const mo = new MutationObserver(match);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);

  return (
    <section ref={ref} id="contact" className={`rd cb${on ? " is-on" : ""}`} dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      <div className="cb-wide">
        <PixelEdge cols={120} seed={7} />
      </div>
      <div className="cb-narrow">
        <PixelEdge cols={56} seed={7} />
      </div>
      <div className="cb-band" data-surface="dark">
        <div className="cb-inner">
          <div className="cb-main">
            <span className="cb-box" aria-hidden="true">
              <BoxMark />
            </span>
            <div className="cb-text">
              <span className="cb-cmd" dir="ltr">
                <i>$</i> {c.cmd}
                <b className="cb-caret" />
              </span>
              <h2>{c.title}</h2>
              <p className="cb-lead">{c.lead}</p>
            </div>
          </div>
          <div className="cb-ctas">
            <Button href={`mailto:${EMAIL}?subject=${encodeURIComponent(c.subject)}`}>{c.cta}</Button>
            <Button variant="secondary" href="/works">
              {c.cta2}
            </Button>
          </div>
        </div>
      </div>
      <div className="cb-wide">
        <PixelEdge cols={120} seed={19} bottom />
      </div>
      <div className="cb-narrow">
        <PixelEdge cols={56} seed={19} bottom />
      </div>
    </section>
  );
}
