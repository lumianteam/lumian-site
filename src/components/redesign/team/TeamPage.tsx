"use client";

/* The team page. The hero repeats the home page's idea — a row of people
   with speech bubbles — except this time the people are us: our peep
   characters stand at the bottom of the hero, breathing gently; hover or tap
   one and they say who they are, click to open their portfolio page.
   Below: three working principles and the shared call-to-action band. */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/i18n/LanguageProvider";
import { TEAM, type TeamMember } from "@/data/teamMembers";
import { portfolioHref } from "@/data/portfolios";
import SiteNav from "../SiteNav";
import CtaBand from "../CtaBand";
import SiteFooter from "../SiteFooter";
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
    hint: "روی هر نفر بزنید تا خودش را معرفی کند و پورتفولیویش را ببینید.",
    principlesKick: "شیوه‌ی کار ما",
    principlesTitle: "اصولی که روی آن‌ها کوتاه نمی‌آییم",
    principles: [
      ["تیمی کوچک، با تجربه‌ی واقعی", "هر پروژه را متخصصان باسابقه‌ی تیم از ابتدا تا انتها پیش می‌برند؛ هیچ بخشی از کار به نیروی کم‌تجربه سپرده نمی‌شود."],
      ["ارتباط مستقیم، بدون واسطه", "با همان متخصصی گفت‌وگو می‌کنید که محصولتان را طراحی و پیاده‌سازی می‌کند؛ تصمیم‌ها سریع‌تر گرفته می‌شوند و چیزی در میانه‌ی راه گم نمی‌شود."],
      ["همراه، از ایده تا پس از انتشار", "از نخستین جلسه و تحلیل نیاز تا راه‌اندازی، پشتیبانی و توسعه‌های بعدی، در تمام مسیر کنار پروژه‌ی شما می‌مانیم."],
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
    hint: "Tap anyone to have them introduce themselves — and see their portfolio.",
    principlesKick: "How we work",
    principlesTitle: "Principles we don't compromise on",
    principles: [
      ["A small team with real seniority", "Every project is led end to end by experienced specialists — no part of the work is handed down to juniors."],
      ["Direct access, no middlemen", "You work with the people who design and build your product, so decisions move faster and nothing gets lost in translation."],
      ["With you well beyond launch", "From the first workshop through launch, support and future iterations, we stay with your project all the way."],
    ] as [string, string][],
    say: (m: TeamMember) => `Hi! I'm ${m.name.en}.`,
  },
} as const;

/* Three cards side by side on wide screens. On phones they become a
   sideways slider that moves on by itself every few seconds — it waits
   while someone is touching it, only runs while in view, and stays still
   for reduced motion. The dots underneath show and pick the card. */
function Principles({ items, lang }: { items: [string, string][]; lang: "fa" | "en" }) {
  const list = useRef<HTMLOListElement>(null);
  const [at, setAt] = useState(0);
  const hold = useRef(0); // time until which the slider stays put

  const go = (i: number, smooth = true) => {
    const ol = list.current;
    const li = ol?.children[i] as HTMLElement | undefined;
    if (!ol || !li) return;
    const a = li.getBoundingClientRect(), b = ol.getBoundingClientRect();
    ol.scrollBy({ left: a.left + a.width / 2 - (b.left + b.width / 2), behavior: smooth ? "smooth" : "auto" });
  };

  /* which card is centred */
  const onScroll = () => {
    const ol = list.current;
    if (!ol) return;
    const mid = ol.getBoundingClientRect().left + ol.clientWidth / 2;
    let best = 0, bestD = Infinity;
    Array.from(ol.children).forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    setAt(best);
  };

  useEffect(() => {
    const ol = list.current;
    if (!ol) return;
    const slider = matchMedia("(max-width: 760px)");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.5 });
    io.observe(ol);
    const t = setInterval(() => {
      if (!slider.matches || !visible || performance.now() < hold.current) return;
      const n = ol.children.length;
      const mid = ol.getBoundingClientRect().left + ol.clientWidth / 2;
      let cur = 0, bestD = Infinity;
      Array.from(ol.children).forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        if (d < bestD) {
          bestD = d;
          cur = i;
        }
      });
      go((cur + 1) % n);
    }, 4200);
    return () => {
      clearInterval(t);
      io.disconnect();
    };
  }, []);

  const pause = () => (hold.current = performance.now() + 7000);

  return (
    <div className="tp-prin">
      <ol ref={list} onScroll={onScroll} onPointerDown={pause} onTouchStart={pause} onWheel={pause}>
        {items.map(([t, d], i) => (
          <li key={t}>
            <span className="tp-num" dir="ltr">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3>{t}</h3>
            <p>{d}</p>
          </li>
        ))}
      </ol>
      <div className="tp-dots" role="tablist" aria-label={lang === "fa" ? "اصول" : "Principles"}>
        {items.map(([t], i) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={at === i}
            aria-label={t}
            className={at === i ? "is-on" : ""}
            onClick={() => {
              pause();
              go(i);
            }}
          />
        ))}
      </div>
    </div>
  );
}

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
  const router = useRouter();

  /* open that person's portfolio page */
  const goTo = (id: string) => {
    const href = portfolioHref(id);
    if (href) router.push(href);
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
            <Button href="/contact">{c.cta}</Button>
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

      <section className="tp-principles">
        <SectionHeader kicker={c.principlesKick} title={c.principlesTitle} />
        <Principles items={c.principles} lang={lang} />
      </section>

      <CtaBand />
      <SiteFooter />
    </div>
  );
}
