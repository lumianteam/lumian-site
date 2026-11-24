"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import "./flow.css";

/* ---------------------------------------------------------------------------
   Two hairline rails down the page edges (Mosey-style): vertical lines that
   swing in and out of the gutter in smooth S-curves, with a few dot nodes on
   them (one amber). The rails are drawn BY SCROLL — the head of each line
   sits on the 65% line of the viewport, so the stroke extends downward as
   you scroll and each node pops in when the line passes it.
   The geometry is built in real pixels from the wrapper's measured height,
   so nodes stay round however tall the content is. Only ≥1280px wide, where
   the gutters beside the max-w-6xl column are wide enough.
--------------------------------------------------------------------------- */

type RailNode = { x: number; y: number; variant: "ink" | "ring" | "amber" };
type Geom = { w: number; h: number; d: string; nodes: RailNode[] };

const CURVE = 180; // height of each S-swing
const RHYTHM = [1, 0.78, 1.2, 0.92]; // straight-run lengths, so it never feels mechanical
const r1 = (n: number) => Math.round(n * 10) / 10;

function buildRail(w: number, h: number): Geom {
  const outer = Math.min(14, w * 0.25);
  const inner = w - 8;
  const mid = (outer + inner) / 2;
  const xs = [outer, inner, mid, inner, outer, mid];
  const base = Math.min(640, Math.max(360, h / 9));

  let x = xs[0];
  let y = 0;
  let d = `M${r1(x)} 0`;
  const nodes: RailNode[] = [];
  const variants: RailNode["variant"][] = ["ink", "ring", "amber", "ink", "ring"];
  let k = 0;
  for (;;) {
    const run = base * RHYTHM[k % RHYTHM.length];
    const yEnd = y + run;
    if (k > 0) {
      nodes.push({
        x,
        y: y + run * 0.5,
        // one amber node only, then alternate ink / hollow
        variant: k - 1 < variants.length ? variants[k - 1] : k % 2 ? "ink" : "ring",
      });
    }
    if (yEnd + CURVE > h - 60) {
      d += ` V${r1(h)}`;
      nodes.push({ x, y: h - 6, variant: "ink" });
      break;
    }
    const nx = xs[(k + 1) % xs.length];
    const cy = yEnd + CURVE / 2;
    d += ` V${r1(yEnd)} C${r1(x)} ${r1(cy)} ${r1(nx)} ${r1(cy)} ${r1(nx)} ${r1(yEnd + CURVE)}`;
    x = nx;
    y = yEnd + CURVE;
    k++;
  }
  return { w: r1(w), h: r1(h), d, nodes };
}

export default function SideRails({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const lastKey = useRef("");
  const [geom, setGeom] = useState<Geom | null>(null);

  const measure = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const w = rail.offsetWidth; // 0 while the rails are hidden (<1280px)
    const h = rail.offsetHeight;
    const key = w && h ? `${Math.round(w)}x${Math.round(h)}` : "";
    if (key === lastKey.current) return;
    lastKey.current = key;
    setGeom(key ? buildRail(w, h) : null);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(measure);
    const ro = new ResizeObserver(() => measure());
    if (rootRef.current) ro.observe(rootRef.current);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [measure]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!geom || !root) return;
      const paths = Array.from(
        root.querySelectorAll<SVGPathElement>(".rails__line"),
      );
      const dots = Array.from(
        root.querySelectorAll<SVGCircleElement>(".rails__node"),
      );
      const tips = Array.from(
        root.querySelectorAll<SVGCircleElement>(".rails__tip, .rails__tip-glow"),
      );
      const path = paths[0];
      if (!path) return;

      // y → length lookup (the rail always runs downward, so y is monotone)
      const total = path.getTotalLength();
      const N = Math.max(64, Math.ceil(total / 6));
      const lens: number[] = [];
      const ys: number[] = [];
      const xs: number[] = [];
      for (let i = 0; i <= N; i++) {
        const l = (total * i) / N;
        const pt = path.getPointAtLength(l);
        lens.push(l);
        ys.push(pt.y);
        xs.push(pt.x);
      }
      const at = (y: number) => {
        let lo = 0;
        let hi = N;
        while (lo < hi) {
          const m = (lo + hi) >> 1;
          if (ys[m] < y) lo = m + 1;
          else hi = m;
        }
        if (lo === 0) return { l: 0, x: xs[0] };
        const y0 = ys[lo - 1];
        const y1 = ys[lo];
        const f = y1 > y0 ? (y - y0) / (y1 - y0) : 1;
        return {
          l: lens[lo - 1] + (lens[lo] - lens[lo - 1]) * f,
          x: xs[lo - 1] + (xs[lo] - xs[lo - 1]) * f,
        };
      };

      const apply = (p: number, withTip: boolean) => {
        const headY = p * geom.h;
        const { l, x } = at(headY);
        const off = String(1 - l / total);
        for (const el of paths) el.style.strokeDashoffset = off;
        for (const el of dots) {
          el.classList.toggle("is-on", headY >= Number(el.dataset.y) - 2);
        }
        const showTip = withTip && p > 0.001 && p < 0.999;
        for (const el of tips) {
          el.setAttribute("cx", String(r1(x)));
          el.setAttribute("cy", String(r1(headY)));
          el.classList.toggle("is-on", showTip);
        }
      };

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (reduced) {
        apply(1, false);
        return;
      }

      root.dataset.armed = "true";
      const proxy = { p: 0 };
      apply(0, true);
      gsap.to(proxy, {
        p: 1,
        ease: "none",
        onUpdate: () => apply(proxy.p, true),
        scrollTrigger: {
          trigger: root,
          start: "top 65%",
          end: "clamp(bottom 65%)",
          scrub: 0.6,
        },
      });

      return () => {
        delete root.dataset.armed;
      };
    },
    { scope: rootRef, dependencies: [geom], revertOnUpdate: true },
  );

  const rail = (side: "left" | "right") => (
    <div
      ref={side === "left" ? railRef : undefined}
      className={`rails__rail rails__rail--${side}`}
      aria-hidden
    >
      {geom && (
        <svg
          viewBox={`0 0 ${geom.w} ${geom.h}`}
          preserveAspectRatio="none"
          fill="none"
        >
          <path className="fl-line rails__line" d={geom.d} pathLength={1} />
          {geom.nodes.map((n, i) => (
            <circle
              key={i}
              data-y={n.y}
              className={`fl-dot rails__node fl-dot--${n.variant}`}
              cx={n.x}
              cy={n.y}
              r={n.variant === "ink" ? 4 : 4.5}
            />
          ))}
          <circle className="rails__tip-glow" r="7" cx="0" cy="0" />
          <circle className="rails__tip" r="2.6" cx="0" cy="0" />
        </svg>
      )}
    </div>
  );

  return (
    <div ref={rootRef} className="rails">
      {rail("left")}
      {rail("right")}
      <div className="rails__content">{children}</div>
    </div>
  );
}
