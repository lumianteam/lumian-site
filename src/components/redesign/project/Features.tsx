"use client";

/* "What we built in this product" — the project's own feature list as a grid
   of cards in the site's style: a pixel-stepped dark tile with a teal line
   icon (the same tiles as "why us" on the home page), a number in the
   project's colour, the feature's name and what it does. Icons are picked
   from each feature's (English) name, so every project gets fitting ones
   without extra data. Cards rise in once as they scroll into view. */
import { useEffect, useRef } from "react";
import type { ProjectKit } from "@/data/projectMedia";
import SectionHeader from "../ui/SectionHeader";
import "./features.css";

const COPY = {
  fa: { kick: "قابلیت‌ها", title: "آنچه در این محصول ساختیم" },
  en: { kick: "Features", title: "What we built into this product" },
} as const;

/* 24×24 line icons, drawn in teal on the pixel tile */
const ICONS = {
  search: <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />,
  calendar: <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h3M13 14h3M8 17h3" />,
  wallet: <path d="M4 7h15v12H4zM4 7l11-3v3M15 13h4M16 13h.01" />,
  cart: <path d="M3 4h2l2.5 11h10L20 8H6.5M9 20h.01M17 20h.01" />,
  chart: <path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6" />,
  users: <path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.5M17.5 14a5 5 0 0 1 3 5" />,
  phone: <path d="M8 3h8v18H8zM11 18h2" />,
  layout: <path d="M4 4h16v16H4zM4 9h16M9 9v11" />,
  box: <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12L4 7.5M12 12v9" />,
  file: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
  chat: <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />,
  play: <path d="M4 5h16v14H4zM10 9l5 3-5 3z" />,
  pin: <path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />,
  shield: <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4" />,
  spark: <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6zM18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />,
};
type Icon = keyof typeof ICONS;

/* first match wins; order from most to least specific */
const RULES: [RegExp, Icon][] = [
  [/search|discover|finder|matching/i, "search"],
  [/book|appointment|schedule|seating|visit|classes/i, "calendar"],
  [/wallet|payment|finance|saving|proforma|invoice/i, "wallet"],
  [/cart|order|marketplace|shop/i, "cart"],
  [/overview|report|dashboard|goals|health/i, "chart"],
  [/staff|employee|customer|coach|partner|doctor|team|profile/i, "users"],
  [/mobile|desktop|responsive|rtl/i, "phone"],
  [/inventory|warehouse|loading|product|licen/i, "box"],
  [/record|slip|registration|case|workspace/i, "file"],
  [/support|chat|q&a|question/i, "chat"],
  [/course|spotplayer|video|kitchen|live/i, "play"],
  [/venue|clinic|restaurant|court/i, "pin"],
  [/approval|admin|management|queue/i, "shield"],
  [/editing|tool|layout|panel/i, "layout"],
];
const iconFor = (title: string): Icon => RULES.find(([re]) => re.test(title))?.[1] ?? "spark";

const num = (i: number, lang: "fa" | "en") => {
  const s = String(i + 1).padStart(2, "0");
  return lang === "fa" ? s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]) : s;
};

export default function Features({ kit, lang }: { kit: ProjectKit; lang: "fa" | "en" }) {
  const c = COPY[lang];
  const list = kit.project.features;
  const grid = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!list.length) return null;

  return (
    <section className="gv-feats">
      <SectionHeader kicker={c.kick} title={c.title} />
      <ul ref={grid} className="gv-feats__grid">
        {list.map((f, i) => (
          <li key={f.title.en} className="gv-feat" style={{ "--i": i } as React.CSSProperties}>
            <div className="gv-feat__top">
              <span className="gv-feat__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">{ICONS[iconFor(f.title.en)]}</svg>
              </span>
              <span className="gv-feat__no" dir="ltr">
                {num(i, lang)}
              </span>
            </div>
            <h3>{f.title[lang]}</h3>
            <p>{f.description[lang]}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
