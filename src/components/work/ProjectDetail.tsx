"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap, useGSAP } from "@/lib/gsap";
import { useLang } from "@/i18n/LanguageProvider";
import { useProjects } from "@/data/ProjectsContext";
import { type PortfolioImage, type PortfolioProject } from "@/data/portfolio";
import "./detail.css";

/* ---------------------------------------------------------------------------
   /works/[slug] — a single case study, in the same calm "wires & nodes"
   language as the home hero and the /works index:
   1. hero      — back link, a dot rail of every project, the name rising
                  word by word, a spec sheet, and the cover in a framed screen
                  that wipes open and drifts slightly on scroll
   2. story     — overview → challenge → approach as one compact row of
                  cards under a hairline; it fills amber as the row scrolls in
                  and each node lights when the fill reaches it
   3. features  — capability cards that spring in, amber top line on hover
   4. gallery   — only when the project has one: framed shots that wipe in
   5. closing   — a slim CTA and a big "next project" band with its cover
                  peeking out of the bottom

   Nothing here waits on JS to be visible: the hero intro is pure CSS
   keyframes (they always end on the visible state), and scroll reveals only
   hide things once JS has armed them — anything already on screen, or
   scrolled past, is marked visible before the first armed paint.
--------------------------------------------------------------------------- */

const TINT: Record<string, string> = {
  vakilvakil: "#6d8cff",
  salamatab: "#22c3b0",
  tennisor: "#9bd14a",
  pishfactor: "#ffa63d",
  "game-account-bot": "#b07cff",
  atrak: "#e0794f",
  "tog-academy": "#4fb3ff",
};

const COPY = {
  en: {
    back: "All projects",
    caseStudy: "Case study",
    sector: "Sector",
    did: "What we did",
    story: "The story",
    storyTitle: "From the brief to the build",
    steps: ["Overview", "The challenge", "Our approach"],
    capabilities: "Capabilities",
    featuresTitle: "What’s inside the product",
    featuresUnit: "capabilities",
    gallery: "Inside the product",
    galleryLead: "A closer look at the screens we designed and built.",
    demoNote:
      "All names, portraits, case details and figures in these images are fictional demo data.",
    ctaTitle: "Want something like this?",
    ctaBody: "Tell us what you need — we’ll come back with a clear plan.",
    cta: "Start a project",
    next: "Next project",
    view: "View case study",
  },
  fa: {
    back: "همه پروژه‌ها",
    caseStudy: "نمونه‌کار",
    sector: "حوزه",
    did: "کارهایی که انجام دادیم",
    story: "روایت پروژه",
    storyTitle: "از صورت مسئله تا محصول نهایی",
    steps: ["معرفی محصول", "چالش پروژه", "راهکار ما"],
    capabilities: "قابلیت‌ها",
    featuresTitle: "آنچه در این محصول ساختیم",
    featuresUnit: "قابلیت",
    gallery: "داخل محصول",
    galleryLead: "نگاهی نزدیک‌تر به صفحه‌هایی که طراحی و پیاده‌سازی کردیم.",
    demoNote:
      "تمام نام‌ها، تصاویر اشخاص، مشخصات پرونده‌ها و اعداد این تصاویر، داده‌های نمایشی و ساختگی هستند.",
    ctaTitle: "پروژه‌ای شبیه این در ذهن دارید؟",
    ctaBody: "بگویید چه می‌خواهید؛ با یک برنامه شفاف برمی‌گردیم.",
    cta: "شروع همکاری",
    next: "پروژه بعدی",
    view: "مشاهده پروژه",
  },
};

const toFa = (s: string) => s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const vars = (v: Record<string, string | number>) => v as CSSProperties;

export default function ProjectDetail({
  project,
}: {
  project: PortfolioProject;
}) {
  const { lang } = useLang();
  const c = COPY[lang];
  const L = (x: { en: string; fa: string }) => x[lang];
  const num = (n: number) => {
    const s = String(n).padStart(2, "0");
    return lang === "fa" ? toFa(s) : s;
  };

  const portfolioProjects = useProjects();
  const total = portfolioProjects.length;
  const index = Math.max(
    0,
    portfolioProjects.findIndex((p) => p.slug === project.slug),
  );
  const next = portfolioProjects[(index + 1) % total];
  const tint = project.tint ?? TINT[project.slug] ?? "#ffa63d";

  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(-1);

  useReveal(root, lang);

  // ---- scroll-linked: timeline fill + lit nodes, cover parallax ----
  useGSAP(
    () => {
      // the fill draws along the row (left→right, right→left in RTL); a node
      // lights once the fill has reached it
      const rail = root.current?.querySelector<HTMLElement>(".pd-story__rail");
      const nodes = gsap.utils.toArray<HTMLElement>(".pd-story__node");
      let marks: number[] = [];
      const measure = () => {
        if (!rail) return;
        const r = rail.getBoundingClientRect();
        const rtl = getComputedStyle(rail).direction === "rtl";
        marks = nodes.map((n) => {
          const b = n.getBoundingClientRect();
          const x = b.left + b.width / 2;
          return (rtl ? r.right - x : x - r.left) / Math.max(1, r.width);
        });
      };
      measure();
      gsap.fromTo(
        ".pd-story__fill",
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".pd-story__row",
            start: "top 88%",
            end: "top 38%",
            scrub: 0.5,
            onRefresh: measure,
            onUpdate: (self) =>
              setStep(
                marks.filter((m) => self.progress >= m - 0.01).length - 1,
              ),
          },
        },
      );

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".pd-hero__parallax",
          { yPercent: -2.5 },
          {
            yPercent: 2.5,
            ease: "none",
            scrollTrigger: {
              trigger: ".pd-hero__frame",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
        gsap.fromTo(
          ".pd-next__peek-in",
          { y: 40 },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: ".pd-next",
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: root, dependencies: [lang, project.slug], revertOnUpdate: true },
  );

  const steps = [project.overview, project.challenge, project.solution];
  const hasGallery = project.gallery.length > 0;
  const landscapes = project.gallery.filter((g) => g.width >= g.height).length;
  const hasPortrait = landscapes < project.gallery.length;

  return (
    <article
      ref={root}
      className="pd"
      style={vars({ "--tint": tint })}
      data-slug={project.slug}
    >
      {/* ============================ HERO ============================ */}
      <header className="pd-hero mx-auto max-w-6xl px-6">
        <div className="pd-hero__top pd-in" style={vars({ "--d": "0s" })}>
          <Link href="/works" className="pd-back">
            <span className="pd-back__circle" aria-hidden>
              <Arrow back />
            </span>
            {c.back}
          </Link>

          <nav className="pd-dots" aria-label={c.back}>
            <span className="pd-dots__count">
              <b>{num(index + 1)}</b>
              <span aria-hidden> / </span>
              {num(total)}
            </span>
            <span className="pd-dots__rail">
              {portfolioProjects.map((p, i) => (
                <Link
                  key={p.slug}
                  href={`/works/${p.slug}`}
                  className="pd-dots__dot"
                  data-state={
                    i === index ? "here" : i < index ? "past" : "ahead"
                  }
                  data-name={L(p.name)}
                  aria-label={L(p.name)}
                  aria-current={i === index ? "page" : undefined}
                />
              ))}
            </span>
          </nav>
        </div>

        <span
          className="eyebrow-pill pd-hero__eyebrow pd-in"
          style={vars({ "--d": "0.08s" })}
        >
          <span className="eyebrow-pill__dot" />
          {c.caseStudy}
        </span>

        <h1 className="pd-hero__title" key={`title-${lang}`}>
          {L(project.name)
            .split(" ")
            .map((word, i) => (
              <span key={i} className="pd-hero__word">
                <span style={vars({ "--d": `${0.12 + i * 0.09}s` })}>
                  {word}
                </span>
              </span>
            ))}
        </h1>

        <div className="pd-hero__intro">
          <p className="pd-hero__summary pd-in" style={vars({ "--d": "0.3s" })}>
            {L(project.summary)}
          </p>

          <dl className="pd-spec pd-in" style={vars({ "--d": "0.4s" })}>
            <div className="pd-spec__row">
              <dt>{c.sector}</dt>
              <dd className="pd-spec__sector">
                <i aria-hidden />
                {L(project.category)}
              </dd>
            </div>
            <div className="pd-spec__row">
              <dt>{c.did}</dt>
              <dd>
                <ul className="pd-chips">
                  {project.services.map((s) => (
                    <li key={s.en}>{L(s)}</li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </div>

        {/* the framed "screen", hung from the spec sheet by a dashed wire */}
        <div className="pd-hero__frame-wrap">
          <span className="pd-hang" aria-hidden>
            <i className="pd-hang__top" />
            <i className="pd-hang__bottom" />
          </span>
          <span className="pd-hero__glow" aria-hidden />
          <figure className="pd-hero__frame pd-screen">
            <BrowserBar slug={project.slug} />
            <div
              className="pd-hero__shot"
              style={vars({
                "--ar": `${project.cover.width} / ${project.cover.height}`,
              })}
            >
              <div className="pd-hero__parallax">
                <Image
                  src={project.cover.src}
                  alt={L(project.cover.alt)}
                  fill
                  preload
                  sizes="(max-width: 1200px) 100vw, 1150px"
                  className="object-cover object-top"
                />
              </div>
              <span className="pd-hero__scan" aria-hidden />
            </div>
          </figure>
        </div>
      </header>

      {/* ============================ STORY ============================ */}
      <section className="pd-story mx-auto max-w-6xl px-6">
        <div className="pd-sec-head">
          <div>
            <span className="eyebrow-pill" data-reveal>
              <span className="eyebrow-pill__dot" />
              {c.story}
            </span>
            <h2
              className="display-title pd-h2"
              data-reveal
              style={vars({ "--d": "0.08s" })}
            >
              {c.storyTitle}
            </h2>
          </div>
          <span className="pd-sec-head__wire" aria-hidden data-reveal="line" />
        </div>

        {/* one hairline across the top, a node per step; on phones the row
            becomes a swipe rail */}
        <div className="pd-story__row">
          <div className="pd-story__track">
            <span className="pd-story__rail" aria-hidden>
              <span className="pd-story__fill" />
            </span>
            <ol className="pd-story__list">
              {steps.map((text, i) => (
                <li
                  key={i}
                  className="pd-story__step"
                  data-on={i <= step}
                  data-reveal="card"
                  style={vars({ "--d": `${i * 0.1}s` })}
                >
                  <span className="pd-story__node" aria-hidden />
                  <div className="pd-story__head">
                    <span className="pd-story__num" aria-hidden>
                      {num(i + 1)}
                    </span>
                    <h3 className="pd-story__label">{c.steps[i]}</h3>
                  </div>
                  <p className="pd-story__text">{L(text)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* =========================== FEATURES =========================== */}
      {project.features.length > 0 && (
        <section className="pd-feat mx-auto max-w-6xl px-6">
          <div className="pd-sec-head">
            <div>
              <span className="eyebrow-pill" data-reveal>
                <span className="eyebrow-pill__dot" />
                {c.capabilities}
              </span>
              <h2
                className="display-title pd-h2"
                data-reveal
                style={vars({ "--d": "0.08s" })}
              >
                {c.featuresTitle}
              </h2>
            </div>
            <span
              className="pd-sec-head__wire"
              aria-hidden
              data-reveal="line"
            />
            <span
              className="pd-count"
              data-reveal
              style={vars({ "--d": "0.2s" })}
            >
              <i aria-hidden />
              <b>{num(project.features.length)}</b> {c.featuresUnit}
            </span>
          </div>

          <ul className="pd-feat__grid">
            {project.features.map((f, i) => (
              <li
                key={f.title.en}
                data-reveal="card"
                style={vars({ "--d": `${(i % 3) * 0.08}s` })}
              >
                <div className="pd-card">
                  <div className="pd-card__top">
                    <span className="pd-card__icon" aria-hidden>
                      <FeatureIcon i={i} />
                    </span>
                    <span className="pd-card__num">{num(i + 1)}</span>
                  </div>
                  <h3 className="pd-card__title">{L(f.title)}</h3>
                  <p className="pd-card__desc">{L(f.description)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* =========================== GALLERY =========================== */}
      {hasGallery && (
        <section className="pd-gal mx-auto max-w-6xl px-6">
          <div className="pd-sec-head">
            <div>
              <span className="eyebrow-pill" data-reveal>
                <span className="eyebrow-pill__dot" />
                {c.gallery}
              </span>
              <h2
                className="display-title pd-h2"
                data-reveal
                style={vars({ "--d": "0.08s" })}
              >
                {c.galleryLead}
              </h2>
            </div>
          </div>

          <div className="pd-gal__grid" data-phone={hasPortrait || undefined}>
            {project.gallery.map((img) => (
              <Shot
                key={img.src}
                img={img}
                alt={L(img.alt)}
                slug={project.slug}
                rows={Math.max(1, landscapes)}
              />
            ))}
          </div>
          <p className="pd-gal__note" data-reveal>
            <i aria-hidden />
            {c.demoNote}
          </p>
        </section>
      )}

      {/* =========================== CLOSING =========================== */}
      <section className="pd-end mx-auto max-w-6xl px-6">
        <div className="pd-cta" data-reveal>
          <span className="pd-cta__node" aria-hidden />
          <div>
            <h2>{c.ctaTitle}</h2>
            <p>{c.ctaBody}</p>
          </div>
          <Link href="/#contact" className="btn-primary">
            {c.cta}
            <Arrow />
          </Link>
        </div>

        <Link
          href={`/works/${next.slug}`}
          className="pd-next"
          data-reveal
          style={vars({ "--next": next.tint ?? TINT[next.slug] ?? "#ffa63d" })}
        >
          <span className="pd-next__glow" aria-hidden />
          <div className="pd-next__text">
            <div className="pd-next__top">
              <span className="pd-next__label">
                <i aria-hidden />
                {c.next}
              </span>
              <span className="pd-next__idx">
                {num(((index + 1) % total) + 1)} / {num(total)}
              </span>
            </div>
            <span className="pd-next__name">{L(next.name)}</span>
            <span className="pd-next__cat">{L(next.category)}</span>
            <span className="pd-next__go">
              <span className="pd-next__circle" aria-hidden>
                <Arrow />
              </span>
              {c.view}
            </span>
          </div>
          <div className="pd-next__peek" aria-hidden>
            <div className="pd-next__peek-in pd-screen">
              <BrowserBar slug={next.slug} small />
              <div className="pd-next__shot">
                <Image
                  src={next.cover.src}
                  alt=""
                  fill
                  sizes="(max-width: 900px) 92vw, 560px"
                  className="object-cover object-top"
                />
              </div>
            </div>
          </div>
        </Link>
      </section>
    </article>
  );
}

/* ------------------------------------------------------------------------ */

/** Scroll reveals that can never strand content: elements are only hidden
 *  after JS arms the root, and anything already on screen or above it is
 *  marked visible in the same tick, so the hidden state never paints. A
 *  plain position sweep on scroll (rather than IntersectionObserver, which
 *  misses elements skipped over by a jump or restored scroll) reveals the
 *  rest — anything at or above the fold line is always shown. */
function useReveal(root: React.RefObject<HTMLElement | null>, lang: string) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const show = (n: Element) => n.classList.add("is-in");
    let pending = Array.from(
      el.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)"),
    );
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pending.forEach(show);
      return;
    }
    const sweep = () => {
      const line = window.innerHeight * 0.92;
      pending = pending.filter((n) => {
        if (n.getBoundingClientRect().top < line) {
          show(n);
          return false;
        }
        return true;
      });
      if (!pending.length) stop();
    };
    const stop = () => {
      window.removeEventListener("scroll", sweep);
      window.removeEventListener("resize", sweep);
    };
    sweep();
    el.setAttribute("data-armed", "true");
    window.addEventListener("scroll", sweep, { passive: true });
    window.addEventListener("resize", sweep);
    return stop;
  }, [root, lang]);
}

function BrowserBar({ slug, small }: { slug: string; small?: boolean }) {
  return (
    <div className="pd-bar" data-small={small || undefined} dir="ltr">
      <i />
      <i />
      <i />
      <span className="pd-bar__url">
        <b aria-hidden />
        sudo.studio/works/{slug}
      </span>
    </div>
  );
}

function Shot({
  img,
  alt,
  slug,
  rows,
}: {
  img: PortfolioImage;
  alt: string;
  slug: string;
  rows: number;
}) {
  const portrait = img.height > img.width;
  if (portrait) {
    return (
      <figure
        className="pd-shot pd-shot--phone"
        data-reveal="wipe"
        style={vars({ "--rows": rows })}
      >
        <div
          className="pd-phone"
          style={{ aspectRatio: `${img.width} / ${img.height}` }}
        >
          <Image
            src={img.src}
            alt={alt}
            fill
            sizes="(max-width: 900px) 70vw, 300px"
            className="object-cover object-top"
          />
        </div>
      </figure>
    );
  }
  return (
    <figure className="pd-shot pd-screen" data-reveal="wipe">
      <BrowserBar slug={slug} small />
      <div
        className="pd-shot__img"
        style={{ aspectRatio: `${img.width} / ${img.height}` }}
      >
        <Image
          src={img.src}
          alt={alt}
          fill
          sizes="(max-width: 960px) 100vw, 760px"
          className="object-cover object-top"
        />
      </div>
    </figure>
  );
}

function Arrow({ back }: { back?: boolean }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className="rtl-flip"
    >
      <path
        d={back ? "M19 12H5m0 0 6-6m-6 6 6 6" : "M5 12h14m0 0-6-6m6 6-6 6"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Six quiet line icons, cycled by position (the data has no icon field). */
function FeatureIcon({ i }: { i: number }) {
  const paths = [
    // layout
    "M4 5h16v14H4zM4 10h16M10 10v9",
    // flow
    "M6 6h.01M18 18h.01M6 6c6 0 6 12 12 12M6 18h4M14 6h4",
    // people
    "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c0-3 2.7-5 6-5s6 2 6 5M16 5.5a3 3 0 0 1 0 5.5M18 14c2 .6 3 2.3 3 5",
    // layers
    "M12 4 3 9l9 5 9-5-9-5zM3 14l9 5 9-5",
    // bolt
    "M13 3 5 13h6l-1 8 8-10h-6l1-8z",
    // chart
    "M4 20V4M4 20h16M8 16l4-5 3 3 5-6",
  ];
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d={paths[i % paths.length]}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
