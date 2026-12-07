"use client";

/* sudo studio hero. A crowd walks past; one person at a time says what they
   need (each character has its own request), the box under the headline runs
   a `sudo …` command for it, a package flies along an arc to that person, and
   their reply comes back — then the next one. Open Peeps (CC0) busts, cropped
   into /images/peeps/crowd.webp. */
import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { animate, stagger } from "framer-motion";
import { useLang } from "@/i18n/LanguageProvider";
import { useTheme } from "@/components/theme/ThemeToggle";
import BoxMark, { BOX } from "./BoxMark";
import { needsFor, type Need } from "./needs";
import "./crowd-hero.css";

/* sprite: 5 columns × 4 rows of 240×324 cells, 19 people */
const SPRITE = { cols: 5, rows: 4, count: 19 };

const COPY = {
  fa: {
    nav: [["خدمات", "#services"], ["نمونه‌کارها", "/works"], ["تیم", "/team"], ["تماس", "#contact"]],
    start: "شروع پروژه",
    l1: ["نیازت", "را", "بگو،"],
    pre: [] as string[],
    em: ["فراتر", "از", "انتظار"],
    post: ["می‌سازیم."],
    lead: " یعنی اجرا با بالاترین سطح دسترسی؛ ما هم همین‌طور کار می‌کنیم. نیازت را دقیق بررسی می‌کنیم و راه‌حلی تحویل می‌دهیم که در بهترین حالت ممکن کار کند.",
    cta: "نیازت را بگو",
    cta2: "نمونه‌کارها",
    lab: "در حال بررسی",
    done: "تحویل شد ✓",
    theme: ["حالت روشن", "حالت تاریک"],
  },
  en: {
    nav: [["Services", "#services"], ["Work", "/works"], ["Team", "/team"], ["Contact", "#contact"]],
    start: "Start a project",
    l1: ["Tell", "us", "what", "you", "need,"],
    pre: ["we", "build"],
    em: ["beyond", "expectations."],
    post: [] as string[],
    lead: " runs with the highest privileges, and so do we. We dig into what you really need and ship a solution that works at its very best.",
    cta: "Tell us what you need",
    cta2: "See our work",
    lab: "Reviewing",
    done: "Delivered ✓",
    theme: ["Light mode", "Dark mode"],
  },
} as const;

/* timeline of one request, in seconds from the moment a person is picked */
const T = { need: 0.7, compose: 1.9, throw: 3.3, land: 4.15, reply: 4.8, back0: 5.5, back1: 6.2, release: 7.4, end: 7.8, next: 6.6 };

type Peep = {
  el: HTMLDivElement;
  pe: HTMLDivElement;
  hp: HTMLDivElement;
  im: HTMLDivElement;
  cell: number;
  d: number; // depth 0 (far) … 1 (near)
  w: number;
  h: number;
  top: number; // y of the sprite's top inside the crowd box
  dir: 1 | -1;
  speed: number; // % of width per second
  x: number; // % of width
  px: number;
  v: number;
  state: "walk" | "locked" | "read";
  reached: boolean;
  ph: number;
  f: number;
  bob: number;
};

type Slot = {
  tip: HTMLDivElement;
  box: HTMLDivElement;
  p: Peep | null;
  n: Need;
  t0: number;
  st: number;
  ly: number;
  hx: number;
  ty: number;
  bw: number;
  bh: number;
};

const Words = ({ w }: { w: readonly string[] }) => (
  <>
    {w.map((x, i) => (
      <span key={i}>
        {i > 0 && " "}
        <span className="w">{x}</span>
      </span>
    ))}
  </>
);

export default function CrowdHero() {
  const ref = useRef<HTMLElement>(null);
  const { lang, setLang } = useLang();
  const { theme, toggle } = useTheme();
  const c = COPY[lang];
  const needs = useMemo(() => needsFor(lang), [lang]);

  useEffect(() => {
    const root = ref.current!;
    const $ = <E extends HTMLElement = HTMLElement>(s: string) => root.querySelector(s) as E;
    const rtl = lang === "fa";
    const copy = COPY[lang];
    const frozen = !!navigator.webdriver || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const A = frozen ? null : animate;
    let seed = frozen ? 7 : (Math.random() * 1e9) | 0;
    const rnd = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

    /* ---- the accent follows the theme ---- */
    let AC = "17,158,148";
    const readAC = () => {
      AC = getComputedStyle(root).getPropertyValue("--ac").trim() || AC;
    };
    readAC();
    const mo = new MutationObserver(readAC);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const al = (o: number) => `rgba(${AC},${o})`;

    /* ---- canvas + measurements ---- */
    const fx = $<HTMLCanvasElement>(".fx");
    const g = fx.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const crowd = $(".crowd");
    const btile = $(".btile");
    let W = 0, H = 0, CT = 0, CH = 0, BX = 0, BY = 0, BR = 30, CLEAR = 0, S = 1;
    const measure = () => {
      W = root.clientWidth;
      H = root.clientHeight;
      fx.width = W * dpr;
      fx.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const r = root.getBoundingClientRect(), b = btile.getBoundingClientRect();
      BX = b.left - r.left + b.width / 2;
      BY = b.top - r.top + b.height / 2;
      BR = b.height / 2;
      /* bubbles never cover the box or the command line under it */
      CLEAR = b.bottom - r.top + 52;
      /* the crowd fills what's left below */
      CT = Math.round(b.bottom - r.top + 58);
      crowd.style.top = `${CT}px`;
      CH = Math.max(150, H - CT);
      S = Math.min(1.05, Math.max(W < 640 ? 0.74 : 0.55, W / 1440), CH / 215);
    };
    measure();

    /* ---- the crowd: each face appears once ---- */
    const P: Peep[] = [];
    crowd.innerHTML = "";
    const size = (p: Peep) => {
      p.w = (112 + 92 * p.d) * S;
      p.h = p.w * 1.35;
      /* every drawing runs past the bottom edge (no cut-off torsos): near people show
         80% of their bust, far ones 90%; on short screens they're cropped at the chest */
      p.top = Math.max(-0.04 * p.h, CH - p.h * (0.8 + 0.1 * (1 - p.d)));
      const st = p.im.style;
      st.backgroundSize = `${(SPRITE.cols * p.w).toFixed(1)}px ${(SPRITE.rows * p.h).toFixed(1)}px`;
      st.backgroundPosition = `${(-(p.cell % SPRITE.cols) * p.w).toFixed(1)}px ${(-((p.cell / SPRITE.cols) | 0) * p.h).toFixed(1)}px`;
      p.el.style.width = `${p.w.toFixed(1)}px`;
      p.el.style.height = `${p.h.toFixed(1)}px`;
    };
    const used = new Set<number>();
    const place = (p: Peep, anywhere: boolean, i = 0, n = 1) => {
      /* spread the starting crowd evenly in depth */
      p.d = anywhere ? (i + rnd()) / n : rnd();
      p.dir = rnd() < 0.5 ? 1 : -1;
      p.speed = 100 / (18 + rnd() * 26);
      p.x = anywhere ? -4 + rnd() * 108 : p.dir > 0 ? -12 : 112;
      p.v = 1;
      p.state = "walk";
      p.reached = false;
      p.ph = rnd() * 6.283;
      p.f = 1.4 + p.speed * 0.2;
      p.bob = 0;
      p.px = (p.x / 100) * W;
      if (p.cell >= 0) used.delete(p.cell);
      let cell = (rnd() * SPRITE.count) | 0;
      for (let k = 0; k < SPRITE.count && used.has(cell); k++) cell = (cell + 1) % SPRITE.count;
      used.add(cell);
      p.cell = cell;
      p.el.className = "pw";
      p.el.style.zIndex = String(10 + ((p.d * 100) | 0));
      p.im.style.setProperty("--d", p.d.toFixed(3));
      p.im.style.setProperty("--s", String(p.dir));
      size(p);
    };
    const N = W < 640 ? 7 : W < 1024 ? 11 : 15;
    for (let i = 0; i < N; i++) {
      const el = document.createElement("div");
      el.innerHTML =
        '<div class="pe"><div class="hp"><div class="im"></div><i class="ok"><svg viewBox="0 0 24 24"><path fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg></i></div></div>';
      crowd.appendChild(el);
      const pe = el.firstChild as HTMLDivElement;
      const hp = pe.firstChild as HTMLDivElement;
      const p = { el, pe, hp, im: hp.firstChild as HTMLDivElement, cell: -1 } as Peep;
      place(p, true, i, N);
      P.push(p);
    }
    const head = (p: Peep): [number, number] => [p.px, CT + p.top + p.h * 0.27 + p.bob];

    const ro = new ResizeObserver(() => {
      measure();
      P.forEach(size);
    });
    ro.observe(root);

    /* ---- speech bubbles: two can overlap briefly while one hands over ---- */
    const SL: Slot[] = [0, 1].map(() => {
      const tip = document.createElement("div");
      tip.className = "tip";
      tip.innerHTML = '<div class="cen"><div class="tbox"></div></div>';
      root.appendChild(tip);
      return { tip, box: tip.querySelector(".tbox") as HTMLDivElement, p: null, n: needs[0], t0: 0, st: 0, ly: 0, hx: 0, ty: 0, bw: 0, bh: 0 };
    });
    const cbox = $(".cbox"), clab = $(".cbox .lab"), ctxt = $(".cbox .cmd");
    let comp: { n: Need; t0: number; k: number } | null = null;

    const pop = (el: HTMLElement, on: boolean) => {
      if (A) A(el, { scale: on ? [0, 1] : [1, 0], opacity: on ? [0, 1] : [1, 0] }, on ? { type: "spring", stiffness: 420, damping: 22 } : { duration: 0.2 });
      else {
        el.style.transform = `scale(${on ? 1 : 0})`;
        el.style.opacity = on ? "1" : "0";
      }
    };
    const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);
    const setBox = (s: Slot, cls: string, tag: string, tagCls: string, text: string) => {
      s.box.className = cls;
      s.box.innerHTML = `<span class="tg ${tagCls}">${esc(tag)}</span><span class="tx">${esc(text)}</span>`;
      s.bw = s.box.offsetWidth;
      s.bh = s.box.offsetHeight;
    };
    const flip = (s: Slot) => {
      const set = () => setBox(s, "tbox reply", copy.done, "done", s.n.reply);
      if (A)
        A(s.box, { rotateX: [0, 90] }, { duration: 0.14, ease: "easeIn" }).then(() => {
          set();
          A(s.box, { rotateX: [-90, 0] }, { type: "spring", stiffness: 480, damping: 20 });
        });
      else set();
    };
    const hop = (p: Peep) => {
      if (A) A(p.hp, { y: [0, -14, 0], scale: [1, 1.04, 1] }, { duration: 0.6, ease: [0.3, 0, 0.3, 1] });
    };
    const bump = (k: number) => {
      if (A) A(btile, { scale: [1, k, 1] }, { duration: 0.45, ease: [0.3, 0, 0.2, 1] });
    };
    const hit = (cl: string) => {
      if (frozen) return;
      const e = $("." + cl);
      e.classList.remove("hit");
      void e.offsetWidth;
      e.classList.add("hit");
    };

    /* ---- who speaks next: a nearer person nobody has heard from lately ---- */
    let side = 1, nextAt = 0.8;
    const recent: number[] = [];
    const pick = () => {
      const act = SL.filter((s) => s.p).map((s) => s.p!.px);
      const gap = Math.max(220, W * 0.3);
      const ok = (p: Peep) => {
        if (p.state !== "walk" || p.reached || p.d < 0.45) return false;
        const f = p.px + ((p.dir * p.speed * 0.3) / 100) * W * T.release;
        return p.px > W * 0.12 && p.px < W * 0.88 && f > W * 0.06 && f < W * 0.94 && act.every((a) => Math.abs(a - p.px) > gap);
      };
      let cand = P.filter(ok);
      const fresh = cand.filter((p) => !recent.includes(p.cell));
      if (fresh.length) cand = fresh;
      const pref = cand.filter((p) => (p.px - BX) * side > 0);
      if (pref.length) cand = pref;
      if (!cand.length) return null;
      side = -side;
      return cand[(rnd() * cand.length) | 0];
    };
    const start = (now: number) => {
      const s = SL.find((s) => !s.p);
      if (!s) return void (nextAt = now + 0.2);
      const p = pick();
      if (!p) return void (nextAt = now + 0.25);
      s.p = p;
      s.n = needs[p.cell % needs.length];
      s.t0 = now;
      s.st = 0;
      s.ly = 0;
      recent.push(p.cell);
      if (recent.length > 8) recent.shift();
      nextAt = now + T.next;
      p.state = "locked";
      p.el.classList.add("lock");
      p.el.style.zIndex = "300";
    };

    /* the package that flies out: same geometry as <BoxMark/>, with a sticker edge */
    const poly = (pts: string) => {
      const a = pts.split(" ").map((q) => q.split(",").map(Number));
      g.beginPath();
      a.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
    };
    const drawBox = (x: number, y: number, rot: number, sc: number) => {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.scale(sc * 0.34, sc * 0.34);
      g.translate(-50, -50);
      g.setLineDash([]);
      g.globalAlpha = 1;
      g.lineJoin = "round";
      g.shadowColor = al(0.6);
      g.shadowBlur = 20;
      g.strokeStyle = "#fff";
      g.fillStyle = "#fff";
      g.lineWidth = 18;
      poly(BOX.hex);
      g.fill();
      g.stroke();
      g.shadowBlur = 0;
      g.fillStyle = BOX.ink;
      g.strokeStyle = BOX.ink;
      g.lineWidth = 8;
      poly(BOX.hex);
      g.fill();
      g.stroke();
      g.fillStyle = BOX.teal;
      poly(BOX.side);
      g.fill();
      g.fillStyle = BOX.ink;
      poly(BOX.tapeSide);
      g.fill();
      g.fillStyle = BOX.white;
      poly(BOX.flapA);
      g.fill();
      poly(BOX.flapB);
      g.fill();
      g.restore();
    };

    const drawReach = (s: Slot, a: number, now: number, hx: number, hy: number) => {
      const p = s.p!;
      const COL = `rgb(${AC})`;
      const P0 = [BX, BY + BR];
      const P1 = [(P0[0] + hx) / 2, Math.min(P0[1], hy) - (20 + Math.abs(hx - P0[0]) * 0.06)];
      const B = (u: number) => {
        const v = 1 - u;
        return [v * v * P0[0] + 2 * v * u * P1[0] + u * u * hx, v * v * P0[1] + 2 * v * u * P1[1] + u * u * hy];
      };
      const seg = (u0: number, u1: number, n: number) => {
        g.beginPath();
        for (let i = 0; i <= n; i++) {
          const q = B(u0 + ((u1 - u0) * i) / n);
          if (i) g.lineTo(q[0], q[1]);
          else g.moveTo(q[0], q[1]);
        }
        g.stroke();
      };
      g.strokeStyle = COL;
      g.lineCap = "round";
      if (a < T.land) {
        /* a target ring locks onto the person */
        const R = p.w * 0.24, k = Math.min(1, a / 0.5), e = 1 - Math.pow(1 - k, 3);
        g.save();
        g.translate(hx, hy);
        g.rotate(now * 1.2);
        g.globalAlpha = 0.9 * k;
        g.lineWidth = 2;
        g.setLineDash([R * 0.5, R * 0.285]);
        g.beginPath();
        g.arc(0, 0, R * (2.2 - 1.2 * e), 0, 6.2832);
        g.stroke();
        g.restore();
      }
      if (a > T.compose - 0.3 && a < T.back1 + 0.4) {
        /* the thread: dashed while we work on it, solid while the reply comes back */
        g.save();
        g.lineWidth = 1.3;
        if (a < T.land) {
          g.globalAlpha = 0.6;
          g.setLineDash([3, 6]);
          g.lineDashOffset = -now * 24;
          seg(0, Math.min(1, (a - T.compose + 0.3) / 0.6), 28);
        } else {
          g.globalAlpha = 0.35 * Math.min(1, (T.back1 + 0.4 - a) / 0.4);
          seg(0, 1, 28);
        }
        g.restore();
      }
      if (a >= T.throw && a < T.land) {
        /* the package flies along the arc */
        const u = ease((a - T.throw) / (T.land - T.throw));
        g.save();
        g.shadowColor = al(0.8);
        g.shadowBlur = 14;
        for (let i = 0; i < 14; i++) {
          const u1 = u - (0.46 * i) / 14, u0 = u - (0.46 * (i + 1)) / 14;
          if (u1 <= 0) break;
          const f = 1 - i / 14;
          g.globalAlpha = f * 0.2;
          g.lineWidth = 16 * f;
          seg(Math.max(0, u0), u1, 3);
          g.globalAlpha = f * 0.9;
          g.lineWidth = 5 * f + 1;
          seg(Math.max(0, u0), u1, 3);
        }
        g.restore();
        const q = B(u);
        drawBox(q[0], q[1], (u - 0.5) * 1.4 * Math.sign(hx - BX || 1), Math.min(1, (a - T.throw) / 0.15) * (1 + Math.sin(u * Math.PI) * 0.25));
      }
      if (a >= T.land && a < T.land + 0.65) {
        /* it lands */
        const k = (a - T.land) / 0.65, e = 1 - Math.pow(1 - k, 3);
        g.save();
        g.globalAlpha = 1 - k;
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(hx, hy, p.w * 0.2 + e * p.w * 0.32, 0, 6.2832);
        g.stroke();
        g.lineWidth = 2;
        for (let i = 0; i < 10; i++) {
          const an = (i / 10) * 6.2832 + s.t0, r0 = p.w * 0.3 + e * p.w * 0.22, r1 = r0 + 12 * (1 - k);
          g.beginPath();
          g.moveTo(hx + Math.cos(an) * r0, hy + Math.sin(an) * r0);
          g.lineTo(hx + Math.cos(an) * r1, hy + Math.sin(an) * r1);
          g.stroke();
        }
        g.restore();
      }
      if (a >= T.back0 && a < T.back1) {
        /* the reply travels back to the box */
        const u = 1 - ease((a - T.back0) / (T.back1 - T.back0));
        g.save();
        for (let i = 0; i < 8; i++) {
          const u0 = u + (0.22 * i) / 8, u1 = u + (0.22 * (i + 1)) / 8;
          if (u0 >= 1) break;
          g.globalAlpha = (1 - i / 8) * 0.7;
          g.lineWidth = 3 * (1 - i / 10);
          seg(u0, Math.min(1, u1), 3);
        }
        const q = B(u);
        g.globalAlpha = 1;
        g.shadowColor = al(0.8);
        g.shadowBlur = 12;
        g.fillStyle = COL;
        g.beginPath();
        g.arc(q[0], q[1], 6, 0, 6.2832);
        g.fill();
        g.shadowBlur = 0;
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(q[0], q[1], 2.4, 0, 6.2832);
        g.fill();
        g.restore();
      }
    };

    /* ---- main loop ---- */
    let mx = 0, tmx = 0;
    const onMove = (e: PointerEvent) => {
      tmx = (e.clientX - root.getBoundingClientRect().left) / W - 0.5;
    };
    addEventListener("pointermove", onMove);

    const tick = (now: number, dt: number, draw: boolean) => {
      mx += (tmx - mx) * Math.min(1, dt * 4);
      for (const p of P) {
        const tv = p.state === "walk" ? 1 : p.state === "locked" ? 0.3 : 0;
        p.v += (tv - p.v) * Math.min(1, dt * 5);
        p.x += p.dir * p.speed * p.v * dt;
        if ((p.x > 113 || p.x < -13) && p.state === "walk") place(p, false);
        const sw = Math.sin(now * Math.PI * p.f + p.ph);
        p.bob = -Math.abs(sw) * (1.5 + 2.5 * p.d) * p.v;
        p.px = (p.x / 100) * W - mx * p.d * W * 0.02;
        if (draw) p.pe.style.transform = `translate3d(${(p.px - p.w / 2).toFixed(1)}px,${(p.top + p.bob).toFixed(1)}px,0) rotate(${(sw * 0.7 * p.v).toFixed(2)}deg)`;
      }
      if (now >= nextAt) start(now);
      if (draw) g.clearRect(0, 0, W, H);
      for (const s of SL) {
        if (!s.p) continue;
        const a = now - s.t0, p = s.p, n = s.n;
        if (s.st < 1 && a >= T.need) {
          s.st = 1;
          setBox(s, "tbox", n.tag, "need", n.need);
          pop(s.box, true);
          hit("p1"); /* "tell us what you need" lights up as someone does */
        }
        if (s.st < 2 && a >= T.compose) {
          s.st = 2;
          comp = { n, t0: now, k: -1 };
          clab.textContent = copy.lab;
          ctxt.textContent = "";
          pop(cbox, true);
        }
        if (s.st < 3 && a >= T.throw) {
          s.st = 3;
          if (comp && comp.n === n) {
            pop(cbox, false);
            comp = null;
          }
          bump(1.16);
        }
        if (s.st < 4 && a >= T.land) {
          s.st = 4;
          p.state = "read";
          p.reached = true;
          p.el.classList.add("read");
          hop(p);
        }
        if (s.st < 5 && a >= T.reply) {
          s.st = 5;
          flip(s);
          hit("p2"); /* "beyond expectations" lights up with the reply */
        }
        if (s.st < 6 && a >= T.back1) {
          s.st = 6;
          bump(1.1);
          p.el.classList.add("done");
        }
        if (s.st < 7 && a >= T.release) {
          s.st = 7;
          pop(s.box, false);
          p.state = "walk";
          p.el.classList.remove("lock", "read");
          p.el.classList.add("seen");
          p.el.style.zIndex = String(10 + ((p.d * 100) | 0));
        }
        if (a >= T.end) {
          s.p = null;
          continue;
        }
        if (draw) {
          const [hx, hy] = head(p);
          s.hx = hx;
          /* above the head, but never over the box or the buttons */
          s.ty = Math.max(hy - p.h * 0.2 - 12, CLEAR + s.bh);
          let lift = 0;
          for (const o of SL) if (o !== s && o.p && o.t0 < s.t0 && Math.abs(o.hx - hx) < (o.bw + s.bw) / 2 + 16 && Math.abs(o.ty - s.ty) < s.bh + 10) lift = s.bh + 12;
          s.ly += (lift - s.ly) * Math.min(1, dt * 8);
          /* keep the bubble on screen; the little arrow still points at the head */
          const half = s.bw / 2 + 12;
          const tx = Math.min(W - half, Math.max(half, hx));
          s.box.style.setProperty("--ax", `${Math.max(-(s.bw / 2 - 18), Math.min(s.bw / 2 - 18, hx - tx)).toFixed(1)}px`);
          s.tip.style.transform = `translate(${tx.toFixed(1)}px,${(s.ty + s.ly).toFixed(1)}px)`;
          drawReach(s, a, now, hx, hy);
        }
      }
      if (comp) {
        const L = comp.n.cmd, k = Math.ceil(Math.min(1, (now - comp.t0) / 0.9) * L.length);
        if (k !== comp.k) {
          comp.k = k;
          ctxt.textContent = L.slice(0, k);
        }
      }
    };

    let raf = 0;
    const anims: { stop: () => void }[] = [];
    if (frozen) {
      /* screenshots and reduced motion: run until a package is in the air, then hold that frame */
      let i = 0;
      for (; i < 1800; i++) {
        tick(i / 60, 1 / 60, false);
        if (i > 300 && SL.some((s) => s.p && i / 60 - s.t0 > T.throw + 0.45 && i / 60 - s.t0 < T.throw + 0.5)) break;
      }
      tick(i / 60, 0, true);
      $(".p1").classList.add("lit");
    } else {
      anims.push(
        animate(root.querySelectorAll("h1 .w"), { opacity: [0, 1], y: [24, 0], filter: ["blur(10px)", "blur(0px)"] }, { duration: 0.9, ease: [0.2, 0.7, 0.2, 1], delay: stagger(0.06) }),
        animate(root.querySelectorAll(".kick,.lead,.ctas"), { opacity: [0, 1], y: [14, 0] }, { duration: 0.8, ease: [0.2, 0.7, 0.2, 1], delay: stagger(0.1, { startDelay: 0.25 }) }),
        animate(btile, { scale: [0, 1], rotate: [rtl ? 30 : -30, 0] }, { type: "spring", stiffness: 300, damping: 16, delay: 0.6 }),
        animate(crowd, { opacity: [0, 1] }, { duration: 0.9 }),
      );
      /* frames can come slowly in a busy tab: let the clock catch up so the loop stays in real time */
      let last = performance.now(), now = 0;
      const loop = (ms: number) => {
        const dt = Math.min(0.25, Math.max(0, (ms - last) / 1000));
        last = ms;
        now += dt;
        tick(now, dt, true);
        raf = requestAnimationFrame(loop);
      };
      loop(last);
    }

    return () => {
      cancelAnimationFrame(raf);
      anims.forEach((a) => a.stop());
      ro.disconnect();
      mo.disconnect();
      removeEventListener("pointermove", onMove);
      SL.forEach((s) => s.tip.remove());
      crowd.innerHTML = "";
      cbox.style.transform = "scale(0)";
      root.querySelectorAll(".ph").forEach((e) => e.classList.remove("hit", "lit"));
    };
  }, [lang, needs]);

  const dark = theme === "dark";

  return (
    <section ref={ref} className="sh" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      <div className="bg" aria-hidden="true">
        <i className="b1" />
        <i className="b2" />
        <i className="b3" />
        <div className="dome" />
        <div className="grid" />
      </div>

      <header className="nav">
        <div className="in">
          <Link className="brand" href="/" aria-label="sudo studio">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logo-l" src="/images/logo/sudo-black.png" alt="" width={30} height={30} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logo-d" src="/images/logo/sudo-white.png" alt="" width={30} height={30} />
            sudo studio
          </Link>
          <nav className="links">
            {c.nav.map(([label, href]) =>
              href.startsWith("/") ? (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ) : (
                <a key={href} href={href}>
                  {label}
                </a>
              ),
            )}
          </nav>
          <div className="acts">
            <div className="lang" role="group" aria-label="Language">
              <button type="button" aria-pressed={lang === "fa"} onClick={() => setLang("fa")}>
                فا
              </button>
              <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
                EN
              </button>
            </div>
            <button type="button" className="mode" onClick={toggle} aria-label={dark ? c.theme[0] : c.theme[1]} title={dark ? c.theme[0] : c.theme[1]}>
              {dark ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="4.2" />
                  <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1Z" />
                </svg>
              )}
            </button>
            <a className="btn pri start" href="#contact">
              <i className="dot" />
              {c.start}
            </a>
          </div>
        </div>
      </header>

      <div className="hero">
        <span className="kick">
          <i />
          <b>sudo</b> = superuser do
        </span>
        <h1>
          <span className="ph p1">
            <Words w={c.l1} />
          </span>
          <br />
          {c.pre.length > 0 && (
            <>
              <Words w={c.pre} />{" "}
            </>
          )}
          <span className="ph p2">
            <em>
              <Words w={c.em} />
            </em>
          </span>
          {c.post.length > 0 && (
            <>
              {" "}
              <Words w={c.post} />
            </>
          )}
        </h1>
        <p className="lead">
          <code>sudo</code>
          {c.lead}
        </p>
        {/* the box sits between the two buttons; everything is sent from it */}
        <div className="ctas">
          <a className="btn pri" href="#contact">
            {c.cta}
          </a>
          <div className="beacon" aria-hidden="true">
          <div className="btile">
            <BoxMark />
          </div>
          <div className="compose">
            <div className="cen">
              <div className="cbox">
                <span className="lab" />
                <span className="line">
                  <u>$</u>
                  <span className="cmd" />
                  <i className="caret" />
                </span>
              </div>
            </div>
          </div>
          </div>
          <Link className="btn" href="/works">
            {c.cta2}
          </Link>
        </div>
      </div>

      <div className="crowd" aria-hidden="true" />
      <canvas className="fx" aria-hidden="true" />
    </section>
  );
}
