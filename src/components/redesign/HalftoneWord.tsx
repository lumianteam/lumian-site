"use client";

/* Halftone wordmark for the footer (adapted from 21st.dev @balick footer-01).
   The word is set huge, cropped by the bottom edge and printed as a field of
   dots sized by letter coverage. The pointer pushes the dots away on springs
   (they warm toward the accent), and a click sends a shock ring through. */
import { useEffect, useRef } from "react";

const rgb = (s: string, fb: number[]) => {
  const p = s.split(",").map((n) => parseFloat(n));
  return p.length >= 3 && p.every((n) => !isNaN(n)) ? p : fb;
};

export default function HalftoneWord({
  word = "Sudo Studio",
  gap = 6,
  radius = 80,
  crop = 0.18,
}: {
  word?: string;
  gap?: number;
  radius?: number;
  crop?: number;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0, h = 0, dpr = 1, count = 0, raf = 0;
    let px = -1e5, py = -1e5, visible = true, lastW = 0;
    let ring = { x: 0, y: 0, t: -1 };
    let dots = new Float32Array(0); // x y vx vy hx hy r
    let ink = [20, 30, 40], warm = [20, 23, 28];

    const readColors = () => {
      const cs = getComputedStyle(root);
      ink = rgb(cs.getPropertyValue("--ac"), ink);
      // pushed dots warm toward the site's ink (dark in light mode, white in dark)
      const hex = cs.getPropertyValue("--ink").trim().replace("#", "");
      if (hex.length === 6) warm = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    };

    const layout = () => {
      readColors();
      const cs = getComputedStyle(root);
      const family = cs.fontFamily;
      const weight = 800;
      w = Math.max(1, Math.round(root.getBoundingClientRect().width));
      lastW = w;
      dpr = Math.min(devicePixelRatio || 1, 2);

      const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      probe.font = `${weight} 100px ${family}`;
      const fit = (w / probe.measureText(word).width) * 100 * 0.985;
      probe.font = `${weight} ${fit}px ${family}`;
      const box = probe.measureText(word);
      const cap = box.actualBoundingBoxAscent || fit * 0.72;
      const desc = box.actualBoundingBoxDescent || 0;
      h = Math.round(cap * (1 - crop) + gap * 2);
      root.style.height = h + "px";
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      const mask = document.createElement("canvas");
      mask.width = w;
      mask.height = h;
      const m = mask.getContext("2d", { willReadFrequently: true })!;
      m.font = `${weight} ${fit}px ${family}`;
      m.textBaseline = "alphabetic";
      m.fillStyle = "#000";
      // baseline sits below the bottom edge so only (1 - crop) of the cap shows
      m.fillText(word, (w - box.width) / 2, h - gap + cap * crop - desc * 0);
      const img = m.getImageData(0, 0, w, h).data;

      const cols = Math.ceil(w / gap), rows = Math.ceil(h / gap), tmp: number[] = [];
      for (let gy = 0; gy < rows; gy++)
        for (let gx = 0; gx < cols; gx++) {
          let sum = 0;
          for (let sy = 0; sy < 3; sy++)
            for (let sx = 0; sx < 3; sx++) {
              const x = Math.min(w - 1, Math.floor(gx * gap + ((sx + 0.5) * gap) / 3));
              const y = Math.min(h - 1, Math.floor(gy * gap + ((sy + 0.5) * gap) / 3));
              sum += img[(y * w + x) * 4 + 3];
            }
          const cov = sum / (9 * 255);
          if (cov < 0.06) continue;
          const hx = gx * gap + gap / 2, hy = gy * gap + gap / 2;
          tmp.push(hx, hy, 0, 0, hx, hy, Math.sqrt(cov) * gap * 0.56);
        }
      dots = new Float32Array(tmp);
      count = tmp.length / 7;
    };

    let awake = true;
    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const r = reduced ? 0 : radius;
      const age = ring.t < 0 ? 1e9 : now - ring.t;
      const ringR = age * 0.9;
      let moving = false;
      const base = `rgb(${ink[0]},${ink[1]},${ink[2]})`;
      for (let i = 0; i < count; i++) {
        const j = i * 7;
        let x = dots[j], y = dots[j + 1], vx = dots[j + 2], vy = dots[j + 3];
        const hx = dots[j + 4], hy = dots[j + 5];
        if (!reduced) {
          if (age < 900) {
            const dx = hx - ring.x, dy = hy - ring.y;
            const d = Math.hypot(dx, dy) + 0.001;
            const band = 1 - Math.min(1, Math.abs(d - ringR) / 26);
            if (band > 0) {
              const f = band * 3.2 * (1 - age / 900);
              vx += (dx / d) * f;
              vy += (dy / d) * f;
            }
          }
          const ddx = x - px, ddy = y - py, d2 = ddx * ddx + ddy * ddy;
          if (r > 0 && d2 < r * r) {
            const d = Math.sqrt(d2) + 0.001;
            const f = (1 - d / r) * 2.6;
            vx += (ddx / d) * f;
            vy += (ddy / d) * f;
          }
          vx = (vx + (hx - x) * 0.05) * 0.84;
          vy = (vy + (hy - y) * 0.05) * 0.84;
          x += vx;
          y += vy;
          if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - hx) + Math.abs(y - hy) > 0.05) moving = true;
          else { x = hx; y = hy; vx = 0; vy = 0; }
          dots[j] = x; dots[j + 1] = y; dots[j + 2] = vx; dots[j + 3] = vy;
        }
        const k = Math.min(1, Math.hypot(x - hx, y - hy) / 28);
        ctx.fillStyle =
          k > 0.02
            ? `rgb(${Math.round(ink[0] + (warm[0] - ink[0]) * k)},${Math.round(ink[1] + (warm[1] - ink[1]) * k)},${Math.round(ink[2] + (warm[2] - ink[2]) * k)})`
            : base;
        ctx.beginPath();
        ctx.arc(x, y, dots[j + 6], 0, 6.2832);
        ctx.fill();
      }
      awake = moving || age < 900 || px > -1e4;
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      draw(now);
      if (awake) raf = requestAnimationFrame(loop);
    };
    const wake = () => {
      awake = true;
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };
    const local = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    };
    const onMove = (e: PointerEvent) => { [px, py] = local(e); wake(); };
    const onLeave = () => { px = py = -1e5; wake(); };
    const onDown = (e: PointerEvent) => {
      if (reduced) return;
      const [x, y] = local(e);
      ring = { x, y, t: performance.now() };
      wake();
    };

    layout();
    draw(performance.now());
    wake();

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    const ro = new ResizeObserver(() => {
      if (Math.round(root.getBoundingClientRect().width) === lastW) return;
      layout(); draw(performance.now()); wake();
    });
    ro.observe(root);
    const io = new IntersectionObserver((e) => {
      visible = e[0] ? e[0].isIntersecting : true;
      if (visible) wake();
    });
    io.observe(root);
    // re-colour on theme switch
    const mo = new MutationObserver(() => { readColors(); draw(performance.now()); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    let alive = true;
    document.fonts?.ready.then(() => {
      if (!alive) return;
      layout(); draw(performance.now()); wake();
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); mo.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
    };
  }, [word, gap, radius, crop]);

  return (
    <div ref={rootRef} className="ft-halftone" dir="ltr">
      <canvas ref={canvasRef} aria-hidden="true" />
      <span className="ft-sr">{word}</span>
    </div>
  );
}
