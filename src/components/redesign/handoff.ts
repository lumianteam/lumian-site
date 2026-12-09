/* Shared-element transitions between the works orbit and a project page.

   Open:  the clicked image leaves its spot, the page behind fades to the
          project's own colour, and the image grows into the project hero's
          desktop mockup (deviceRect) — then the route changes underneath.
   Close: the hero mockup shrinks away as the works page's colour comes
          back; the works page then flies the image home to its orbit card.

   Module memory survives client-side navigation and is empty on a fresh
   load, so server and client always agree on the first render. */

import "./ui/handoff.css";

type Rect = { left: number; top: number; width: number; height: number };

let opening: { slug: string; src: string; ratio: number } | null = null;
let returning: { slug: string; src: string; rect: Rect; at: number } | null = null;

/** read without clearing (React may run state initialisers twice in dev) */
export const peekHandoff = (slug: string) => (opening && opening.slug === slug ? { src: opening.src, ratio: opening.ratio } : null);
export const clearHandoff = () => {
  opening = null;
};

export const NARROW = 760;

/** the colour the page fades to while a project opens — the project hero's
    background (the site's own mint / dark teal, see .gv-hero) */
export const heroBg = () => (document.documentElement.dataset.theme === "dark" ? "#101418" : "#e8f8f8");
export const DESKTOP_RATIO = 900 / 1440; // live desktop captures are 1440×900

/** Where the hero's desktop screenshot sits (viewport px, page scrolled to
    top) for a screenshot of height/width `r`. The screen always takes the
    image's own proportions, so nothing is cropped. .gv-device in gravity.css
    mirrors these numbers. */
export function deviceRect(r = DESKTOP_RATIO, W = innerWidth, H = innerHeight): Rect {
  if (W < NARROW) {
    const width = W - 32;
    return { left: 16, top: 84 + 24, width, height: width * r };
  }
  const HH = Math.max(H, 700);
  const width = Math.min(W * 0.56, 1000, (HH - 330) / r);
  const bar = 30;
  const h = bar + width * r;
  const top = HH * 0.5 + 70 - h / 2;
  return { left: (W - width) / 2, top: top + bar, width, height: width * r };
}

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function layer(src: string, rect: Rect, radius: number) {
  const ov = document.createElement("div");
  ov.className = "po-img";
  const img = document.createElement("img");
  img.alt = "";
  img.src = src;
  ov.append(img);
  place(ov, rect, radius);
  return ov;
}
function place(el: HTMLElement, r: Rect, radius: number) {
  Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: `${radius}px` });
}
function tween(dur: number, fn: (e: number, k: number) => void, done: () => void) {
  const t0 = performance.now();
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / dur);
    fn(ease(k), k);
    if (k < 1) requestAnimationFrame(step);
    else done();
  };
  requestAnimationFrame(step);
}

/** Grow `img` into the project hero, fading the page to `bg`, then call `go`. */
export function openProject(o: { slug: string; src: string; ratio: number; img: HTMLElement | null | undefined; bg: string; go: () => void }) {
  opening = { slug: o.slug, src: o.src, ratio: o.ratio };
  returning = null;
  if (!o.img || reduced()) return o.go();
  const from = o.img.getBoundingClientRect();
  const to = deviceRect(o.ratio);
  const veil = document.createElement("div");
  veil.className = "po-veil";
  veil.style.background = o.bg;
  const ov = layer(o.src, from, 14);
  document.body.append(veil, ov);
  /* a slight arc: the image first drifts toward the centre, then settles */
  const mid: Rect = {
    left: lerp(from.left, to.left, 0.5) + (innerWidth / 2 - (from.left + from.width / 2)) * 0.15,
    top: lerp(from.top, to.top, 0.5),
    width: lerp(from.width, to.width, 0.5),
    height: lerp(from.height, to.height, 0.5),
  };
  tween(
    1000,
    (e, k) => {
      const a = Math.min(1, e * 2), b = Math.max(0, e * 2 - 1);
      const r =
        e < 0.5
          ? { left: lerp(from.left, mid.left, a), top: lerp(from.top, mid.top, a), width: lerp(from.width, mid.width, a), height: lerp(from.height, mid.height, a) }
          : { left: lerp(mid.left, to.left, b), top: lerp(mid.top, to.top, b), width: lerp(mid.width, to.width, b), height: lerp(mid.height, to.height, b) };
      place(ov, r, lerp(14, 8, e));
      veil.style.opacity = String(Math.min(1, k * 1.8));
    },
    o.go,
  );
  const clean = () => {
    ov.classList.add("is-out");
    veil.remove();
    setTimeout(() => ov.remove(), 260);
  };
  addEventListener("po-landed", clean, { once: true });
  setTimeout(clean, 8000);
}

/** Leave a project: shrink the hero image a little while the works page's
    colour fades in, then `go`; the works page finishes the flight. */
export function closeProject(o: { slug: string; src: string; img: HTMLElement | null | undefined; bg: string; go: () => void }) {
  opening = null;
  const rect = o.img?.getBoundingClientRect();
  if (!rect || reduced() || rect.bottom < 0 || rect.top > innerHeight) {
    returning = null;
    return o.go();
  }
  const veil = document.createElement("div");
  veil.className = "po-veil";
  veil.style.background = o.bg;
  const ov = layer(o.src, rect, 8);
  ov.dataset.return = o.slug;
  document.body.append(veil, ov);
  const to: Rect = { left: rect.left + rect.width * 0.08, top: rect.top + rect.height * 0.08, width: rect.width * 0.84, height: rect.height * 0.84 };
  tween(
    420,
    (e) => {
      place(ov, { left: lerp(rect.left, to.left, e), top: lerp(rect.top, to.top, e), width: lerp(rect.width, to.width, e), height: lerp(rect.height, to.height, e) }, 8 + e * 6);
      veil.style.opacity = String(e);
    },
    () => {
      returning = { slug: o.slug, src: o.src, rect: to, at: Date.now() };
      o.go();
    },
  );
  /* the works page fades this out once its cards are back */
  addEventListener("po-returned", () => veil.classList.add("is-out"), { once: true });
  setTimeout(() => {
    veil.remove();
    ov.remove();
  }, 6000);
}

/** Called by a project page when it unmounts (browser back etc.), so the
    works page can still fly the image home. */
export function noteLeaving(slug: string, src: string, img: HTMLElement | null) {
  if (returning || opening) return;
  const r = img?.getBoundingClientRect();
  if (r && r.bottom > 0 && r.top < innerHeight) returning = { slug, src, rect: r, at: Date.now() };
}

/** The works page takes the pending return (if fresh) to animate it home. */
export function takeReturn() {
  const r = returning;
  returning = null;
  return r && Date.now() - r.at < 4000 ? r : null;
}

/** Fly the returning image from `rect` to the element `to`, then remove it. */
export function landOn(src: string, rect: Rect, to: HTMLElement, done: () => void) {
  let ov = document.querySelector<HTMLElement>(".po-img[data-return]");
  if (!ov) {
    ov = layer(src, rect, 10);
    document.body.append(ov);
  }
  dispatchEvent(new Event("po-returned"));
  const el = ov;
  if (reduced()) {
    el.remove();
    return done();
  }
  const start = el.getBoundingClientRect();
  tween(
    850,
    (e) => {
      const end = to.getBoundingClientRect();
      place(el, { left: lerp(start.left, end.left, e), top: lerp(start.top, end.top, e), width: lerp(start.width, end.width, e), height: lerp(start.height, end.height, e) }, lerp(12, 14, e));
    },
    () => {
      el.remove();
      document.querySelectorAll(".po-veil").forEach((v) => v.remove());
      done();
    },
  );
}
