"use client";

/* Project hero — "Orbital showcase". The desktop mockup sits exactly where
   the opening card finished its flight (deviceRect in handoff.ts), lands flat,
   then settles into a gentle 3D tilt. A phone and floating UI cards orbit it,
   each drifting at its own depth with the pointer. */
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { ProjectKit } from "@/data/projectMedia";
import { closeProject, noteLeaving } from "../handoff";
import Button from "../ui/Button";
import { BrowserBar, Phone, reducedMotion, useMagnetic } from "./bits";
import { GV, num } from "./copy";

export default function GravityHero({ kit, heroSrc, ratio, lang }: { kit: ProjectKit; heroSrc: string; ratio: number; lang: "fa" | "en" }) {
  const { project, live, theme } = kit;
  const c = GV[lang];
  const router = useRouter();
  const root = useRef<HTMLElement>(null);
  const heroImg = useRef<HTMLImageElement>(null);
  const visit = useMagnetic<HTMLAnchorElement & HTMLButtonElement>(0.25);

  const phone = kit.mobile;
  const cards = (live?.ui ?? []).filter((u) => ["nav", "button", "card", "form", "heading"].includes(u.kind)).slice(0, 2);
  const swatches = live?.palette?.length ? live.palette.slice(0, 5).map((p) => p.hex) : [theme.accent, theme.second, theme.tint, theme.deep];

  /* settle + pointer parallax, all in one rAF loop */
  useEffect(() => {
    const el = root.current!;
    const q = (s: string) => el.querySelector<HTMLElement>(s);
    const body = q(".gv-device__body"), phone = q(".gv-hero .gv-phone"), big = q(".gv-bigname"), orbits = q(".gv-orbits");
    const floats = Array.from(el.querySelectorAll<HTMLElement>(".gv-float"));
    const still = reducedMotion();
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const side = lang === "fa" ? -1 : 1;
    let mx = 0, my = 0, tx = 0, ty = 0, settle = still ? 1 : 0, raf = 0;
    const t0 = performance.now();
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
    };
    const frame = (now: number) => {
      const k = Math.min(1, (now - t0 - 250) / 1400);
      settle = still ? 1 : k <= 0 ? 0 : 1 - Math.pow(1 - k, 3);
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      if (body) body.style.transform = `rotateX(${(settle * 7 - my * 4).toFixed(2)}deg) rotateY(${(settle * 9 * side + mx * 6).toFixed(2)}deg) translateZ(0)`;
      if (phone) phone.style.translate = `${(mx * -22).toFixed(1)}px ${(my * -16 + (1 - settle) * 40).toFixed(1)}px`;
      if (phone) phone.style.opacity = String(settle);
      floats.forEach((f, i) => {
        const d = i % 2 ? 30 : 18;
        f.style.translate = `${(mx * d).toFixed(1)}px ${(my * d + (1 - settle) * 30).toFixed(1)}px`;
        f.style.opacity = String(settle);
      });
      if (big) big.style.translate = `${(mx * -40).toFixed(1)}px ${(my * -14).toFixed(1)}px`;
      if (orbits) orbits.style.translate = `${(mx * 14).toFixed(1)}px ${(my * 10).toFixed(1)}px`;
      raf = still ? 0 : requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    if (fine && !still) el.addEventListener("pointermove", onMove);
    const img = heroImg.current;
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      noteLeaving(project.slug, heroSrc, img);
    };
  }, [lang, project.slug, heroSrc]);

  const back = (e: React.MouseEvent) => {
    e.preventDefault();
    closeProject({
      slug: project.slug,
      src: heroSrc,
      img: heroImg.current,
      bg: document.documentElement.dataset.theme === "dark" ? "#061110" : "#ffffff",
      go: () => router.push("/works"),
    });
  };

  return (
    <section ref={root} className="gv-hero" aria-labelledby="gv-title" style={{ "--hero-r": ratio } as React.CSSProperties}>
      <svg className="gv-orbits" viewBox="0 0 1000 1000" aria-hidden="true">
        <ellipse cx="500" cy="500" rx="470" ry="150" />
        <ellipse cx="500" cy="500" rx="380" ry="300" />
        <ellipse cx="500" cy="500" rx="490" ry="420" />
        <circle cx="970" cy="500" r="5" />
        <circle cx="120" cy="500" r="3.5" />
      </svg>
      <div className="gv-bigname" aria-hidden="true">
        {project.name.en}
      </div>

      <header className="gv-head">
        <Button variant="secondary" size="sm" href="/works" onClick={back}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={lang === "fa" ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"} />
          </svg>
          {c.back}
        </Button>
        <span className="gv-count" dir="ltr">
          <b>{num(kit.number, lang)}</b> / {num(kit.total, lang)}
        </span>
      </header>

      <div className="gv-title">
        <span className="gv-cat">{project.category[lang]}</span>
        <h1 id="gv-title" className="gv-mask-in">
          {project.name[lang].split(" ").map((w, i) => (
            <span className="gv-w" key={i}>
              <span style={{ animationDelay: `${0.35 + i * 0.08}s` }}>{w}</span>{" "}
            </span>
          ))}
        </h1>
      </div>

      <div className="gv-device" style={{ "--r": ratio } as React.CSSProperties}>
        <div className="gv-device__body">
          <BrowserBar url={project.url ?? live?.url} />
          <div className="gv-device__screen">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={heroImg} src={heroSrc} alt={project.cover.alt[lang]} fetchPriority="high" decoding="sync" />
          </div>
        </div>

        {phone && (
          <Phone
            src={phone.src}
            alt={`${project.name[lang]} — ${c.mobile}`}
            className="gv-hero-phone"
            bar={kit.statusBar}
            eager
          />
        )}

        <div className="gv-floats" aria-hidden="true">
          {cards.length > 0
            ? cards.map((u) => (
                <figure className="gv-float gv-float--shot" key={u.src}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u.src} alt="" loading="lazy" />
                  <figcaption>{c.ui[u.kind] ?? u.kind}</figcaption>
                </figure>
              ))
            : null}
          <figure className="gv-float gv-float--palette">
            <span>
              {swatches.map((h) => (
                <i key={h} style={{ background: h }} />
              ))}
            </span>
            <figcaption>{c.palette}</figcaption>
          </figure>
        </div>
      </div>

      <div className="gv-hero-foot">
        {project.url ? (
          <Button ref={visit} variant="accent" href={project.url} external>
            {c.visit}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={lang === "fa" ? "M17 7L7 17M7 9v8h8" : "M7 17L17 7M9 7h8v8"} />
            </svg>
          </Button>
        ) : (
          <span className="rd-btn rd-btn--secondary rd-btn--md is-static">{c.noLink}</span>
        )}
        <span className="gv-scroll" aria-hidden="true">
          <i />
          {c.scroll}
        </span>
      </div>
      <span className="gv-hero-theme" style={{ background: theme.accent }} aria-hidden="true" />
    </section>
  );
}
