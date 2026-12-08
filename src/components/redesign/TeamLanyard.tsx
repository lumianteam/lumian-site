"use client";

/* "Our team" — every member hangs on a sudo-studio lanyard (after Lanyard Team
   by El Mehdi Sekrare, MIT). Tuned calm: badges barely sway, the mouse only
   nudges them gently, they settle fast and never spin out of view — the point
   is to see the people. Drag to swing, click to flip for the role. Avatars are
   our own peep characters, drawn in the hero's style. */
import * as React from "react";
import { useLang } from "@/i18n/LanguageProvider";
import SectionHeader from "./ui/SectionHeader";
import "./team-lanyard.css";

type Member = { id: string; name: { fa: string; en: string }; role: { fa: string; en: string }; avatar?: string; initials: string; accent: string };

const MEMBERS: Member[] = [
  { id: "aref", name: { fa: "عارف پورهاشمی", en: "Aref Pourhashemi" }, role: { fa: "سرپرست تیم · توسعه‌دهنده بک‌اند", en: "Team Leader · Backend developer" }, avatar: "/images/team/peeps/aref-pourhashemi.webp", initials: "AP", accent: "#0c9c93" },
  { id: "arefe", name: { fa: "عارفه موسوی", en: "Arefe Mousavi" }, role: { fa: "مدیر پروژه · فرانت‌اند · موشن", en: "Project Manager · Frontend · Motion" }, avatar: "/images/team/peeps/arefe-mousavi.webp", initials: "AM", accent: "#141a19" },
  { id: "mehran", name: { fa: "مهران حاتمی", en: "Mehran Hatami" }, role: { fa: "طراحی گرافیک", en: "Graphic design" }, avatar: "/images/team/peeps/mehran-hatami.webp", initials: "MH", accent: "#2bb5ab" },
  { id: "shirin", name: { fa: "شیرین محبی", en: "Shirin Mohebi" }, role: { fa: "توسعه‌دهنده فرانت‌اند", en: "Frontend developer" }, avatar: "/images/team/peeps/shirin-mohebi.webp", initials: "SM", accent: "#0e6e67" },
  { id: "mahdie", name: { fa: "مهدیه صفار", en: "Mahdie Saffar" }, role: { fa: "توسعه‌دهنده بک‌اند", en: "Backend developer" }, avatar: "/images/team/peeps/mahdie-saffar.webp", initials: "MS", accent: "#1d4d48" },
  { id: "reyhane", name: { fa: "ریحانه فیروزی", en: "Reyhane Firouzi" }, role: { fa: "طراحی UI/UX", en: "UI/UX design" }, initials: "RF", accent: "#3ecfc4" },
];

const COPY = {
  fa: { kick: "تیم ما", title: "تیمی متخصص، از طراحی تا تحویل", lead: "طراحان و توسعه‌دهندگانی که از نخستین جلسه تا راه‌اندازی، مستقیماً روی پروژه‌ی شما کار می‌کنند.", hint: "برای دیدن نقش هر عضو، روی کارت او بزنید.", flip: "برگرداندن کارت", about: "نقش", access: "دسترسی کامل", event: "SUDO STUDIO" },
  en: { kick: "Our team", title: "Specialists, from design to delivery", lead: "Designers and engineers who work on your project directly, from the first meeting to launch.", hint: "Tap a badge to see each member's role.", flip: "Flip badge", about: "Role", access: "All access", event: "SUDO STUDIO" },
} as const;

/* ---------- calm physics (much softer than the original) ---------- */
const GRAVITY = 2600;
const SWING_DAMP = 2.4; // settles quickly
const HINGE_K = 120;
const HINGE_DAMP = 11;
const STRETCH_K = 260;
const STRETCH_DAMP = 18;
const FLIP_K = 170;
const FLIP_DAMP = 2 * Math.sqrt(FLIP_K) * 0.8;
const DROP_K = 110;
const DROP_DAMP = 2 * Math.sqrt(DROP_K) * 0.62;
const MAX_ANGLE = 0.55; // never swings far
const WIND = 0.12; // barely-there idle sway
const BRUSH = 0.22; // the mouse only nudges
const RAIL_Y = 18;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function seeded(seed: number) {
  let a = seed || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Barcode({ seed }: { seed: number }) {
  const r = seeded(seed);
  const bars: [number, number][] = [];
  let x = 0;
  while (x < 96) {
    const w = 0.8 + Math.floor(r() * 3) * 0.9;
    if (r() > 0.3) bars.push([x, w]);
    x += w + 0.9 + r() * 1.2;
  }
  return (
    <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" className="lt-barcode">
      {bars.map(([bx, w], i) => (
        <rect key={i} x={bx} y={0} width={w} height={20} fill="currentColor" />
      ))}
    </svg>
  );
}

function FlipIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 8a5.5 5.5 0 0 1 9.4-3.9L13.5 5.6M13.5 2.5v3.1h-3.1M13.5 8a5.5 5.5 0 0 1-9.4 3.9L2.5 10.4M2.5 13.5v-3.1h3.1" />
    </svg>
  );
}

type Sim = {
  th: number[]; om: number[]; acc: number[]; ph: number[]; pv: number[]; s: number[]; sv: number[];
  f: number[]; fv: number[]; ft: number[]; dy: number[]; dv: number[]; delay: number[];
  drag: number; t0: number; raf: number; last: number; visible: boolean; entered: boolean;
};
const emptySim = (): Sim => ({ th: [], om: [], acc: [], ph: [], pv: [], s: [], sv: [], f: [], fv: [], ft: [], dy: [], dv: [], delay: [], drag: -1, t0: 0, raf: 0, last: 0, visible: false, entered: false });

export default function TeamLanyard() {
  const { lang } = useLang();
  const c = COPY[lang];
  const members = MEMBERS;
  const count = members.length;

  const stageRef = React.useRef<HTMLDivElement>(null);
  const colEls = React.useRef<(HTMLDivElement | null)[]>([]);
  const groupEls = React.useRef<(HTMLDivElement | null)[]>([]);
  const strapEls = React.useRef<(HTMLDivElement | null)[]>([]);
  const cardEls = React.useRef<(HTMLDivElement | null)[]>([]);
  const innerEls = React.useRef<(HTMLDivElement | null)[]>([]);
  const sheenEls = React.useRef<(HTMLDivElement | null)[]>([]);
  const sim = React.useRef<Sim>(emptySim());
  const pointer = React.useRef({ id: -1, index: -1, x: 0, y: 0, grab: 1, moved: false, lastT: 0 });

  const [layout, setLayout] = React.useState({ colW: 200, cardW: 180, scroll: false, ready: false });
  const [flipped, setFlipped] = React.useState<boolean[]>(() => members.map(() => false));
  const [reduced, setReduced] = React.useState(false);

  const cardH = Math.round(layout.cardW * 1.5);
  const strapW = clamp(Math.round(layout.cardW * 0.085), 10, 16);
  const lengths = React.useMemo(
    () => members.map((m, i) => Math.round(layout.cardW * (0.42 + (hashString(m.id + i) % 4) * 0.09))),
    [members, layout.cardW],
  );
  const maxLen = Math.max(...lengths);
  const stageH = RAIL_Y + maxLen + cardH + 56;

  const live = React.useRef({ lengths, cardH, reduced, count });
  React.useEffect(() => {
    live.current = { lengths, cardH, reduced, count };
  });

  React.useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = (width: number) => {
      const minCol = 176;
      const scroll = count * minCol > width;
      const colW = scroll ? minCol : width / count;
      const cardW = Math.round(clamp(colW * 0.82, 140, 220));
      setLayout((p) => (p.ready && Math.abs(p.colW - colW) < 0.5 && p.cardW === cardW && p.scroll === scroll ? p : { colW, cardW, scroll, ready: true }));
    };
    measure(el.clientWidth);
    const ro = new ResizeObserver((e) => e[0] && measure(e[0].contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [count]);

  const paint = React.useCallback((i: number) => {
    const S = sim.current;
    const L = live.current.lengths[i] ?? 0;
    const th = S.th[i] ?? 0, ph = S.ph[i] ?? 0, s = S.s[i] ?? 1, f = S.f[i] ?? 0, dy = S.dy[i] ?? 0, om = S.om[i] ?? 0;
    const g = groupEls.current[i], st = strapEls.current[i], cd = cardEls.current[i], inner = innerEls.current[i], sheen = sheenEls.current[i];
    if (g) g.style.transform = `translate3d(0,${dy.toFixed(2)}px,0) rotate(${(-th).toFixed(4)}rad)`;
    if (st) st.style.transform = `scaleY(${s.toFixed(4)})`;
    if (cd) cd.style.transform = `translate3d(-50%,${((s - 1) * L).toFixed(2)}px,0) rotate(${(-ph).toFixed(4)}rad)`;
    if (inner) inner.style.transform = `perspective(900px) rotateY(${(f * 180 + clamp(-om * 4, -10, 10)).toFixed(2)}deg)`;
    if (sheen) sheen.style.transform = `translate3d(${(-(th + ph) * 140).toFixed(1)}%,0,0)`;
  }, []);

  /* the loop calls itself through a ref (keeps the hooks linter happy) */
  const stepRef = React.useRef<(now: number) => void>(() => {});
  const loop = React.useCallback((now: number) => stepRef.current(now), []);
  const step = React.useCallback(
    (now: number) => {
      const S = sim.current;
      const { lengths: Ls, reduced: red, count: n } = live.current;
      const dt = S.last ? Math.min(1 / 30, (now - S.last) / 1000) : 1 / 60;
      S.last = now;
      const h = dt / 2, t = now / 1000;
      let busy = false;
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < n; i++) {
          const L = Math.max(40, Ls[i] ?? 120);
          if (i !== S.drag) {
            const wind = WIND * (Math.sin(t * 0.7 + i * 1.31) + 0.5 * Math.sin(t * 0.31 + i * 2.07));
            const a = -(GRAVITY / L) * Math.sin(S.th[i]) - SWING_DAMP * S.om[i] + wind;
            S.acc[i] = a;
            S.om[i] += a * h;
            S.th[i] = clamp(S.th[i] + S.om[i] * h, -MAX_ANGLE, MAX_ANGLE);
          }
          const pa = -HINGE_K * S.ph[i] - HINGE_DAMP * S.pv[i] - S.acc[i] * 0.3;
          S.pv[i] += pa * h;
          S.ph[i] = clamp(S.ph[i] + S.pv[i] * h, -0.35, 0.35);
          if (i !== S.drag) {
            const sa = -STRETCH_K * (S.s[i] - 1) - STRETCH_DAMP * S.sv[i];
            S.sv[i] += sa * h;
            S.s[i] += S.sv[i] * h;
          }
          const fa = -FLIP_K * (S.f[i] - S.ft[i]) - FLIP_DAMP * S.fv[i];
          S.fv[i] += fa * h;
          S.f[i] += S.fv[i] * h;
          if (now - S.t0 > S.delay[i]) {
            const da = -DROP_K * S.dy[i] - DROP_DAMP * S.dv[i];
            S.dv[i] += da * h;
            S.dy[i] += S.dv[i] * h;
          }
        }
      for (let i = 0; i < n; i++) {
        paint(i);
        if (Math.abs(S.om[i]) > 0.01 || Math.abs(S.th[i]) > 0.002 || Math.abs(S.pv[i]) > 0.01 || Math.abs(S.s[i] - 1) > 0.001 || Math.abs(S.f[i] - S.ft[i]) > 0.002 || Math.abs(S.dy[i]) > 0.3 || Math.abs(S.dv[i]) > 0.3) busy = true;
      }
      if (S.drag >= 0 || S.visible) busy = true;
      S.raf = busy && !red && S.visible ? requestAnimationFrame(loop) : 0;
    },
    [paint, loop],
  );
  React.useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const kick = React.useCallback(() => {
    const S = sim.current;
    if (live.current.reduced || S.raf || !S.visible) return;
    S.last = 0;
    S.raf = requestAnimationFrame(loop);
  }, [loop]);

  React.useEffect(() => {
    const S = sim.current;
    for (let i = 0; i < count; i++) {
      S.th[i] ??= 0; S.om[i] ??= 0; S.acc[i] ??= 0; S.ph[i] ??= 0; S.pv[i] ??= 0; S.s[i] ??= 1; S.sv[i] ??= 0;
      S.f[i] ??= 0; S.fv[i] ??= 0; S.ft[i] ??= 0; S.dy[i] ??= 0; S.dv[i] ??= 0; S.delay[i] ??= 0;
    }
    for (let i = 0; i < count; i++) paint(i);
  }, [count, paint]);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el || !layout.ready) return;
    const S = sim.current;
    const io = new IntersectionObserver(
      ([e]) => {
        S.visible = !!e?.isIntersecting;
        if (!S.visible) return;
        if (!S.entered) {
          S.entered = true;
          if (!live.current.reduced) {
            S.t0 = performance.now();
            for (let i = 0; i < count; i++) {
              S.dy[i] = -(RAIL_Y + (live.current.lengths[i] ?? 0) + live.current.cardH + 80);
              S.dv[i] = 0;
              S.delay[i] = 110 * i;
              S.om[i] = (i % 2 ? 1 : -1) * 0.35;
              paint(i);
            }
          }
          groupEls.current.forEach((g) => g && (g.style.opacity = "1"));
        }
        kick();
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(S.raf);
      S.raf = 0;
    };
  }, [layout.ready, count, kick, paint]);

  React.useEffect(() => {
    const S = sim.current;
    if (reduced)
      for (let i = 0; i < count; i++) {
        S.th[i] = 0; S.om[i] = 0; S.ph[i] = 0; S.pv[i] = 0; S.s[i] = 1; S.sv[i] = 0; S.f[i] = S.ft[i]; S.fv[i] = 0; S.dy[i] = 0; S.dv[i] = 0;
      }
    for (let i = 0; i < count; i++) paint(i);
    kick();
  }, [layout, reduced, count, paint, kick]);

  const toggleFlip = React.useCallback(
    (i: number) => {
      setFlipped((prev) => {
        const next = [...prev];
        next[i] = !prev[i];
        const S = sim.current;
        S.ft[i] = next[i] ? 1 : 0;
        if (live.current.reduced) {
          S.f[i] = S.ft[i];
          paint(i);
        } else {
          S.om[i] += (i % 2 ? -1 : 1) * 0.5;
          kick();
        }
        return next;
      });
    },
    [kick, paint],
  );

  const anchorOf = (i: number) => {
    const col = colEls.current[i];
    if (!col) return null;
    const r = col.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + RAIL_Y };
  };
  const onDown = (i: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("a,button")) return;
    const a = anchorOf(i);
    if (!a) return;
    Object.assign(pointer.current, { id: e.pointerId, index: i, x: e.clientX, y: e.clientY, moved: false, lastT: performance.now(), grab: Math.max(40, Math.hypot(e.clientX - a.x, e.clientY - a.y)) });
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (i: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    if (p.id !== e.pointerId || p.index !== i || live.current.reduced) return;
    const S = sim.current;
    if (!p.moved && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 6) {
      p.moved = true;
      S.drag = i;
    }
    if (!p.moved) return;
    const a = anchorOf(i);
    if (!a) return;
    const now = performance.now();
    const dt = Math.max(8, now - p.lastT) / 1000;
    const dx = e.clientX - a.x, dy = Math.max(8, e.clientY - a.y);
    const th = clamp(Math.atan2(dx, dy), -MAX_ANGLE, MAX_ANGLE);
    const prev = S.th[i];
    S.th[i] = th;
    S.om[i] = S.om[i] * 0.4 + ((th - prev) / dt) * 0.4;
    S.s[i] = clamp(Math.hypot(dx, dy) / p.grab, 0.94, 1.12);
    S.sv[i] = 0;
    p.lastT = now;
    kick();
  };
  const onUp = (i: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    if (p.id !== e.pointerId) return;
    const S = sim.current;
    p.id = -1;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (S.drag === i) {
      S.drag = -1;
      S.om[i] = clamp(S.om[i], -3, 3);
      kick();
    } else if (!p.moved && e.type === "pointerup") toggleFlip(i);
  };
  /* brushing past a badge only nudges it */
  const brush = React.useRef({ x: 0, t: 0 });
  const onStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || pointer.current.id >= 0 || live.current.reduced) return;
    const now = performance.now(), b = brush.current;
    const vx = b.t ? (e.clientX - b.x) / Math.max(8, now - b.t) : 0;
    b.x = e.clientX;
    b.t = now;
    if (Math.abs(vx) < 0.12) return;
    for (let i = 0; i < count; i++) {
      const r = cardEls.current[i]?.getBoundingClientRect();
      if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        sim.current.om[i] = clamp(sim.current.om[i] + vx * BRUSH * (150 / (live.current.lengths[i] ?? 120)), -1.2, 1.2);
        kick();
      }
    }
  };

  return (
    <section id="team" className="rd lt" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      <SectionHeader className="lt-head" kicker={c.kick} title={c.title} lead={c.lead} />

      <div ref={stageRef} role="list" aria-label={c.kick} onPointerMove={onStageMove} className={`lt-stage${layout.scroll ? " is-scroll" : ""}`} style={{ height: stageH }}>
        <div className="lt-row" style={{ width: layout.scroll ? count * layout.colW : "100%" }}>
          <div className="lt-rail" aria-hidden="true" style={{ top: RAIL_Y - 4 }} />
          {members.map((m, i) => {
            const seed = hashString(m.id);
            const number = String(seed % 1000).padStart(3, "0");
            const L = lengths[i];
            const isFlipped = flipped[i];
            const name = m.name[lang];
            const strap = `${c.event} · `.repeat(6);
            return (
              <div key={m.id} role="listitem" ref={(el) => { colEls.current[i] = el; }} className="lt-col" style={{ width: layout.colW }}>
                <i className="lt-hook" aria-hidden="true" style={{ top: RAIL_Y - 7 }} />
                <div ref={(el) => { groupEls.current[i] = el; }} className="lt-group" style={{ top: RAIL_Y, height: L, opacity: 0 }}>
                  <div ref={(el) => { strapEls.current[i] = el; }} className="lt-strap" aria-hidden="true" style={{ left: -strapW / 2, width: strapW, height: L, background: m.accent }}>
                    <span style={{ fontSize: Math.max(7, strapW * 0.6) }}>{strap}</span>
                  </div>
                  <div
                    ref={(el) => { cardEls.current[i] = el; }}
                    onPointerDown={onDown(i)}
                    onPointerMove={onMove(i)}
                    onPointerUp={onUp(i)}
                    onPointerCancel={onUp(i)}
                    className="lt-card"
                    style={{ top: L, width: layout.cardW, height: cardH, fontSize: layout.cardW / 13.5 }}
                  >
                    <svg aria-hidden="true" viewBox="0 0 40 34" className="lt-clip" style={{ top: -layout.cardW * 0.1, width: layout.cardW * 0.2 }}>
                      <rect x="11" y="0" width="18" height="12" rx="3" fill="currentColor" />
                      <rect x="14" y="2.5" width="12" height="2" rx="1" fill="white" fillOpacity=".35" />
                      <path d="M15 11 L15 22 a5 5 0 0 0 10 0 L25 11" fill="none" stroke="currentColor" strokeWidth="2.6" />
                    </svg>
                    <i className="lt-shadow" aria-hidden="true" />
                    <div ref={(el) => { innerEls.current[i] = el; }} className="lt-inner">
                      {/* FRONT */}
                      <div className="lt-face lt-front" inert={isFlipped}>
                        <div className="lt-band" style={{ background: `linear-gradient(135deg, ${m.accent}, color-mix(in oklab, ${m.accent} 70%, black))` }}>
                          <i className="lt-slot" aria-hidden="true" />
                          <div className="lt-band-row" dir="ltr">
                            <span>{c.event}</span>
                            <span>No. {number}</span>
                          </div>
                        </div>
                        <div className="lt-body">
                          <div className="lt-avatar" style={{ background: `color-mix(in oklab, ${m.accent} 22%, #e3f5f1)` }}>
                            {m.avatar ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={m.avatar} alt="" draggable={false} loading="lazy" />
                            ) : (
                              <span aria-hidden="true">{m.initials}</span>
                            )}
                          </div>
                          <p className="lt-name">{name}</p>
                          <p className="lt-role">{m.role[lang]}</p>
                          <div className="lt-foot">
                            <div className="lt-access">
                              <span>{c.access}</span>
                              <Barcode seed={seed} />
                            </div>
                            <button type="button" onClick={() => toggleFlip(i)} aria-label={`${c.flip}: ${name}`} aria-pressed={isFlipped} className="lt-flip">
                              <FlipIcon />
                            </button>
                          </div>
                        </div>
                        <div className="lt-glare" aria-hidden="true">
                          <div ref={(el) => { sheenEls.current[i] = el; }} />
                        </div>
                      </div>
                      {/* BACK */}
                      <div className="lt-face lt-back" inert={!isFlipped}>
                        <i className="lt-slot" aria-hidden="true" />
                        <span className="lt-about" style={{ color: m.accent === "#141a19" ? undefined : m.accent }}>
                          {c.about}
                        </span>
                        <p className="lt-name">{name}</p>
                        <ul className="lt-skills">
                          {m.role[lang].split(" · ").map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ul>
                        <div className="lt-back-foot">
                          <span dir="ltr">sudo studio · No. {number}</span>
                          <button type="button" onClick={() => toggleFlip(i)} aria-label={`${c.flip}: ${name}`} className="lt-flip">
                            <FlipIcon />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <p className="lt-hint">{c.hint}</p>
    </section>
  );
}
