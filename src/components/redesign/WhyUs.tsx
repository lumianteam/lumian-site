"use client";

/* "Why us" — the first section under the hero. It slides up over the hero
   like a sheet (the hero sinks back a little), and its row of reasons drifts
   sideways with the scroll, each card at a slightly different pace.
   Phones: smaller cards on a row that drifts slowly by itself (the list is
   rendered twice so the loop has no seam) and stops under a finger.
   Icons: line icons in our teal on a deep, pixel-stepped tile. */
import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { useLang } from "@/i18n/LanguageProvider";
import SectionHeader from "./ui/SectionHeader";
import "./why-us.css";

type Reason = { icon: keyof typeof ICONS; title: string; desc: string };

const COPY: Record<"fa" | "en", { kick: string; title: string; lead: string; reasons: Reason[] }> = {
  fa: {
    kick: "چرا سودو استودیو؟",
    title: "از طراحی سایت تا پشتیبانی، همه در یک تیم",
    lead: "طراحی سایت و فروشگاه اینترنتی، برنامه‌نویسی، زیرساخت و پشتیبانی را یک‌جا انجام می‌دهیم؛ با کیفیتی قابل اتکا و ارتباطی مستقیم.",
    reasons: [
      { icon: "spark", title: "طراحی UI/UX", desc: "رابط‌هایی روشن و کاربرپسند که کاربر را سریع به هدفش می‌رسانند." },
      { icon: "code", title: "طراحی سایت و فرانت‌اند", desc: "سایتی سریع و واکنش‌گرا با کدی تمیز که روی همه‌ی دستگاه‌ها درست کار می‌کند." },
      { icon: "server", title: "بک‌اند و API", desc: "زیرساختی پایدار که با رشد کسب‌وکارتان بزرگ می‌شود." },
      { icon: "bot", title: "اتوماسیون", desc: "ربات‌ها و ابزارهایی که کارهای تکراری را خودکار می‌کنند." },
      { icon: "pen", title: "برند و گرافیک", desc: "لوگو، رنگ و سیستم بصری منسجم برای برندی ماندگار." },
      { icon: "team", title: "ارتباط مستقیم", desc: "با همان متخصصی که پروژه را می‌سازد در ارتباط هستید؛ بدون واسطه." },
    ],
  },
  en: {
    kick: "Why sudo studio",
    title: "Every stage of your digital product, one team",
    lead: "Design, development, infrastructure and support under one roof — dependable quality and a direct line to the people building it.",
    reasons: [
      { icon: "spark", title: "UI/UX Design", desc: "Simple, delightful interfaces that get people where they're going." },
      { icon: "code", title: "Front-End Dev", desc: "Clean, responsive, fast code — on every screen." },
      { icon: "server", title: "Back-End & APIs", desc: "Solid infrastructure that grows with your business." },
      { icon: "bot", title: "Automation", desc: "Bots and tools that take the repetitive work off your plate." },
      { icon: "pen", title: "Brand & Graphics", desc: "Logos, colours and visual systems that set you apart." },
      { icon: "team", title: "Direct communication", desc: "You work with the specialist building your project — no middlemen." },
    ],
  },
};

const ICONS = {
  spark: <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6zM18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />,
  code: <path d="M4 5h16v14H4zM7.5 10l2.5 2-2.5 2M12 15h4" />,
  server: <path d="M5 4h14v6H5zM5 14h14v6H5zM8 7h.01M8 17h.01M12 7h4M12 17h4" />,
  bot: <path d="M6 9h12v10H6zM12 5v4M9.5 13.5h.01M14.5 13.5h.01M10 16.5h4M4 13v2M20 13v2M12 4.5h.01" />,
  pen: <path d="M5 19c4-1 6-3 8-7l3-3-3-3-3 3c-4 2-6 4-7 8zM13 6l5 5M5 19l4.5-4.5" />,
  team: <path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.5M17.5 14a5 5 0 0 1 3 5" />,
};

/* where each reason leads (brand work has no page of its own yet) */
const HREF: Partial<Record<keyof typeof ICONS, string>> = {
  spark: "/services/ui-ux-design",
  code: "/services/web-design",
  server: "/services/web-development",
  bot: "/services/telegram-bot",
  team: "/team",
};

export default function WhyUs() {
  const { lang } = useLang();
  const c = COPY[lang];
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      /* the hero sinks back as this sheet slides over it */
      const hero = document.querySelector<HTMLElement>(".sh");
      if (hero)
        gsap.fromTo(
          hero.querySelectorAll(".hero, .crowd"),
          { scale: 1, opacity: 1, yPercent: 0 },
          { scale: 0.94, opacity: 0.35, yPercent: 6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 25%", scrub: true } },
        );
      /* header words rise */
      gsap.from(el.querySelectorAll(".wu-head > *"), {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 75%", once: true },
      });
    });
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 760px)", () => {
      /* the row drifts sideways; cards keep slightly different paces */
      const track = el.querySelector<HTMLElement>(".wu-track")!;
      const dir = lang === "fa" ? 1 : -1;
      const travel = () => Math.max(0, track.scrollWidth - el.clientWidth + 80);
      gsap.fromTo(
        track,
        { x: () => dir * -60 },
        { x: () => dir * travel(), ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "bottom top", scrub: 0.6, invalidateOnRefresh: true } },
      );
      gsap.utils.toArray<HTMLElement>(".wu-card", el).forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: 70 + (i % 3) * 40 },
          { y: -30 - (i % 2) * 30, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.8 } },
        );
      });
    });
    return () => mm.revert();
  }, [lang]);

  return (
    <section ref={ref} id="services" className="rd wu" dir={lang === "fa" ? "rtl" : "ltr"} lang={lang}>
      <SectionHeader className="wu-head" kicker={c.kick} title={c.title} lead={c.lead} />
      <div className="wu-viewport">
        <ul className="wu-track">
          {[...c.reasons, ...c.reasons].map((r, i) => (
            <li key={`${r.title}-${i}`} className={`wu-card${i >= c.reasons.length ? " is-copy" : ""}`} aria-hidden={i >= c.reasons.length || undefined}>
              <span className="wu-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">{ICONS[r.icon]}</svg>
              </span>
              <h3>{HREF[r.icon] ? <Link href={HREF[r.icon]!} tabIndex={i >= c.reasons.length ? -1 : undefined}>{r.title}</Link> : r.title}</h3>
              <p>{r.desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
