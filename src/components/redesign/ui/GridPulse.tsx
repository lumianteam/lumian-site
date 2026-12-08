"use client";

/* A fine grid that takes colour where the pointer passes and lets it go a
   moment later, with a few cells lighting on their own so it's never dead.
   After the 21st.dev "grid-pulse" (carolinaraulino), rebuilt for the site:
   plain CSS instead of Tailwind, and instead of a rainbow the cells use the
   brand's own pale teal/mint tints (deeper, dimmer ones in dark theme).

   Place it inside a positioned container, under the content. Cells near
   elements matching `avoid` (looked up in the grid's parent) go faint, so
   text stays readable. Decoration only: hidden from assistive tech, ignores
   the pointer itself, one canvas that sleeps when nothing is lit, paused off
   screen, and off entirely for reduced motion. */
import { useEffect, useRef } from "react";
import "./grid-pulse.css";

/* brand tints a cell can take — several, so a sweep reads as a soft field */
const LIGHT = ["#d3f4f0", "#c4efea", "#b3e8e4", "#a6e5df", "#bfeee9"];
const DARK = ["rgba(62,207,196,0.2)", "rgba(62,207,196,0.15)", "rgba(62,207,196,0.24)", "rgba(43,181,171,0.2)", "rgba(62,207,196,0.12)"];
const FAINT = 0.15; // how faint a cell goes right behind text
const FADE = 2.2; // cells it takes to come back to full strength
const PAD = 5; // clearing around each line of text, px
const FADE_IN = 160;
const FADE_OUT = 750;

type Cell = { col: number; row: number; colour: string; dim: number; born: number; until: number };

const easeOut = (t: number) => 1 - (1 - t) ** 2;
const easeIn = (t: number) => t * t;

export default function GridPulse({
  cell = 26,
  reach = 2.6,
  ambient = 2,
  maxLit = 180,
  avoid = "[data-grid-avoid]",
  className = "",
}: {
  /** cell size in px (the hairlines and the lit cells share it) */
  cell?: number;
  /** how far from the pointer a cell can still catch light, in cells */
  reach?: number;
  /** cells that light on their own each beat */
  ambient?: number;
  /** a lid, so a fast sweep can't light the whole field */
  maxLit?: number;
  /** elements whose lines of text the light holds back from */
  avoid?: string;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current;
    const cv = paper.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cols = 1, rows = 1, width = 0, height = 0;
    let clear: DOMRect[] = [];
    let tints = LIGHT;
    const cells = new Map<string, Cell>();

    const readTheme = () => {
      tints = document.documentElement.dataset.theme === "dark" ? DARK : LIGHT;
    };

    /* protect the lines of text, not the boxes that hold them */
    const measureText = () => {
      const b = el.getBoundingClientRect();
      const scope = el.parentElement ?? document;
      clear = [...scope.querySelectorAll(avoid)].flatMap((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        const lines = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
        return (lines.length ? lines : [node.getBoundingClientRect()]).map(
          (r) => new DOMRect(r.left - b.left - PAD, r.top - b.top - PAD, r.width + PAD * 2, r.height + PAD * 2),
        );
      });
    };

    const measure = () => {
      width = el.clientWidth;
      height = el.clientHeight;
      cols = Math.max(1, Math.ceil(width / cell));
      rows = Math.max(1, Math.ceil(height / cell));
      const dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(width * dpr);
      cv.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      readTheme();
      measureText();
      wake();
    };

    /* faint behind text rather than dark: a dip reads as depth, a hole as a fault */
    const brightness = (col: number, row: number) => {
      const x = col * cell + cell / 2, y = row * cell + cell / 2;
      let nearest = Infinity;
      for (const r of clear) {
        const dx = Math.max(r.left - x, 0, x - r.right);
        const dy = Math.max(r.top - y, 0, y - r.bottom);
        nearest = Math.min(nearest, Math.hypot(dx, dy));
        if (nearest === 0) break;
      }
      if (nearest === Infinity) return 1;
      return FAINT + (1 - FAINT) * Math.min(1, nearest / (FADE * cell));
    };

    let frame = 0;
    const draw = (now: number) => {
      frame = 0;
      ctx.clearRect(0, 0, width, height);
      for (const [key, c] of cells) {
        let alpha: number;
        if (now < c.until) alpha = easeOut(Math.min(1, (now - c.born) / FADE_IN));
        else {
          const t = (now - c.until) / FADE_OUT;
          if (t >= 1) {
            cells.delete(key);
            continue;
          }
          alpha = 1 - easeIn(t);
        }
        ctx.globalAlpha = alpha * c.dim;
        ctx.fillStyle = c.colour;
        /* inset by the hairline, so the grid still shows between lit cells */
        ctx.fillRect(c.col * cell + 1, c.row * cell + 1, cell - 1, cell - 1);
      }
      ctx.globalAlpha = 1;
      if (cells.size) frame = requestAnimationFrame(draw);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const light = (col: number, row: number, hold: number) => {
      if (col < 0 || row < 0 || col >= cols || row >= rows || cells.size >= maxLit) return;
      const key = `${col},${row}`;
      const now = performance.now();
      const lit = cells.get(key);
      if (lit && now < lit.until) return;
      /* caught again while fading: pick up from where it had got to */
      let born = now;
      if (lit) {
        const faded = 1 - easeIn(Math.min(1, (now - lit.until) / FADE_OUT));
        born = now - (1 - Math.sqrt(1 - faded)) * FADE_IN;
      }
      cells.set(key, {
        col,
        row,
        colour: lit?.colour ?? tints[Math.floor(Math.random() * tints.length)],
        dim: brightness(col, row),
        born,
        until: now + hold,
      });
      wake();
    };

    /* the pointer paints; cells further away catch light less often */
    let pending = 0;
    let at: { x: number; y: number } | null = null;
    const paint = () => {
      pending = 0;
      if (!at) return;
      const cx = Math.floor(at.x / cell), cy = Math.floor(at.y / cell);
      const span = Math.ceil(reach);
      for (let dy = -span; dy <= span; dy++)
        for (let dx = -span; dx <= span; dx++) {
          const away = Math.hypot(dx, dy);
          if (away > reach || Math.random() > 1 - away / (reach + 0.6)) continue;
          light(cx + dx, cy + dy, 260 + Math.random() * 900);
        }
    };
    const onMove = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      at = { x: e.clientX - b.left, y: e.clientY - b.top };
      if (!pending) pending = requestAnimationFrame(paint);
    };

    /* a few cells find their own way on, paused while out of sight */
    let visible = true;
    let beat = 0;
    const drift = () => {
      beat = window.setTimeout(drift, 1400 + Math.random() * 1800);
      if (!visible || document.hidden) return;
      for (let i = 0; i < ambient; i++) light(Math.floor(Math.random() * cols), Math.floor(Math.random() * rows), 900 + Math.random() * 1600);
    };
    beat = window.setTimeout(drift, 500);

    const sight = new IntersectionObserver(([e]) => {
      visible = e?.isIntersecting ?? true;
    });
    sight.observe(el);
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    let recheck = 0;
    const copy = new MutationObserver(() => {
      if (!recheck)
        recheck = requestAnimationFrame(() => {
          recheck = 0;
          measureText();
        });
    });
    copy.observe(el.parentElement ?? document.body, { childList: true, subtree: true, characterData: true });
    const theme = new MutationObserver(readTheme);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    measure();
    document.fonts?.ready.then(measureText).catch(() => {});
    addEventListener("pointermove", onMove, { passive: true });

    return () => {
      sight.disconnect();
      resize.disconnect();
      copy.disconnect();
      theme.disconnect();
      cancelAnimationFrame(recheck);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pending);
      clearTimeout(beat);
      removeEventListener("pointermove", onMove);
    };
  }, [cell, reach, ambient, maxLit, avoid]);

  return (
    <div ref={box} aria-hidden="true" className={`grid-pulse ${className}`.trim()} style={{ "--gp-cell": `${cell}px` } as React.CSSProperties}>
      <canvas ref={paper} />
    </div>
  );
}
