"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  HiArrowLeft,
  HiArrowUpLeft,
  HiCheckCircle,
  HiOutlineEnvelope,
  HiStar,
} from "react-icons/hi2";
import { FaLinkedinIn } from "react-icons/fa";
import {
  SiDjango,
  SiDocker,
  SiLaravel,
  SiLinux,
  SiMysql,
  SiNextdotjs,
  SiNginx,
  SiNodedotjs,
  SiNuxt,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRedis,
  SiTailwindcss,
  SiTelegram,
  SiTypescript,
  SiVuedotjs,
  SiPhp,
} from "react-icons/si";
import { useLang } from "@/i18n/LanguageProvider";
import { dictionary } from "@/i18n/dictionary";
import { portfolioProjects } from "@/data/portfolio";
import NavOverHero from "./NavOverHero";
import FaFooter from "./FaFooter";
import GlowWave from "./GlowWave";
import HeroOrbit from "./HeroOrbit";
import LogoMark from "@/components/ui/LogoMark";
import "./fa.css";

/* ---------------------------------------------------------------------------
   The Persian home page. Same content as the English site (everything comes
   from the dictionary / portfolio data), laid out in a studio-site style:
   centred hero + big rounded showcase panel, curved service cards, a dark
   portfolio band, audience tabs, a team photo wall, a tech grid and a
   consultation card.
--------------------------------------------------------------------------- */

const EMAIL = "lumian.team@gmail.com";
const LINKEDIN = "https://www.linkedin.com/company/lumian-team/";
const ease = [0.22, 1, 0.36, 1] as const;

const rise = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.9, ease },
};

/* ---------- portfolio groups (same split as /works) ---------- */
type Filter = "all" | "platforms" | "commerce" | "bots";
const GROUP: Record<string, Exclude<Filter, "all">> = {
  vakilvakil: "platforms",
  salamatab: "platforms",
  tennisor: "platforms",
  pishfactor: "commerce",
  atrak: "commerce",
  "tog-academy": "commerce",
  "game-account-bot": "bots",
};
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "platforms", label: "پلتفرم‌ها" },
  { id: "commerce", label: "فروش و عملیات" },
  { id: "bots", label: "ربات‌ها" },
];

/* ---------- team (same people as /team) ---------- */
const MEMBERS = [
  { name: "Aref Pourhashemi", initials: "AP", image: "/images/team/aref-pourhashemi.png" },
  { name: "Arefe Mousavi", initials: "AM", image: "/images/team/arefe-mousavi.png" },
  { name: "Mehran Hatami", initials: "MH", image: "/images/team/mehran-hatami.png" },
  { name: "Shirin Mohebi", initials: "SM", image: "/images/team/shirin-mohebi.png" },
  { name: "Mahdie Saffar", initials: "MS", image: "/images/team/mahdie-saffar.png" },
  { name: "Reyhane Firouzi", initials: "RF", image: null },
];

/* ---------- stack ---------- */
const TECH = [
  { name: "React", color: "#61DAFB", Icon: SiReact },
  { name: "Next.js", color: "var(--foreground)", Icon: SiNextdotjs },
  { name: "Vue", color: "#4FC08D", Icon: SiVuedotjs },
  { name: "Nuxt", color: "#00DC82", Icon: SiNuxt },
  { name: "TypeScript", color: "#3178C6", Icon: SiTypescript },
  { name: "Tailwind", color: "#06B6D4", Icon: SiTailwindcss },
  { name: "Python", color: "#4B8BBE", Icon: SiPython },
  { name: "Django", color: "#44B78B", Icon: SiDjango },
  { name: "PHP", color: "#777BB4", Icon: SiPhp },
  { name: "Laravel", color: "#FF2D20", Icon: SiLaravel },
  { name: "Node.js", color: "#5FA04E", Icon: SiNodedotjs },
  { name: "PostgreSQL", color: "#4169E1", Icon: SiPostgresql },
  { name: "MySQL", color: "#4479A1", Icon: SiMysql },
  { name: "Redis", color: "#FF4438", Icon: SiRedis },
  { name: "Docker", color: "#2496ED", Icon: SiDocker },
  { name: "Nginx", color: "#009639", Icon: SiNginx },
  { name: "Linux", color: "#FCC624", Icon: SiLinux },
  { name: "Telegram API", color: "#26A5E4", Icon: SiTelegram },
];

// the big condensed words on each service card (from the English titles)
const SERVICE_WORDS: [string, string][] = [
  ["WEB", "DESIGN"],
  ["IT", "SUPPORT"],
  ["CUSTOM", "AUTOMATION"],
];
// a real project that fades in behind each card on hover
const SERVICE_SHOTS = ["vakilvakil", "pishfactor", "game-account-bot"];

export default function FaLanding() {
  return (
    <div className="fa-site">
      <NavOverHero />
      <main>
        <Hero />
        <Services />
        <Portfolio />
        <Audience />
        <Team />
        <Tech />
        <Consult />
      </main>
      <FaFooter />
    </div>
  );
}

/* =========================================================================
   Hero
========================================================================= */
function Hero() {
  const { t } = useLang();
  const h = t.hero;

  return (
    <>
    <section className="fa-hero fa-band">
      <div className="fa-band__glow" />
      <div className="fa-hero__glow" />
      <div className="fa-container fa-hero__grid">
      <div className="fa-hero__copy">
        <motion.h1
          {...rise}
          transition={{ ...rise.transition, delay: 0.08 }}
          className="fa-hero__title"
        >
          <span>{h.title1}</span>
          <span className="fa-accent">{h.title2}</span>
        </motion.h1>
        <motion.p
          {...rise}
          transition={{ ...rise.transition, delay: 0.16 }}
          className="fa-hero__sub"
        >
          {h.subtitle}
        </motion.p>
        <motion.div
          {...rise}
          transition={{ ...rise.transition, delay: 0.24 }}
          className="fa-hero__actions"
        >
          <Link href="#contact" className="fa-btn fa-btn--accent">
            {h.ctaPrimary}
            <HiArrowLeft size={18} />
          </Link>
          <Link href="/works" className="fa-btn fa-btn--ghost">
            {h.ctaSecondary}
          </Link>
        </motion.div>
        <motion.div
          {...rise}
          transition={{ ...rise.transition, delay: 0.3 }}
          className="fa-hero__proof"
        >
          <b>{h.proofTeam}</b>
          <i />
          <span>{h.proofRest}</span>
        </motion.div>
      </div>
      <HeroOrbit pills={h.pills} />
      </div>

    </section>
    <GlowWave edge="bottom" shape="gentle" />
    </>
  );
}

/* =========================================================================
   Stats
========================================================================= */
function BandStats() {
  const { t } = useLang();
  return (
    <div aria-label="stats">
      <motion.div {...rise} className="fa-bstats">
        {t.stats.items.map((s) => {
          // pull the "+" / "٪" off so it can take the accent colour
          const m = s.value.match(/^([+٪%]?)(.*?)([+٪%]?)$/);
          const pre = m?.[1] ?? "";
          const core = m?.[2] ?? s.value;
          const post = m?.[3] ?? "";
          return (
            <div key={s.label} className="fa-bstat">
              <div className="fa-bstat__value">
                {pre && <em>{pre}</em>}
                {core}
                {post && <em>{post}</em>}
              </div>
              <div className="fa-bstat__label">{s.label}</div>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

/* =========================================================================
   Services
========================================================================= */
function Services() {
  const { t } = useLang();
  const f = t.features;
  const en = dictionary.en.features.items;
  const rail = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);

  // phones: the cards are a swipe row — follow the visible card for the dots,
  // and glide to the next one every few seconds until the visitor touches it
  useEffect(() => {
    const el = rail.current;
    if (!el || !window.matchMedia("(max-width: 899px)").matches) return;
    const cards = () => Array.from(el.children) as HTMLElement[];
    const current = () => {
      const mid = el.getBoundingClientRect().left + el.clientWidth / 2;
      let best = 0;
      let dist = Infinity;
      cards().forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      return best;
    };
    const onScroll = () => setSlide(current());
    el.addEventListener("scroll", onScroll, { passive: true });

    let stopped = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stop = () => (stopped = true);
    el.addEventListener("pointerdown", stop, { once: true });
    el.addEventListener("touchstart", stop, { once: true, passive: true });
    const id = window.setInterval(() => {
      if (stopped) return;
      const list = cards();
      const next = list[(current() + 1) % list.length];
      // scroll only the row (scrollIntoView would also move the page)
      el.scrollTo({
        left: el.scrollLeft + next.getBoundingClientRect().left - el.getBoundingClientRect().left - (el.clientWidth - next.offsetWidth) / 2,
        behavior: "smooth",
      });
    }, 4000);
    return () => {
      window.clearInterval(id);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", stop);
      el.removeEventListener("touchstart", stop);
    };
  }, []);
  return (
    <section id="services" className="fa-section">
      <div className="fa-container">
        <motion.div {...rise} className="fa-heading">
          <span className="fa-mark" />
          <span className="fa-heading__eyebrow">{f.eyebrow}</span>
          <h2 className="fa-heading__title">{f.title}</h2>
          <p className="fa-heading__lead">{f.lead}</p>
        </motion.div>

        {/* the pinched-square shape every service card is cut to */}
        <svg width="0" height="0" className="absolute" aria-hidden>
          <defs>
            <clipPath id="faSvcShape" clipPathUnits="objectBoundingBox">
              <path d="M.13 0H.87C.94 0 1 .06 1 .13V.2C1 .25.955.255.955.31V.69C.955.745 1 .75 1 .8V.87C1 .94.94 1 .87 1H.13C.06 1 0 .94 0 .87V.8C0 .75.045.745.045.69V.31C.045.255 0 .25 0 .2V.13C0 .06.06 0 .13 0Z" />
            </clipPath>
          </defs>
        </svg>

        {/* the row fades in as a whole: per-card in-view triggers never fire
            for cards that arrive by horizontal scrolling on phones */}
        <motion.div {...rise} className="fa-services" ref={rail}>
          {f.items.map((item, i) => {
            const big = SERVICE_WORDS[i] ?? ["", ""];
            const shot = portfolioProjects.find((p) => p.slug === SERVICE_SHOTS[i]);
            return (
              <article key={item.title} className={`fa-svc fa-svc--v${i}`}>
                <Link href="#contact" className="fa-svc__card" aria-label={item.title}>
                  <div className="fa-svc__shape">
                    {/* abstract brand shapes */}
                    <svg className="fa-svc__decor" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                      {i === 0 && (
                        <>
                          <rect x="56" y="44" width="60" height="70" rx="9" className="fa-svc__block" />
                          <rect x="50" y="38" width="60" height="70" rx="10" className="fa-svc__line" />
                        </>
                      )}
                      {i === 1 && (
                        <>
                          <path d="M20 110 L68 22 L100 22 L100 110 Z" className="fa-svc__block" />
                          <path d="M30 104 Q58 30 64 28 Q72 26 96 74" className="fa-svc__line" />
                        </>
                      )}
                      {i === 2 && (
                        <>
                          <circle cx="86" cy="86" r="44" className="fa-svc__block" />
                          <circle cx="78" cy="78" r="30" className="fa-svc__line" />
                        </>
                      )}
                    </svg>

                    {shot && (
                      <Image
                        src={shot.cover.src}
                        alt=""
                        fill
                        sizes="(max-width: 900px) 90vw, 30vw"
                        className="fa-svc__photo"
                      />
                    )}

                    <div className="fa-svc__type">
                      <span className="fa-svc__script">{item.title}</span>
                      <span className="fa-svc__big">
                        {big[0]}
                        <br />
                        {big[1]}
                      </span>
                    </div>
                  </div>

                  {/* side tabs that slide out of the pinched edges on hover */}
                  <span className="fa-svc__tab fa-svc__tab--label">
                    <span className="fa-en">{t.brand}</span>
                  </span>
                  <span className="fa-svc__tab fa-svc__tab--go">
                    <HiArrowUpLeft size={20} />
                  </span>
                </Link>
                <div className="fa-svc__body">
                  <h3 className="fa-svc__title">{item.title}</h3>
                  <p className="fa-svc__en fa-en">{en[i]?.title}</p>
                  <p className="fa-svc__desc">{item.desc}</p>
                </div>
              </article>
            );
          })}
        </motion.div>

        <div className="fa-dots" aria-hidden>
          {f.items.map((_, i) => (
            <span key={i} className={i === slide ? "is-on" : undefined} />
          ))}
        </div>

        <motion.div {...rise} className="mt-14 flex justify-center">
          <Link href="#contact" className="fa-btn fa-btn--ink">
            {f.more}
            <HiArrowLeft size={18} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

/* =========================================================================
   Portfolio (dark band)
========================================================================= */
function Portfolio() {
  const { t } = useLang();
  const w = t.work;
  const [filter, setFilter] = useState<Filter>("all");
  const list = useMemo(
    () =>
      filter === "all"
        ? portfolioProjects
        : portfolioProjects.filter((p) => GROUP[p.slug] === filter),
    [filter],
  );

  return (
    <section id="work" className="relative">
      <GlowWave edge="top" shape="slope" />
      <div className="fa-band fa-section" style={{ paddingBlock: "clamp(3rem,6vw,5rem)" }}>
        <div className="fa-band__glow" />
        <div className="fa-container">
          <motion.div {...rise} className="fa-port__head">
            <div className="fa-heading">
              <span className="fa-mark" />
              <span className="fa-heading__eyebrow">{w.eyebrow}</span>
              <h2 className="fa-heading__title">{w.title}</h2>
              <p className="fa-heading__lead">{w.lead}</p>
            </div>
          </motion.div>

          <motion.div {...rise} className="fa-tabs" role="tablist">
            {FILTERS.map((fl) => (
              <button
                key={fl.id}
                type="button"
                role="tab"
                aria-selected={filter === fl.id}
                onClick={() => setFilter(fl.id)}
                className={`fa-tab ${filter === fl.id ? "is-active" : ""}`}
              >
                {fl.label}
              </button>
            ))}
          </motion.div>

          <div className="fa-rail">
            <AnimatePresence mode="popLayout" initial={false}>
              {list.map((p, i) => (
                <motion.div
                  key={p.slug}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.6, ease, delay: i * 0.05 }}
                  className="fa-pcard-wrap"
                >
                  <Link href={`/works/${p.slug}`} className="fa-pcard">
                    <div className="fa-pcard__img">
                      <Image
                        src={p.cover.src}
                        alt={p.cover.alt.fa}
                        fill
                        sizes="(max-width: 768px) 84vw, 25rem"
                      />
                      {i === 0 && (
                        <span className="fa-pcard__badge">
                          <HiStar size={12} />
                          {p.category.fa.split("·")[0].trim()}
                        </span>
                      )}
                    </div>
                    <div className="fa-pcard__body">
                      <div className="fa-pcard__row">
                        <h3 className="fa-pcard__name">{p.name.fa}</h3>
                        <span className="fa-pcard__go">
                          <HiArrowUpLeft size={16} />
                        </span>
                      </div>
                      <p className="fa-pcard__cat">{p.category.fa}</p>
                      <div className="fa-pcard__tags">
                        {p.services.slice(0, 3).map((s) => (
                          <span key={s.fa}>{s.fa}</span>
                        ))}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="fa-port__foot">
            <span className="fa-port__hint">{w.swipe} ←</span>
            <Link href="/works" className="fa-btn fa-btn--accent">
              {w.cta}
              <HiArrowLeft size={18} />
            </Link>
          </div>

          <BandStats />
        </div>
      </div>
      <GlowWave edge="bottom" shape="valley">
        <span className="fa-gwave__badge">
          <LogoMark size={30} />
        </span>
      </GlowWave>
    </section>
  );
}

/* =========================================================================
   Audience tabs
========================================================================= */
function Audience() {
  const { t } = useLang();
  const home = t.home;
  const items = t.tabs.items;
  const [active, setActive] = useState(0);
  const item = items[active];
  const statuses = [
    { cls: "done", label: t.tabs.status.done },
    { cls: "done", label: t.tabs.status.done },
    { cls: "active", label: t.tabs.status.active },
    { cls: "todo", label: t.tabs.status.todo },
  ];

  return (
    <section className="fa-section">
      <div className="fa-container">
        <motion.div {...rise} className="fa-heading">
          <span className="fa-mark" />
          <h2 className="fa-heading__title">
            {home.title1} <span style={{ color: "var(--accent)" }}>{home.title2}</span>
          </h2>
          <p className="fa-heading__lead">
            {home.descPre}
            <b className="text-foreground">{home.descAccent}</b>
            {home.descPost}
          </p>
        </motion.div>

        <motion.div {...rise} className="fa-tabs mt-10 justify-center" role="tablist">
          {items.map((it, i) => (
            <button
              key={it.label}
              type="button"
              role="tab"
              aria-selected={active === i}
              onClick={() => setActive(i)}
              className={`fa-tab ${active === i ? "is-active" : ""}`}
            >
              {it.label}
            </button>
          ))}
        </motion.div>

        <div className="fa-aud">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease }}
              className="fa-points"
            >
              {item.points.map((pt, i) => (
                <div key={pt.title} className="fa-point">
                  <span className="fa-point__num">{["۱", "۲", "۳"][i]}</span>
                  <div>
                    <h3 className="fa-point__title">{pt.title}</h3>
                    <p className="fa-point__desc">{pt.desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.5, ease }}
              className="fa-mock"
              aria-hidden
            >
              <div className="fa-mock__win">
                <div className="fa-mock__bar">
                  <i />
                  <i />
                  <i />
                  <span>{item.mock.window}</span>
                </div>
                <div className="fa-mock__rows">
                  {item.mock.rows.map((r, i) => (
                    <div key={r} className="fa-mock__row">
                      <span>{r}</span>
                      <span className={`fa-mock__status fa-mock__status--${statuses[i].cls}`}>
                        {statuses[i].label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="fa-mock__card">
                <h4>{item.mock.card}</h4>
                <ul>
                  {item.mock.steps.map((s) => (
                    <li key={s}>
                      <HiCheckCircle size={16} />
                      {s}
                    </li>
                  ))}
                </ul>
                <button type="button" tabIndex={-1}>
                  {item.mock.button}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   Team
========================================================================= */
function Team() {
  const { t } = useLang();
  const tm = t.team;
  const people = MEMBERS.map((m, i) => ({ ...m, role: tm.roles[i] }));
  // equal-size photo slots in a staggered 3×2 layout (% of the wall)
  const SLOTS: [number, number][] = [
    [68, 18], [37, 6], [6, 22],
    [68, 56], [37, 44], [6, 60],
  ];
  const TILE_W = 26;
  const TILE_H = 34;
  // small decorative tiles filling the gaps
  const ghosts: [number, number, number, number][] = [
    [12, 4, 12, 14],
    [74, 4, 11, 11],
    [42, 82, 15, 14],
  ];
  // everyone takes turns in every slot: rotate the order every few seconds
  const [order, setOrder] = useState(() => people.map((_, i) => i));
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(
      () => setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)]),
      3600,
    );
    return () => window.clearInterval(id);
  }, []);

  return (
    <section id="team" className="relative">
      <GlowWave edge="top" shape="slope" flip />
      <div className="fa-band" style={{ paddingBlock: "clamp(2rem,5vw,4rem)" }}>
        <div className="fa-band__glow" />
        <div className="fa-container fa-team">
          <motion.div {...rise} className="fa-team__copy">
            <div className="fa-heading">
              <span className="fa-mark" />
              <span className="fa-heading__eyebrow">{tm.eyebrow}</span>
              <h2 className="fa-heading__title">
                {tm.title.replace("سودو استودیو", "")}
                <span className="fa-script">سودو استودیو</span>
              </h2>
              <p className="fa-heading__lead">{tm.lead}</p>
            </div>
            <div className="fa-chips">
              {tm.disciplines.map((d) => (
                <span key={d} className="fa-chip fa-chip--band">
                  {d}
                </span>
              ))}
            </div>
            <Link href="/team" className="fa-btn fa-btn--accent mt-8">
              {tm.cta}
              <HiArrowLeft size={18} />
            </Link>
          </motion.div>

          <div className="fa-mosaic" dir="ltr">
            {ghosts.map(([x, y, w, h], i) => (
              <motion.div
                key={`g${i}`}
                className="fa-tile fa-tile--ghost"
                style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease, delay: 0.1 * i }}
              >
                <div className="fa-tile__float">
                  <span className="fa-tile__mark">
                    <LogoMark size={20} />
                  </span>
                </div>
              </motion.div>
            ))}
            {people.map((person, p) => {
              const [x, y] = SLOTS[order.indexOf(p)];
              return (
                <motion.div
                  key={person.name}
                  className="fa-tile"
                  style={{ width: `${TILE_W}%`, height: `${TILE_H}%` }}
                  initial={false}
                  animate={{ left: `${x}%`, top: `${y}%` }}
                  transition={{ duration: 1.2, ease }}
                >
                  <motion.div
                    className="fa-tile__float"
                    animate={{ y: [0, p % 2 ? 8 : -8, 0] }}
                    transition={{ duration: 5 + (p % 3), repeat: Infinity, ease: "easeInOut", delay: p * 0.4 }}
                  >
                    {person.image ? (
                      <Image src={person.image} alt={person.name} fill sizes="(max-width: 960px) 30vw, 200px" />
                    ) : (
                      <span className="fa-person__initials fa-en">{person.initials}</span>
                    )}
                    <div className="fa-tile__meta" dir="rtl">
                      <div className="fa-person__name fa-en" style={{ textAlign: "right" }}>
                        {person.name}
                      </div>
                      <div className="fa-person__role">{person.role}</div>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
      <GlowWave edge="bottom" shape="gentle" />
    </section>
  );
}

/* =========================================================================
   Tech grid
========================================================================= */
function Tech() {
  const { t } = useLang();
  const e = t.everything;
  return (
    <section className="fa-section">
      <div className="fa-container">
        <motion.div {...rise} className="fa-heading">
          <span className="fa-mark" />
          <span className="fa-heading__eyebrow">{t.home.tabs[1]}</span>
          <h2 className="fa-heading__title">{e.title}</h2>
          <p className="fa-heading__lead">
            {e.pre}
            <b className="text-foreground">{e.accent}</b>
            {e.post}
          </p>
        </motion.div>
        <motion.div {...rise} className="fa-tech" dir="ltr">
          {TECH.map(({ name, color, Icon }) => (
            <div
              key={name}
              className="fa-tech__cell"
              style={{ "--tc": color } as React.CSSProperties}
            >
              <Icon aria-hidden />
              <span className="fa-en">{name}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* =========================================================================
   Consultation
========================================================================= */
function Consult() {
  const { t } = useLang();
  const c = t.cta;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");

  // no backend yet — hand the request to the visitor's mail app
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const subject = `${c.primary} — ${name}`;
    const body = [`نام: ${name}`, `شماره تماس: ${phone}`, "", msg].join("\n");
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section id="contact" className="fa-section" style={{ paddingTop: 0, paddingBottom: "clamp(2rem, 4vw, 3rem)" }}>
      <div className="fa-container">
        <motion.div {...rise} className="fa-consult">
          <div>
            <div className="fa-heading">
              <span className="fa-mark" />
              <span className="fa-heading__eyebrow">{c.eyebrow}</span>
              <h2 className="fa-heading__title">{c.title}</h2>
              <p className="fa-heading__lead">{c.body}</p>
            </div>
            <div className="fa-consult__links">
              <a href={`mailto:${EMAIL}`} className="fa-consult__link">
                <HiOutlineEnvelope size={18} />
                <span className="fa-en">{EMAIL}</span>
              </a>
              <a href={LINKEDIN} target="_blank" rel="noreferrer" className="fa-consult__link">
                <FaLinkedinIn size={15} />
                {c.linkedin}
              </a>
            </div>
            <p className="mt-6 text-sm" style={{ color: "var(--fa-band-muted)" }}>
              {c.trusted} · {t.hero.proofRest}
            </p>
          </div>

          <form className="fa-form" onSubmit={submit}>
            <p className="fa-form__title">{c.primary}</p>
            <p className="fa-form__sub">{t.features.lead.split("؛")[0]}.</p>
            <div className="fa-form__fields">
              <label className="fa-field">
                <span>نام و نام خانوادگی</span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </label>
              <label className="fa-field">
                <span>شماره تماس</span>
                <input
                  required
                  type="tel"
                  dir="ltr"
                  style={{ textAlign: "right" }}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                  inputMode="tel"
                />
              </label>
              <label className="fa-field">
                <span>درباره پروژه</span>
                <textarea value={msg} onChange={(e) => setMsg(e.target.value)} />
              </label>
            </div>
            <button type="submit" className="fa-btn fa-btn--accent">
              {c.primary}
              <HiArrowLeft size={18} />
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
