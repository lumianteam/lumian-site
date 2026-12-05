"use client";

import { useId } from "react";

/* ---------------------------------------------------------------------------
   Layered "silk" wave joining a light section and the dark band — the
   studio-site look: a wide soft halo, then progressively thinner, brighter
   ribbons hugging the band's edge, each slowly morphing on its own clock
   (phase-shifted so they drift past one another instead of moving in lock
   step). Colours are ours: peach → amber → orange, with a coral heart.

   edge  "top"    → the band starts here (light above, band below)
         "bottom" → the band ends here   (band above, light below)
   shape "slope" | "valley" | "gentle"
--------------------------------------------------------------------------- */

type Shape = "slope" | "valley" | "gentle";
type Edge = "top" | "bottom";

const W = 1440;
const SH = 300; // height the band's outline lives in
const PAD = 190; // extra room on the light side so the glow is never clipped
const VH = SH + PAD;

// y-values (0..SH) at 9 evenly spaced x positions: [rest, morph A, morph B]
const SHAPES: Record<Shape, number[][]> = {
  slope: [
    [250, 268, 250, 222, 200, 186, 150, 92, 36],
    [262, 255, 262, 234, 192, 198, 140, 104, 28],
    [242, 274, 244, 214, 206, 178, 158, 86, 44],
  ],
  valley: [
    [30, 62, 34, 150, 294, 150, 34, 62, 30],
    [40, 50, 48, 138, 298, 164, 26, 74, 22],
    [22, 72, 28, 162, 288, 138, 44, 54, 38],
  ],
  gentle: [
    [120, 170, 190, 150, 110, 140, 190, 160, 110],
    [136, 158, 202, 160, 100, 152, 178, 172, 98],
    [108, 180, 182, 142, 120, 130, 198, 150, 120],
  ],
};

// farthest first. off = distance from the band edge (viewBox px)
const RIBBONS = [
  { off: 110, opacity: 0.16, blur: 22, fill: "halo", dur: 16 },
  { off: 78, opacity: 0.26, blur: 12, fill: "halo", dur: 13 },
  { off: 52, opacity: 0.45, blur: 6, fill: "warm", dur: 11 },
  { off: 32, opacity: 0.7, blur: 2.5, fill: "warm", dur: 9 },
  { off: 16, opacity: 0.95, blur: 0, fill: "hot", dur: 7.5 },
  { off: 6, opacity: 1, blur: 0, fill: "line", dur: 7.5 },
] as const;

// stroke widths (px) for the strands in `lines` mode, matching RIBBONS
const STRAND_WIDTH = [46, 26, 14, 7, 3.5, 1.5];

function smooth(ys: number[]) {
  const step = W / (ys.length - 1);
  const pts = ys.map((y, i) => [i * step, y] as const);
  let d = `L${pts[0][0]} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/** move the outline into viewBox space (padding sits on the light side) */
const place = (ys: number[], edge: Edge) => (edge === "top" ? ys.map((y) => y + PAD) : ys);

/** closed path filled on the band's side of the outline */
function shapePath(ys: number[], edge: Edge, ribbon = false) {
  // the band overshoots the box (no anti-aliased seam against the band div);
  // ribbons stop short of it so the band always fully covers their base
  const base = ribbon ? (edge === "top" ? VH - 24 : 24) : edge === "top" ? VH + 6 : -6;
  return `M0 ${base} ${smooth(ys)} L${W} ${base} Z`;
}

/** push the outline away from the band by `off`, swelling toward the centre */
function shift(ys: number[], off: number, edge: Edge) {
  const n = ys.length - 1;
  return ys.map((y, i) => {
    const mid = 1 - Math.abs(i / n - 0.5) * 1.1; // 0.45 at the sides → 1 centre
    const o = off * (0.55 + mid * 0.65);
    return edge === "top" ? y - o : y + o;
  });
}

export default function GlowWave({
  edge,
  shape = "slope",
  flip = false,
  lines = false,
  className,
  children,
}: {
  edge: Edge;
  shape?: Shape;
  flip?: boolean;
  /** draw the ribbons as flowing strands only — no band, for light sections */
  lines?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const frames = SHAPES[shape].map((ys) => place(ys, edge));
  const spline = "0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1";
  const loop = (paths: string[]) => [...paths, paths[0]].join(";");

  // outline frames for one layer: rest → A → rest → B → rest
  const layer = (off: number, ribbon: boolean) => {
    const [r, a, b] = frames.map((ys, k) => {
      const shifted = off ? shift(ys, off * (k === 0 ? 1 : k === 1 ? 1.12 : 0.9), edge) : ys;
      // strands: an open curve instead of a filled shape
      return lines ? `M${smooth(shifted).slice(1)}` : shapePath(shifted, edge, ribbon);
    });
    return { rest: r, values: loop([r, a, r, b]) };
  };

  const band = layer(0, false);

  return (
    <div className={`fa-gwave fa-gwave--${edge} ${lines ? "fa-gwave--lines" : ""} ${className ?? ""}`}>
      <svg
        viewBox={`0 0 ${W} ${VH}`}
        preserveAspectRatio="none"
        className="fa-gwave__svg"
        style={flip ? { transform: "scaleX(-1)" } : undefined}
        aria-hidden
      >
        <defs>
          {/* soft outer halo */}
          <linearGradient id={`halo${uid}`} x1="0" x2="1">
            <stop offset="0" stopColor="#ffd9a8" />
            <stop offset="0.5" stopColor="#ffbe78" />
            <stop offset="1" stopColor="#ffd2a0" />
          </linearGradient>
          {/* body ribbons */}
          <linearGradient id={`warm${uid}`} x1="0" x2="1">
            <stop offset="0" stopColor="#ffb867" />
            <stop offset="0.35" stopColor="#f59a2e" />
            <stop offset="0.5" stopColor="#ec7f45" />
            <stop offset="0.65" stopColor="#f59a2e" />
            <stop offset="1" stopColor="#ffb867" />
          </linearGradient>
          {/* the hot ribbon nearest the band: coral heart in the middle */}
          <linearGradient id={`hot${uid}`} x1="0" x2="1">
            <stop offset="0" stopColor="#ffae52" />
            <stop offset="0.3" stopColor="#f08a12" />
            <stop offset="0.5" stopColor="#e2643c" />
            <stop offset="0.7" stopColor="#f08a12" />
            <stop offset="1" stopColor="#d9700f" />
          </linearGradient>
          {/* thin bright rim right at the edge */}
          <linearGradient id={`line${uid}`} x1="0" x2="1">
            <stop offset="0" stopColor="#ffc985" />
            <stop offset="0.5" stopColor="#ff9a5c" />
            <stop offset="1" stopColor="#ffc985" />
          </linearGradient>
          {RIBBONS.map((r, i) =>
            r.blur ? (
              <filter key={i} id={`f${uid}${i}`} x="-10%" y="-40%" width="120%" height="180%" colorInterpolationFilters="sRGB">
                <feGaussianBlur stdDeviation={r.blur} />
              </filter>
            ) : null,
          )}
        </defs>

        {RIBBONS.map((r, i) => {
          const l = layer(r.off, true);
          return (
            <path
              key={i}
              d={l.rest}
              {...(lines
                ? {
                    fill: "none",
                    stroke: `url(#${r.fill}${uid})`,
                    strokeWidth: STRAND_WIDTH[i],
                    strokeLinecap: "round" as const,
                    vectorEffect: "non-scaling-stroke",
                  }
                : { fill: `url(#${r.fill}${uid})` })}
              opacity={r.opacity}
              filter={r.blur ? `url(#f${uid}${i})` : undefined}
            >
              <animate
                attributeName="d"
                dur={`${r.dur}s`}
                // the two ribbons hugging the band share its clock so the edge never drifts over them
                begin={i >= RIBBONS.length - 2 ? "-8.5s" : `-${(i * 1.7).toFixed(1)}s`}
                repeatCount="indefinite"
                values={l.values}
                calcMode="spline"
                keyTimes="0;0.25;0.5;0.75;1"
                keySplines={spline}
              />
            </path>
          );
        })}

        {/* the band itself */}
        {!lines && (
        <path d={band.rest} fill="var(--fa-band)">
          <animate
            attributeName="d"
            dur="7.5s"
            begin="-8.5s"
            repeatCount="indefinite"
            values={band.values}
            calcMode="spline"
            keyTimes="0;0.25;0.5;0.75;1"
            keySplines={spline}
          />
        </path>
        )}
      </svg>
      {children}
    </div>
  );
}
