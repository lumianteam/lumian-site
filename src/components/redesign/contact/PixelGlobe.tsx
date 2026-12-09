"use client";

/* A pixel globe: a sphere drawn from small square dots on one canvas —
   continents in strong teal, oceans faint — simply turning. Drag (or swipe
   sideways) to spin it. After the 21st.dev "contact-with-globe"
   (scrollxui), redrawn in the site's pixel language; no map data — the
   continents are a handful of soft ellipses, enough to read as Earth at
   this size. Sleeps off screen; still for reduced motion. */
import { useEffect, useRef } from "react";

type LL = [number, number]; // [lat, lon] in degrees

/* [lat, lon, radius lat, radius lon] — rough continents */
const LAND: [number, number, number, number][] = [
  [50, -100, 18, 32], [36, -95, 10, 20], [62, -150, 8, 18], [72, -42, 9, 16], [17, -92, 7, 8],
  [-10, -60, 18, 14], [-35, -66, 12, 7],
  [52, 15, 10, 20], [64, 18, 7, 9], [44, 12, 5, 10],
  [8, 20, 20, 18], [-15, 26, 15, 12],
  [24, 46, 8, 8], [33, 55, 6, 11],
  [58, 92, 12, 55], [43, 75, 8, 18], [33, 108, 10, 14], [21, 79, 8, 8], [12, 102, 6, 6],
  [-3, 116, 4, 16], [36, 138, 5, 4],
  [-25, 134, 9, 16],
];

const rad = (d: number) => (d * Math.PI) / 180;
const hash = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const isLand = (lat: number, lon: number) =>
  LAND.some(([cl, co, rl, ro]) => {
    let d = lon - co;
    d = ((d + 540) % 360) - 180;
    const e = ((lat - cl) / rl) ** 2 + (d / ro) ** 2;
    return e < 0.82 || (e < 1.15 && hash(lat, lon) > 0.45); // ragged coasts
  });

const toVec = ([lat, lon]: LL) => {
  const la = rad(lat), lo = rad(lon);
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)] as const;
};

export default function PixelGlobe({ className = "" }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = wrap.current, canvas = cv.current, ctx = canvas?.getContext("2d");
    if (!box || !canvas || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* the dots, roughly evenly spread */
    const dots: { v: readonly [number, number, number]; land: boolean }[] = [];
    for (let lat = -80; lat <= 80; lat += 3.6) {
      const step = 3.6 / Math.max(0.2, Math.cos(rad(lat)));
      for (let lon = -180; lon < 180; lon += step) dots.push({ v: toVec([lat, lon]), land: isLand(lat, lon) });
    }
    let W = 0, R = 0, dpr = 1;
    const size = () => {
      W = box.clientWidth;
      dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = canvas.height = W * dpr;
      canvas.style.width = canvas.style.height = `${W}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = W * 0.4;
    };
    size();

    let rot = -rad(40); // Europe, Africa and Asia facing us at first
    const tilt = rad(20); // lean the north towards the viewer
    let vel = still ? 0 : 0.0022;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    /* rotate around Y by rot, then tilt around X */
    const proj = (v: readonly number[]) => {
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const x = v[0] * cr + v[2] * sr;
      const z0 = -v[0] * sr + v[2] * cr;
      const y = v[1] * ct - z0 * st;
      const z = v[1] * st + z0 * ct;
      return { x: W / 2 + x * R, y: W / 2 - y * R, z };
    };

    const dark = () => document.documentElement.dataset.theme === "dark";
    const draw = () => {
      ctx.clearRect(0, 0, W, W);
      const [r, g, b] = dark() ? [65, 205, 221] : [21, 157, 170];
      const px = Math.max(2, R * 0.03);
      /* faint disc so the globe reads as a ball */
      const grad = ctx.createRadialGradient(W / 2 - R * 0.3, W / 2 - R * 0.35, R * 0.1, W / 2, W / 2, R * 1.05);
      grad.addColorStop(0, `rgba(${r},${g},${b},0.10)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0.02)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(W / 2, W / 2, R * 1.02, 0, Math.PI * 2);
      ctx.fill();

      for (const d of dots) {
        const p = proj(d.v);
        if (p.z < 0.02) continue;
        const a = d.land ? 0.28 + 0.72 * p.z : 0.06 + 0.12 * p.z;
        ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
        const s = px * (d.land ? 1 : 0.7) * (0.55 + 0.45 * p.z);
        ctx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
      }
    };

    /* drag to spin (sideways only, so vertical swipes still scroll) */
    let dragging = false, lastX = 0, lastT = 0;
    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastT = performance.now();
      box.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, now = performance.now();
      rot += dx / R;
      vel = (dx / R / Math.max(1, now - lastT)) * 16;
      lastX = e.clientX;
      lastT = now;
    };
    const up = () => {
      dragging = false;
    };
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);

    let raf = 0, visible = true;
    const loop = () => {
      if (!dragging) {
        vel += ((still ? 0 : 0.0022) - vel) * 0.03; // ease back to the idle spin
        rot += vel;
      }
      draw();
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !still) raf = requestAnimationFrame(loop);
    });
    io.observe(box);
    const ro = new ResizeObserver(() => {
      size();
      draw();
    });
    ro.observe(box);
    if (still) draw();
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div ref={wrap} className={`pglobe ${className}`.trim()}>
      <canvas ref={cv} aria-hidden="true" />
    </div>
  );
}
