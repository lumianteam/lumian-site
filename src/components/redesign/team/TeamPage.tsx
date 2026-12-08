"use client";

/* The team page. The hero repeats the home page's idea — a row of people
   with speech bubbles — except this time the people are us: our peep
   characters stand at the bottom of the hero, breathing gently; hover or tap
   one and they say who they are, click to jump to their profile. Below:
   profile cards (badge-style, echoing the lanyards), three working
   principles, and the shared call-to-action band. */
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import { TEAM, type TeamMember } from "@/data/teamMembers";
import SiteNav from "../SiteNav";
import CtaBand from "../CtaBand";
import { Kicker } from "../ui/SectionHeader";
import SectionHeader from "../ui/SectionHeader";
import Button from "../ui/Button";
import "../redesign.css";
import "./team-page.css";

const COPY = {
  fa: {
    kick: "تیم ما",
    cmd: "sudo whoami --team",
    title: "با سودو استودیو آشنا شوید.",
    lead: "تیمی کوچک و کاربلد؛ اینجا همه طراحی می‌کنند، می‌سازند و تحویل می‌دهند و از اولین تماس تا لحظه‌ی انتشار کنار پروژه می‌مانند.",
    cta: "شروع پروژه",
    cta2: "نمونه‌کارها",
    hint: "روی هر نفر بزنید تا خودش را معرفی کند.",
    profilesKick: "اعضای تیم",
    profilesTitle: "همان کسانی که پروژه‌ی شما را می‌سازند",
    principlesKick: "شیوه‌ی کار ما",
    principlesTitle: "سه اصل که همیشه رعایت می‌کنیم",
    principles: [
      ["تیمی کوچک و ارشد", "هر عضو تیم خودش طراحی می‌کند، می‌سازد و تحویل می‌دهد؛ کار به دست کم‌تجربه‌ها سپرده نمی‌شود."],
      ["بدون واسطه", "همان کسی که پروژه را می‌سازد، همان کسی است که با او حرف می‌زنید."],
      ["از اولین تماس تا انتشار", "از نخستین گفت‌وگو تا روز راه‌اندازی و بعد از آن، کنار پروژه می‌مانیم."],
    ] as [string, string][],
    say: (m: TeamMember) => `سلام! من ${m.name.fa} هستم.`,
  },
  en: {
    kick: "Our team",
    cmd: "sudo whoami --team",
    title: "Meet sudo studio.",
    lead: "A small, senior team. Everyone here designs, builds, and ships — and stays close to your project from the first call to launch.",
    cta: "Start a project",
    cta2: "See our work",
    hint: "Tap anyone to have them introduce themselves.",
    profilesKick: "The people",
    profilesTitle: "The ones who actually build your project",
    principlesKick: "How we work",
    principlesTitle: "Three things we never compromise on",
    principles: [
      ["Small and senior", "Everyone designs, builds and ships their own work — nothing gets handed down to juniors."],
      ["No middlemen", "The person building your project is the person you talk to."],
      ["First call to launch", "From the first conversation to launch day and beyond, we stay with the project."],
    ] as [string, string][],
    say: (m: TeamMember) => `Hi! I'm ${m.name.en}.`,
  },
} as const;

function Avatar({ m, className = "" }: { m: TeamMember; className?: string }) {
  return m.avatar ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={`tp-peep ${className}`} src={m.avatar} alt="" draggable={false} />
  ) : (
    <span className={`tp-initials ${className}`} aria-hidden="true">
      {m.initials}
    </span>
  );
}

export default function TeamPage() {
  const { lang } = useLang();
  const c = COPY[lang];
  const [talk, setTalk] = useState<string | null>(null);
  const cards = useRef<HTMLDivElement>(null);

  /* profile cards rise in as they come into view */
  useEffect(() => {
    const els = cards.current?.querySelectorAll(".tp-card");
    if (!els) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.2 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [lang]);

  const goTo = (id: string) => {
    const el = document.getElementById(`member-${id}`);
    if (!el) return;
    el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    el.classList.remove("is-ping");
    void el.offsetWidth;
    el.classList.add("is-ping");
  };

  return (
    <div className="rd tp" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      <section className="tp-hero">
        <div className="tp-bg" aria-hidden="true" />
        <SiteNav />
        <div className="tp-copy">
          <Kicker mono>
            <b>$</b> {c.cmd}
          </Kicker>
          <h1>{c.title}</h1>
          <p className="rd-lead">{c.lead}</p>
          <div className="tp-ctas">
            <Button href="/#contact">{c.cta}</Button>
            <Button variant="secondary" href="/works">
              {c.cta2}
            </Button>
          </div>
          <p className="tp-hint">{c.hint}</p>
        </div>

        {/* us, standing in a row like the home page crowd */}
        <ul className="tp-row" aria-label={c.kick} onPointerLeave={() => setTalk(null)}>
          {TEAM.map((m, i) => (
            <li key={m.id} className={`tp-person${talk === m.id ? " is-talking" : ""}`} style={{ "--i": i } as React.CSSProperties}>
              <button
                type="button"
                className="tp-person__btn"
                onPointerEnter={(e) => e.pointerType === "mouse" && setTalk(m.id)}
                onFocus={() => setTalk(m.id)}
                onBlur={() => setTalk(null)}
                onClick={() => (talk === m.id || matchMedia("(hover: hover)").matches ? goTo(m.id) : setTalk(m.id))}
                aria-label={`${m.name[lang]} — ${m.role[lang]}`}
              >
                <span className="tp-bubble" aria-hidden="true">
                  <b>{c.say(m)}</b>
                  <small>{m.role[lang]}</small>
                </span>
                <span className="tp-person__body">
                  <Avatar m={m} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="tp-profiles">
        <SectionHeader kicker={c.profilesKick} title={c.profilesTitle} />
        <div ref={cards} className="tp-grid">
          {TEAM.map((m, i) => (
            <article key={m.id} id={`member-${m.id}`} className="tp-card" style={{ "--accent-m": m.accent, "--i": i % 3 } as React.CSSProperties}>
              <div className="tp-card__tile">
                <span className="tp-card__badge" dir="ltr">
                  <span>SUDO STUDIO</span>
                  <span>No. {m.number}</span>
                </span>
                <Avatar m={m} className="tp-card__avatar" />
              </div>
              <div className="tp-card__body">
                <h3>{m.name[lang]}</h3>
                <ul className="tp-chips">
                  {m.role[lang].split(" · ").map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <p>{m.bio[lang]}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="tp-principles">
        <SectionHeader kicker={c.principlesKick} title={c.principlesTitle} />
        <ol>
          {c.principles.map(([t, d], i) => (
            <li key={t}>
              <span className="tp-num" dir="ltr">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <CtaBand />
    </div>
  );
}
