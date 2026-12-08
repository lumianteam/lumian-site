"use client";

/* A sudo studio ID card hanging from a lanyard — after the 21st.dev
   "id-card-lanyard" (MrCruzz), rebuilt in the site's own style.
   The strap is a little rope simulation (Verlet points + distance
   constraints) drawn on a canvas; the card rides its end. Drag the card to
   swing it, tap it to flip it over, and it tilts toward the pointer with a
   soft sheen. Unlike the original it lives inside its own stage (not a
   full-screen overlay), uses the site's fonts, and draws sharply on retina. */
import { useEffect, useRef, useState } from "react";
import "./id-lanyard.css";

export type IdLanyardProps = {
  lang: "fa" | "en";
  name: string;
  /** Latin name for the signature on the back */
  signature: string;
  role: string;
  photo?: string;
  initials: string;
  number: string;
  location: string;
  since: string;
  pillars: [string, string, string];
  /** strap colour */
  accent: string;
  /** printed next to the QR code on the back */
  site: string;
  links: { href: string; label: string; icon: React.ReactNode }[];
};

const COPY = {
  fa: {
    id: "شناسه",
    loc: "شهر",
    since: "عضو از",
    scan: "اسکن کنید",
    scanNote: "پروفایل کامل، نمونه‌کارها و راه‌های تماس.",
    connect: "ارتباط",
    sign: "امضای مجاز",
    motto: ["طراحی", "ساخت", "تحویل"],
    hint: "بکشید تا تاب بخورد · بزنید تا برگردد",
    flip: "برگرداندن کارت",
  },
  en: {
    id: "ID",
    loc: "City",
    since: "Since",
    scan: "Scan for more",
    scanNote: "Full profile, work and ways to reach me.",
    connect: "Connect",
    sign: "Authorized signature",
    motto: ["Design", "Build", "Ship"],
    hint: "Drag to swing · Tap to flip",
    flip: "Flip the card",
  },
} as const;

/* deterministic little patterns, so server and client agree */
const BARS = Array.from({ length: 34 }, (_, i) => ((i * 37) % 100 > 40 ? 100 : 55));
const qr = (seed: number) => {
  const finder = new Set([0, 1, 2, 9, 10, 11, 18, 19, 20, 6, 7, 8, 15, 16, 17, 24, 25, 26, 54, 55, 56, 63, 64, 65, 72, 73, 74]);
  return Array.from({ length: 81 }, (_, i) => finder.has(i) || (i * seed) % 97 < 46);
};
const QR_FRONT = qr(574123);
const QR_BACK = qr(928371);

export default function IdLanyard(p: IdLanyardProps) {
  const c = COPY[p.lang];
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const flipper = useRef<HTMLDivElement>(null);
  const flipRef = useRef<() => void>(() => {});
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const st = stage.current, cv = canvas.current, cd = card.current, fl = flipper.current;
    const ctx = cv?.getContext("2d");
    if (!st || !cv || !cd || !fl || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const N = 13; // rope points
    let W = 0, H = 0, LEN = 150, SEG = LEN / (N - 1);
    const anchor = { x: 0, y: 8 };
    type Pt = { x: number; y: number; ox: number; oy: number };
    let pts: Pt[] = [];

    const size = () => {
      const r = st.getBoundingClientRect();
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const dx = W / 2 - anchor.x;
      anchor.x = W / 2;
      LEN = Math.max(96, Math.min(160, H * 0.2));
      SEG = LEN / (N - 1);
      if (!pts.length)
        pts = Array.from({ length: N }, (_, i) => {
          /* start a little to the side so it swings in on load */
          const x = anchor.x + (still ? 0 : (i / (N - 1)) * Math.min(44, W * 0.1));
          const y = anchor.y + i * SEG;
          return { x, y, ox: x, oy: y };
        });
      else pts.forEach((q) => ((q.x += dx), (q.ox += dx)));
    };
    size();

    const GRAV = 0.55, FRICTION = 0.975, ITER = 6, TAP = 6, TILT = 9;
    let dragging = false, flipped = false;
    let down = { x: 0, y: 0 }, ptr = { x: 0, y: 0 }, last = { x: 0, y: 0 }, vel = { x: 0, y: 0 };
    let flipT = 0, flipC = 0;
    const tiltT = { x: 0, y: 0 }, tiltC = { x: 0, y: 0 };
    let mouse = { x: -1e4, y: -1e4 };

    const clamp = (q: { x: number; y: number }) => {
      q.x = Math.max(20, Math.min(W - 20, q.x));
      q.y = Math.max(anchor.y + 20, Math.min(H - cd.offsetHeight * 0.6, q.y));
      return q;
    };
    const local = (e: PointerEvent) => {
      const r = st.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const step = () => {
      for (let i = 1; i < N; i++) {
        if (dragging && i === N - 1) continue;
        const q = pts[i];
        const vx = (q.x - q.ox) * FRICTION, vy = (q.y - q.oy) * FRICTION;
        q.ox = q.x;
        q.oy = q.y;
        q.x += vx;
        q.y += vy + GRAV;
      }
      pts[0].x = anchor.x;
      pts[0].y = anchor.y;
      if (dragging) {
        pts[N - 1].x = ptr.x;
        pts[N - 1].y = ptr.y;
      }
      for (let k = 0; k < ITER; k++)
        for (let i = 0; i < N - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1e-4;
          const f = ((SEG - d) / d) * 0.5;
          if (i > 0) {
            a.x -= dx * f;
            a.y -= dy * f;
          }
          if (!(dragging && i + 1 === N - 1)) {
            b.x += dx * f;
            b.y += dy * f;
          }
        }
      for (let i = 1; i < N; i++) clamp(pts[i]);
    };

    const ribbon = (style: string, w: number) => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < N - 1; i++) ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
      ctx.lineTo(pts[N - 1].x, pts[N - 1].y);
      ctx.strokeStyle = style;
      ctx.lineWidth = w;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.translate(2, 5);
      ctx.globalAlpha = 0.18;
      ribbon("#000", 15);
      ctx.restore();
      ribbon(p.accent, 15);
      ribbon("rgba(0,0,0,0.25)", 15.5);
      ribbon(p.accent, 12.5);
      ribbon("rgba(255,255,255,0.16)", 2.5);
      /* "SUDO" woven into the strap near the top */
      const m = pts[3], a = pts[2], b = pts[4];
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x));
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.font = "600 7px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("SUDO STUDIO", 0, 0);
      ctx.restore();
      /* metal clip at the anchor */
      ctx.save();
      ctx.translate(anchor.x, anchor.y - 2);
      const g = ctx.createLinearGradient(-11, -9, 11, 9);
      g.addColorStop(0, "#eef0f2");
      g.addColorStop(0.4, "#b4b8be");
      g.addColorStop(1, "#5a5e65");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(-11, -9, 22, 16, 4);
      ctx.fill();
      ctx.fillStyle = "#3a3d42";
      ctx.beginPath();
      ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const place = () => {
      const e = pts[N - 1], q = pts[N - 2];
      const ang = Math.atan2(e.y - q.y, e.x - q.x) - Math.PI / 2;
      cd.style.left = `${e.x - cd.offsetWidth / 2}px`;
      cd.style.top = `${e.y}px`;
      cd.style.transform = `rotate(${ang}rad)`;
      flipC += (flipT - flipC) * 0.16;
      const hover = !dragging && mouse.x > -1000;
      if (hover) {
        const cx = cd.offsetLeft + cd.offsetWidth / 2, cy = cd.offsetTop + cd.offsetHeight / 2;
        tiltT.y = Math.max(-1, Math.min(1, (mouse.x - cx) / (cd.offsetWidth / 2))) * TILT;
        tiltT.x = -Math.max(-1, Math.min(1, (mouse.y - cy) / (cd.offsetHeight / 2))) * TILT;
        cd.style.setProperty("--mx", `${Math.max(0, Math.min(100, ((mouse.x - cd.offsetLeft) / cd.offsetWidth) * 100))}%`);
        cd.style.setProperty("--my", `${Math.max(0, Math.min(100, ((mouse.y - cd.offsetTop) / cd.offsetHeight) * 100))}%`);
      } else tiltT.x = tiltT.y = 0;
      cd.classList.toggle("is-hover", hover);
      tiltC.x += (tiltT.x - tiltC.x) * 0.12;
      tiltC.y += (tiltT.y - tiltC.y) * 0.12;
      fl.style.transform = `rotateY(${flipC + tiltC.y}deg) rotateX(${tiltC.x}deg)`;
    };

    let raf = 0, visible = true;
    const loop = () => {
      step();
      draw();
      place();
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    /* pause the simulation while the stage is off screen */
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(st);

    const flip = () => {
      flipped = !flipped;
      flipT = flipped ? 180 : 0;
      setTouched(true);
    };
    flipRef.current = flip;

    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a")) return; // back-face links stay links
      e.preventDefault();
      dragging = true;
      setTouched(true);
      cd.setPointerCapture(e.pointerId);
      ptr = last = down = clamp(local(e));
    };
    const onMove = (e: PointerEvent) => {
      const r = st.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      mouse = inside || dragging ? local(e) : { x: -1e4, y: -1e4 };
      if (!dragging) return;
      const q = clamp(local(e));
      vel = { x: q.x - last.x, y: q.y - last.y };
      last = ptr = q;
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      const q = local(e);
      const end = pts[N - 1];
      if (Math.hypot(q.x - down.x, q.y - down.y) < TAP) {
        flip();
        end.ox = end.x;
        end.oy = end.y;
        return;
      }
      end.ox = end.x - vel.x;
      end.oy = end.y - vel.y;
    };
    const ro = new ResizeObserver(size);
    ro.observe(st);
    cd.addEventListener("pointerdown", onDown);
    addEventListener("pointermove", onMove);
    addEventListener("pointerup", onUp);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      cd.removeEventListener("pointerdown", onDown);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onUp);
    };
  }, [p.accent]);

  return (
    <div ref={stage} className="idl" style={{ "--acc": p.accent } as React.CSSProperties}>
      <canvas ref={canvas} className="idl-rope" aria-hidden="true" />
      <span className="idl-rail" aria-hidden="true" />

      <div
        ref={card}
        className="idl-card"
        role="button"
        tabIndex={0}
        aria-label={c.flip}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            flipRef.current();
          }
        }}
      >
        <div ref={flipper} className="idl-flipper">
          {/* ---------- front ---------- */}
          <div className="idl-face idl-front" dir={p.lang === "fa" ? "rtl" : "ltr"}>
            <span className="idl-hole" />
            <span className="idl-holo" />
            <div className="idl-band" dir="ltr">
              <b>SUDO STUDIO</b>
              <span>No. {p.number}</span>
            </div>
            <div className="idl-photo">
              {p.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.photo} alt={p.name} draggable={false} />
              ) : (
                <span className="idl-initials" dir="ltr">
                  {p.initials}
                </span>
              )}
              <span className="idl-check" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M4 12l5 5L20 6" />
                </svg>
              </span>
            </div>
            <h2 className="idl-name">{p.name}</h2>
            <p className="idl-role">{p.role}</p>
            <ul className="idl-pillars">
              {p.pillars.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <div className="idl-rows">
              <dl>
                <div>
                  <dt>{c.id}</dt>
                  <dd dir="ltr">SS-{p.number}</dd>
                </div>
                <div>
                  <dt>{c.loc}</dt>
                  <dd>{p.location}</dd>
                </div>
                <div>
                  <dt>{c.since}</dt>
                  <dd dir="ltr">{p.since}</dd>
                </div>
              </dl>
              <span className="idl-qr is-small" aria-hidden="true">
                {QR_FRONT.map((on, i) => (
                  <i key={i} className={on ? "on" : undefined} />
                ))}
              </span>
            </div>
            <p className="idl-foot">
              {c.motto[0]}
              <i>·</i>
              {c.motto[1]}
              <i>·</i>
              {c.motto[2]}
            </p>
          </div>

          {/* ---------- back ---------- */}
          <div className="idl-face idl-back" dir={p.lang === "fa" ? "rtl" : "ltr"}>
            <span className="idl-hole" />
            <span className="idl-holo" />
            <span className="idl-stripe" />
            <p className="idl-num" dir="ltr">
              <span>NO. SS-{p.number}</span>
              <em>SINCE {p.since}</em>
            </p>
            <span className="idl-barcode" aria-hidden="true">
              {BARS.map((h, i) => (
                <i key={i} style={{ height: `${h}%` }} />
              ))}
            </span>
            <div className="idl-scan">
              <span className="idl-qr" aria-hidden="true">
                {QR_BACK.map((on, i) => (
                  <i key={i} className={on ? "on" : undefined} />
                ))}
              </span>
              <p>
                <b>{c.scan}</b>
                <span dir="ltr">{p.site}</span>
                {c.scanNote}
              </p>
            </div>
            {p.links.length > 0 && (
              <div className="idl-connect">
                <span>{c.connect}</span>
                <div>
                  {p.links.map((l) => (
                    <a key={l.href + l.label} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label}>
                      {l.icon}
                    </a>
                  ))}
                </div>
              </div>
            )}
            <div className="idl-sig">
              <span dir="ltr">{p.signature}</span>
              <small>{c.sign}</small>
            </div>
          </div>
        </div>
      </div>

      <p className={`idl-hint${touched ? " is-gone" : ""}`} aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M12 3v18M7 8l-4 4 4 4M17 8l4 4-4 4" />
        </svg>
        {c.hint}
      </p>
    </div>
  );
}
