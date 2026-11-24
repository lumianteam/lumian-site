"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useLang } from "@/i18n/LanguageProvider";
import {
  ProductsLayer,
  ROW,
  SNAKE_END,
  StackLayer,
  TeamLayer,
  W,
} from "./HeroLayers";
import "./home.css";

const STAGE_MS = 5000;
const ease = [0.22, 1, 0.36, 1] as const;

/**
 * The home hero, composed like mosey.com: headline top-left, a short pitch
 * top-right, and a live "scene" in between that cycles through three stories
 * — your team → our stack → what we build — with a stage pill and tabs at the
 * bottom. Every line in it draws itself in; nothing pops.
 */
export default function HomeHero() {
  const { t, lang } = useLang();
  const h = t.home;
  const [stage, setStage] = useState(0);
  const [snake, setSnake] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);

  // ---- the snake starts exactly where the headline's last line ends ----
  const measure = useCallback(() => {
    // measured against the scene box: the snake leaves the headline (above
    // the box) and runs down into the scene
    const st = boxRef.current;
    const l2 = line2Ref.current;
    if (!st || !l2) return;
    const s = st.getBoundingClientRect();
    if (s.width < 900) return setSnake(null);
    // x from the text itself, y from its (never transformed) line wrapper
    const r = l2.getBoundingClientRect();
    const box = (l2.parentElement ?? l2).getBoundingClientRect();
    const k = W / s.width;
    const rtl = document.documentElement.dir === "rtl";
    const sx = ((rtl ? s.right - r.left : r.right - s.left) + 12) * k;
    const sy = (box.top - s.top + box.height * 0.6) * k;
    const rad = Math.max(14, (ROW - sy) / 8);
    const xr = Math.max(sx + 40, 330);
    const f = (n: number) => n.toFixed(1);
    setSnake(
      `M${f(sx)} ${f(sy)} H${f(xr)} A${rad} ${rad} 0 0 1 ${f(xr)} ${f(sy + 2 * rad)} H150 ` +
        `A${rad} ${rad} 0 0 0 150 ${f(sy + 4 * rad)} H252 A${rad} ${rad} 0 0 1 252 ${f(sy + 6 * rad)} ` +
        `H192 A${rad} ${rad} 0 0 0 192 ${ROW} H${SNAKE_END}`,
    );
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (boxRef.current) ro.observe(boxRef.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure, lang]);

  // ---- auto-advance through the stories ----
  useEffect(() => {
    const id = window.setTimeout(() => setStage((s) => (s + 1) % 3), STAGE_MS);
    return () => window.clearTimeout(id);
  }, [stage]);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.9, ease },
  });

  return (
    <section className="hx">
      <div className="mx-auto w-full max-w-[1240px] px-6">
        <div ref={stageRef} className="hx__stage">
          {/* phones only: a big wordmark above the scene (the full headline
              stays in the h1 below for search engines and screen readers) */}
          <motion.p
            className="hx__wordmark"
            aria-hidden
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
          >
            sudo studio<span className="hx__cursor" />
          </motion.p>

          {/* ---------------- headline ---------------- */}
          <h1 className="hx__title">
            <span className="hx__line">
              <motion.span {...rise(0.05)}>{h.title1}</motion.span>
            </span>
            <span className="hx__line">
              <motion.span ref={line2Ref} {...rise(0.15)}>
                {h.title2}
              </motion.span>
            </span>
          </h1>

          {/* ---------------- pitch + actions ---------------- */}
          <motion.div className="hx__desc" {...rise(0.3)}>
            <p>
              {h.descPre}
              <span className="hx__hl">{h.descAccent}</span>
              {h.descPost}
            </p>
            <div className="hx__actions">
              <Link href="/#contact" className="btn-primary">
                {t.hero.ctaPrimary}
                <Arrow />
              </Link>
              <Link href="/works" className="btn-ghost">
                {t.hero.ctaSecondary}
              </Link>
            </div>
          </motion.div>

          {/* ---------------- the live scene ---------------- */}
          <div ref={boxRef} className="hx__scenebox">
            <AnimatePresence mode="wait">
              {stage === 0 && (
                <TeamLayer key={`team-${lang}`} h={h} snake={snake} />
              )}
              {stage === 1 && <StackLayer key={`stack-${lang}`} h={h} />}
              {stage === 2 && <ProductsLayer key={`products-${lang}`} h={h} />}
            </AnimatePresence>
          </div>

          {/* ---------------- stage pill + tabs ---------------- */}
          <div className="hx__bottom">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${lang}-${stage}`}
                className="hx__event"
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.96 }}
                transition={{ duration: 0.4, ease }}
              >
                <span className="hx__event-dot" />
                {h.events[stage]}
              </motion.div>
            </AnimatePresence>

            <motion.div className="hx__tabs" role="tablist" {...rise(0.5)}>
              {h.tabs.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={i === stage}
                  className="hx__tab"
                  onClick={() => setStage(i)}
                >
                  {label}
                  {i === stage && <span className="hx__spin" aria-hidden />}
                  <span className="hx__tab-track" aria-hidden>
                    {i === stage && (
                      <span
                        key={stage}
                        className="hx__tab-fill"
                        style={{ animationDuration: `${STAGE_MS}ms` }}
                      />
                    )}
                  </span>
                </button>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Arrow() {
  return (
    <svg
      width="15"
      height="15"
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
