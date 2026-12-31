"use client";

/* "Project Gravity" — one project page, built from shared sections and the
   project's own data, colours and live captures (src/data/projectMedia.ts).
   Every project uses this same component; nothing is duplicated per page. */
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import { projectKit } from "@/data/projectMedia";
import { servicesOf } from "@/data/services";
import SiteNav from "../SiteNav";
import { clearHandoff, peekHandoff } from "../handoff";
import GravityHero from "./GravityHero";
import Features from "./Features";
import ProjectsShowcase from "../projects/ProjectsShowcase";
import ServiceLinks from "../services/ServiceLinks";
import SiteFooter from "../SiteFooter";
import "../redesign.css";
import "../works.css";
import "./gravity.css";

export default function ProjectGravity({ slug }: { slug: string }) {
  const { lang } = useLang();
  const kit = projectKit(slug)!;
  const root = useRef<HTMLDivElement>(null);
  /* open on the exact image the clicked card showed */
  const [hero] = useState(() => peekHandoff(slug) ?? { src: kit.hero.src, ratio: kit.hero.h / kit.hero.w });

  /* the hero has painted where the card landed: drop the flying copy */
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      clearHandoff();
      dispatchEvent(new Event("po-landed"));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const t = kit.theme;
  const vars = {
    "--pa": t.accent,
    "--p2": t.second,
    "--pt": t.tint,
    "--pd": t.deep,
    "--pon": t.onAccent,
  } as React.CSSProperties;

  return (
    <div ref={root} className="rd gv" style={vars} dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      <SiteNav />
      <main>
        <GravityHero kit={kit} heroSrc={hero.src} ratio={hero.ratio} lang={lang} />
        <Features kit={kit} lang={lang} />
        <ServiceLinks title={lang === "fa" ? "خدمات مرتبط" : "Related services"} slugs={servicesOf(slug).map((s) => s.slug)} />
        {/* the rest of our work, in the same drifting row as the home page */}
        <ProjectsShowcase variant="more" exclude={slug} />
      </main>
      <SiteFooter />
    </div>
  );
}
