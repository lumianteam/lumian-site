"use client";

/* The way out: a large block in the next project's own colour. Hover leans
   the image in; click flies it into the next project's hero (same shared
   transition as the orbit). The previous project is one line above. */
import Link from "next/link";
import { useRef } from "react";
import { useRouter } from "next/navigation";
import { heroOf, themeOf, type ProjectKit } from "@/data/projectMedia";
import { portfolioProjects } from "@/data/portfolio";
import { openProject } from "../handoff";
import { GV, num } from "./copy";
import { useMagnetic } from "./bits";

export default function NextProject({ kit, lang }: { kit: ProjectKit; lang: "fa" | "en" }) {
  const c = GV[lang];
  const router = useRouter();
  const img = useRef<HTMLImageElement>(null);
  const arrow = useMagnetic<HTMLSpanElement>(0.35);
  const { next, prev } = kit;
  const t = themeOf(next.slug);
  const hero = heroOf(next.slug);
  const src = hero.src;
  const nextNo = portfolioProjects.findIndex((p) => p.slug === next.slug) + 1;

  const go = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const href = `/works/${next.slug}`;
    router.prefetch(href);
    openProject({
      slug: next.slug,
      src,
      ratio: hero.h / hero.w,
      img: img.current,
      bg: document.documentElement.dataset.theme === "dark" ? t.deep : t.tint,
      go: () => router.push(href),
    });
  };

  return (
    <section className="gv-next" style={{ "--n-accent": t.accent, "--n-tint": t.tint, "--n-deep": t.deep } as React.CSSProperties}>
      <div className="gv-wrap">
        <Link className="gv-prev" href={`/works/${prev.slug}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={lang === "fa" ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"} />
          </svg>
          <span>{c.prev}</span>
          <b>{prev.name[lang]}</b>
        </Link>

        <Link className="gv-next__card" href={`/works/${next.slug}`} onClick={go} aria-label={`${c.next}: ${next.name[lang]}`}>
          <div className="gv-next__txt">
            <span className="gv-next__kick">
              {c.next} <b dir="ltr">{num(nextNo, lang)}</b>
            </span>
            <strong>{next.name[lang]}</strong>
            <small>{next.category[lang]}</small>
            <span ref={arrow} className="gv-next__arrow" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d={lang === "fa" ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
              </svg>
            </span>
          </div>
          <div className="gv-next__img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={img} src={src} alt="" loading="lazy" style={{ aspectRatio: `${hero.w} / ${hero.h}` }} />
          </div>
        </Link>
      </div>
    </section>
  );
}
