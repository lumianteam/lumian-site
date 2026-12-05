"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { HiArrowLeft, HiArrowRight, HiArrowUpLeft, HiCheck } from "react-icons/hi2";
import { portfolioProjects, type PortfolioProject } from "@/data/portfolio";
import { dictionary } from "@/i18n/dictionary";
import GlowWave from "./GlowWave";
import NavOverHero from "./NavOverHero";
import FaFooter from "./FaFooter";
import "./fa.css";

/* ---------------------------------------------------------------------------
   Persian case-study page, in the same language as the Persian home page:
   a black hero (title in Maneli + the cover in a frame) ending on a glow
   wave, then a compact story (overview · challenge · solution), the
   features, the gallery, and a closing band with the next project.
--------------------------------------------------------------------------- */

const ease = [0.22, 1, 0.36, 1] as const;
const rise = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.8, ease },
};
const toFa = (s: string | number) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

const C = {
  back: "همه پروژه‌ها",
  caseStudy: "نمونه‌کار",
  overview: "درباره پروژه",
  challenge: "چالش",
  solution: "راهکار ما",
  did: "کارهایی که انجام دادیم",
  features: "آنچه در این محصول ساختیم",
  gallery: "داخل محصول",
  demoNote:
    "تمام نام‌ها، تصاویر اشخاص، مشخصات پرونده‌ها و اعداد این تصاویر، داده‌های نمایشی و ساختگی هستند.",
  next: "پروژه بعدی",
};

export default function FaProjectDetail({ project }: { project: PortfolioProject }) {
  const index = portfolioProjects.findIndex((p) => p.slug === project.slug);
  const next = portfolioProjects[(index + 1) % portfolioProjects.length];
  const cta = dictionary.fa.cta;
  const [sector, sub] = project.category.fa.split("·").map((s) => s.trim());

  return (
    <div className="fa-site">
      <NavOverHero />

      {/* ============================ HERO ============================ */}
      <section className="fa-band fa-pd-hero">
        <div className="fa-band__glow" />
        <div className="fa-container fa-pd-hero__grid">
          <div className="fa-pd-hero__copy">
            <motion.div {...rise} className="fa-pd-crumbs">
              <Link href="/works" className="fa-pd-back">
                <HiArrowRight size={15} />
                {C.back}
              </Link>
              <span>/</span>
              <span>{C.caseStudy}</span>
            </motion.div>
            <motion.h1 {...rise} className="fa-pd-title">
              {project.name.fa}
            </motion.h1>
            <motion.p {...rise} className="fa-pd-cat">
              <span>{sector}</span>
              {sub && <span className="fa-pd-cat__sub">{sub}</span>}
            </motion.p>
            <motion.p {...rise} className="fa-pd-summary">
              {project.summary.fa}
            </motion.p>
            <motion.div {...rise} className="fa-pd-tags">
              {project.services.map((s) => (
                <span key={s.fa}>{s.fa}</span>
              ))}
            </motion.div>
          </div>

          <motion.div
            className="fa-pd-cover"
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, ease, delay: 0.15 }}
          >
            <Image
              src={project.cover.src}
              alt={project.cover.alt.fa}
              width={project.cover.width}
              height={project.cover.height}
              sizes="(max-width: 960px) 92vw, 44vw"
              priority
            />
          </motion.div>
        </div>
      </section>
      <GlowWave edge="bottom" shape="gentle" />

      {/* ============================ STORY ============================ */}
      <section className="fa-section fa-pd-story">
        <div className="fa-container">
          <div className="fa-pd-overview">
            <motion.div {...rise}>
              <span className="fa-heading__eyebrow">{C.overview}</span>
              <p className="fa-pd-lead">{project.overview.fa}</p>
            </motion.div>
            <motion.aside {...rise} className="fa-pd-did">
              <p className="fa-pd-did__h">{C.did}</p>
              <ul>
                {project.services.map((s) => (
                  <li key={s.fa}>
                    <HiCheck size={16} />
                    {s.fa}
                  </li>
                ))}
              </ul>
            </motion.aside>
          </div>

          <div className="fa-pd-cs">
            {[
              { label: C.challenge, text: project.challenge.fa, n: "۱" },
              { label: C.solution, text: project.solution.fa, n: "۲" },
            ].map((b) => (
              <motion.article key={b.label} {...rise} className="fa-pd-cs__card">
                <span className="fa-point__num">{b.n}</span>
                <div>
                  <h2 className="fa-pd-cs__title">{b.label}</h2>
                  <p>{b.text}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ FEATURES ============================ */}
      {project.features.length > 0 && (
        <section className="fa-section fa-pd-feat" style={{ paddingTop: 0 }}>
          <div className="fa-container">
            <motion.div {...rise} className="fa-heading">
              <span className="fa-mark" />
              <h2 className="fa-heading__title">{C.features}</h2>
            </motion.div>
            <div className="fa-pd-feat__grid">
              {project.features.map((f, i) => (
                <motion.article
                  key={f.title.fa}
                  {...rise}
                  transition={{ ...rise.transition, delay: (i % 3) * 0.08 }}
                  className="fa-pd-feat__card"
                >
                  <span className="fa-pd-feat__n">{toFa(String(i + 1).padStart(2, "0"))}</span>
                  <h3>{f.title.fa}</h3>
                  <p>{f.description.fa}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============================ GALLERY ============================ */}
      {project.gallery.length > 0 && (
        <section className="fa-section" style={{ paddingTop: 0 }}>
          <div className="fa-container">
            <motion.div {...rise} className="fa-heading">
              <span className="fa-mark" />
              <h2 className="fa-heading__title">{C.gallery}</h2>
            </motion.div>
            <div className="fa-pd-gal">
              {project.gallery.map((img) => (
                <motion.figure
                  key={img.src}
                  {...rise}
                  className={`fa-pd-gal__item ${img.height > img.width ? "is-tall" : ""}`}
                >
                  <Image
                    src={img.src}
                    alt={img.alt.fa}
                    width={img.width}
                    height={img.height}
                    sizes="(max-width: 900px) 92vw, 60vw"
                  />
                </motion.figure>
              ))}
            </div>
            <p className="fa-pd-note">{C.demoNote}</p>
          </div>
        </section>
      )}

      {/* ============================ CLOSING ============================ */}
      <section className="fa-section" style={{ paddingTop: 0, paddingBottom: "clamp(2rem,4vw,3rem)" }}>
        <div className="fa-container fa-pd-end">
          <motion.div {...rise} className="fa-consult fa-pd-cta">
            <div className="fa-heading">
              <h2 className="fa-heading__title">{cta.title}</h2>
              <p className="fa-heading__lead">{cta.body}</p>
            </div>
            <Link href="/#contact" className="fa-btn fa-btn--accent">
              {cta.primary}
              <HiArrowLeft size={18} />
            </Link>
          </motion.div>

          <motion.div {...rise}>
            <Link href={`/works/${next.slug}`} className="fa-pd-next">
              <div className="fa-pd-next__img">
                <Image src={next.cover.src} alt="" fill sizes="(max-width: 900px) 92vw, 30vw" />
              </div>
              <div className="fa-pd-next__body">
                <span className="fa-heading__eyebrow">{C.next}</span>
                <span className="fa-pd-next__name">{next.name.fa}</span>
                <span className="fa-pd-next__cat">{next.category.fa}</span>
              </div>
              <span className="fa-pcard__go">
                <HiArrowUpLeft size={16} />
              </span>
            </Link>
          </motion.div>
        </div>
      </section>

      <FaFooter />
    </div>
  );
}
