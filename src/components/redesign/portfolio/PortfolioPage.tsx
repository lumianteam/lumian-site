"use client";

/* A team member's personal portfolio (/team/[slug]).
   Hero: on a grid that lights up in pale teal under the pointer, their
   sudo studio ID card hangs from a lanyard (drag it, tap to flip) beside
   who they are — status, name, headline, about, contact.
   Then: expertise and experience side by side, a "these days" terminal next to their quote (signed by their peep
   character), the rest of the team, and the shared call to action.
   Renders whatever `data` it's given (data/portfolios.ts today, an API
   later) — nothing here is hard-wired to one person. */
import Link from "next/link";
import { useLang } from "@/i18n/LanguageProvider";
import { TEAM } from "@/data/teamMembers";
import { mailto } from "@/data/contact";
import { portfolioHref, type Portfolio } from "@/data/portfolios";
import { SOCIALS, socialHref, type SocialKey } from "@/data/socials";
import type { TeamMember } from "@/data/teamMembers";
import SiteNav from "../SiteNav";
import CtaBand from "../CtaBand";
import SiteFooter from "../SiteFooter";
import Button from "../ui/Button";
import SectionHeader, { Kicker } from "../ui/SectionHeader";
import IdLanyard from "./IdLanyard";
import GridPulse from "../ui/GridPulse";
import "../redesign.css";
import "./portfolio.css";


const COPY = {
  fa: {
    team: "تیم",
    available: "آماده‌ی همکاری روی پروژه‌ی جدید",
    busy: "فعلاً سرش شلوغ است",
    message: "پیام بدهید",
    subject: (n: string) => `پیام برای ${n}`,
    skillsTitle: "تخصص‌ها",
    tools: "ابزارها",
    expTitle: "سوابق کاری",
    nowKick: "این روزها",
    nowTitle: "سرم به چه چیزهایی گرم است",
    quoteBy: "شعار کاری",
    othersKick: "بقیه‌ی تیم",
    othersTitle: "با همکارانم هم آشنا شوید",
  },
  en: {
    team: "Team",
    available: "Open to new projects",
    busy: "Heads-down for now",
    message: "Send a message",
    subject: (n: string) => `A message for ${n}`,
    skillsTitle: "Expertise",
    tools: "Tools",
    expTitle: "Experience",
    nowKick: "These days",
    nowTitle: "What's on my mind",
    quoteBy: "Motto",
    othersKick: "The rest of the team",
    othersTitle: "Meet my teammates too",
  },
} as const;

const ICON: Record<SocialKey, React.ReactNode> = {
  telegram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 4L3 11l6 2.5M21 4l-3.5 16L9 13.5M21 4L9 13.5M9 13.5V19l3-3" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4l16 16M20 4L4 20" />
    </svg>
  ),
  behance: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h5a3 3 0 0 1 0 6H3zM3 12h6a3 3 0 0 1 0 6H3zM15 7h5M14 14.5h7a3.5 3.5 0 0 0-7 0 3.5 3.5 0 0 0 6.2 2.2" />
    </svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="M10 9l5 3-5 3z" />
    </svg>
  ),
  whatsapp: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21l1.7-4.6A9 9 0 1 1 8 19.6z" />
      <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8a5 5 0 0 1-2.8-2.8l.8-1-1-2z" />
    </svg>
  ),
  email: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 5h18v14H3zM3 6l9 7 9-7" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01" />
    </svg>
  ),
  dribbble: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M8.56 2.75c4.37 6 6 9.42 8 17.72M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32" />
    </svg>
  ),
  website: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  ),
};

export default function PortfolioPage({ data }: { data: Portfolio & { member: TeamMember } }) {
  const { lang } = useLang();
  const c = COPY[lang];
  const m = data.member;
  const name = m.name[lang];
  /* every app the person filled in, in a fixed order, built from their ID */
  const links = SOCIALS.flatMap(({ key, label }) => {
    const href = socialHref(key, data.links[key]);
    return href ? [{ href, label: key === "website" ? (lang === "fa" ? "وب‌سایت" : "Website") : label, icon: ICON[key] }] : [];
  });
  const others = TEAM.filter((t) => t.id !== m.id);
  const mail = mailto(c.subject(name));

  return (
    <div className="rd pf" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang} style={{ "--acc": m.accent } as React.CSSProperties}>
      {/* ---------- hero: who they are + their hanging ID card ---------- */}
      <section className="pf-hero">
        {/* a fine grid that lights up in our pale teal where the pointer passes */}
        <GridPulse />
        <SiteNav />
        <div className="pf-hero__grid">
          <div className="pf-intro">
            <nav className="pf-crumbs" aria-label="breadcrumb" data-grid-avoid>
              <Link href="/team">{c.team}</Link>
              <span aria-hidden="true">/</span>
              <span>{name}</span>
            </nav>
            <Kicker mono>
              ~/team/{data.slug} <b>$</b> whoami
            </Kicker>
            <p className={`pf-status${data.available ? "" : " is-busy"}`} data-grid-avoid>
              <i aria-hidden="true" />
              {data.available ? c.available : c.busy}
            </p>
            <h1 data-grid-avoid>{name}</h1>
            <p className="pf-role" data-grid-avoid>
              {m.role[lang]}
            </p>
            <p className="pf-headline" data-grid-avoid>
              {data.headline[lang]}
            </p>
            <p className="pf-about" data-grid-avoid>
              {data.about[lang]}
            </p>
            <div className="pf-ctas">
              <Button href={mail}>{c.message}</Button>
              {links.length > 0 && (
                <ul className="pf-links">
                  {links.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label}>
                        {l.icon}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="pf-stage">
            <IdLanyard
              lang={lang}
              name={name}
              signature={m.name.en}
              role={m.role[lang]}
              photo={data.photo}
              initials={m.initials}
              number={m.number}
              location={data.location[lang]}
              since={data.since}
              pillars={[data.pillars[0][lang], data.pillars[1][lang], data.pillars[2][lang]]}
              accent={m.accent}
              site={`sudostudio.ir/team/${data.slug}`}
              links={links}
            />
          </div>
        </div>
      </section>

      {/* ---------- expertise + experience, side by side ---------- */}
      <section className="pf-sec is-white">
        <div className="pf-split">
          <article className="pf-box">
            <header className="pf-box__head">
              <span dir="ltr">~/skills</span>
              <h2>{c.skillsTitle}</h2>
            </header>
            <dl className="pf-skillrows">
              {data.skills.map((g) => (
                <div key={g.group.en}>
                  <dt>{g.group[lang]}</dt>
                  <dd>
                    <ul className="pf-chips" dir="ltr">
                      {g.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="pf-tools">
              <span>{c.tools}</span>
              <ul dir="ltr">
                {data.tools.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </article>

          <article className="pf-box">
            <header className="pf-box__head">
              <span dir="ltr">~/experience</span>
              <h2>{c.expTitle}</h2>
            </header>
            <ol className="pf-timeline">
              {data.experience.map((x, i) => (
                <li key={i}>
                  <span className="pf-timeline__dot" aria-hidden="true" />
                  <div className="pf-timeline__top">
                    <h3>{x.title[lang]}</h3>
                    <span className="pf-timeline__when">{x.period}</span>
                  </div>
                  <p className="pf-timeline__where">{x.place[lang]}</p>
                  <p>{x.note[lang]}</p>
                </li>
              ))}
            </ol>
          </article>
        </div>
      </section>

      {/* ---------- these days + motto ---------- */}
      <section className="pf-sec">
        <SectionHeader kicker={c.nowKick} title={c.nowTitle} />
        <div className="pf-now">
          <div className="pf-term" dir="ltr">
            <div className="pf-term__bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span>~/{data.slug}</span>
            </div>
            <p className="pf-term__cmd">
              <b>$</b> {data.terminal.command}
            </p>
            <ul dir={lang === "fa" ? "rtl" : "ltr"}>
              {data.terminal.lines.map((n, i) => (
                <li key={i}>
                  {n.label && <span>{n.label[lang]}</span>}
                  {n.value[lang]}
                </li>
              ))}
            </ul>
            <p className="pf-term__cmd">
              <b>$</b> <i className="pf-caret" aria-hidden="true" />
            </p>
          </div>

          <figure className="pf-quote">
            <span className="pf-quote__mark" aria-hidden="true">
              ”
            </span>
            <blockquote>{data.quote[lang]}</blockquote>
            <figcaption>
              {m.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.avatar} alt="" />
              ) : (
                <span className="pf-quote__ini" dir="ltr">
                  {m.initials}
                </span>
              )}
              <span>
                <b>{name}</b>
                <small>{c.quoteBy}</small>
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ---------- the rest of the team ---------- */}
      <section className="pf-sec is-white">
        <SectionHeader kicker={c.othersKick} title={c.othersTitle} />
        <ul className="pf-others">
          {others.map((o) => {
            const href = portfolioHref(o.id) ?? "/team";
            return (
              <li key={o.id}>
                <Link href={href} className="pf-mate">
                  <span className="pf-mate__pic" style={{ "--m": o.accent } as React.CSSProperties}>
                    {o.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={o.avatar} alt="" />
                    ) : (
                      <span dir="ltr">{o.initials}</span>
                    )}
                  </span>
                  <b>{o.name[lang]}</b>
                  <small>{o.role[lang].split(" · ")[0]}</small>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <CtaBand />
      <SiteFooter />
    </div>
  );
}
