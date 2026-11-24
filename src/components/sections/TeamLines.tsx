"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useLang } from "@/i18n/LanguageProvider";
import LogoMark from "@/components/ui/LogoMark";
import "./flow.css";

/* ---------------------------------------------------------------------------
   The team, drawn as a little network: a "sudo studio" hub in the middle,
   hairline connectors branching out to the six people (solid, drawn by
   scroll) and short flowing wires to the four disciplines. Every card pops
   the moment its line reaches it; once the drawing is complete an amber
   pulse keeps travelling out along the lines.

   The lines are measured from the real DOM (hub / chip / card boxes), so they
   stay attached in both languages, both directions and at any width.
   ≥1024px: hub in the middle, people on both sides.
   <1024px: a vertical timeline along the inline-start edge.
--------------------------------------------------------------------------- */

const MEMBERS: { name: string; initials: string; image?: string }[] = [
  {
    name: "Aref Pourhashemi",
    initials: "AP",
    image: "/images/team/aref-pourhashemi.png",
  },
  {
    name: "Arefe Mousavi",
    initials: "AM",
    image: "/images/team/arefe-mousavi.png",
  },
  {
    name: "Mehran Hatami",
    initials: "MH",
    image: "/images/team/mehran-hatami.png",
  },
  {
    name: "Shirin Mohebi",
    initials: "SM",
    image: "/images/team/shirin-mohebi.png",
  },
  {
    name: "Mahdie Saffar",
    initials: "MS",
    image: "/images/team/mahdie-saffar.png",
  },
  { name: "Reyhane Firouzi", initials: "RF" },
];

// wide layout: three people per side on a gentle outward arc
const SLOTS: { side: "start" | "end"; x: number; y: number }[] = [
  { side: "start", x: 3, y: 13 },
  { side: "start", x: 0, y: 50 },
  { side: "start", x: 3, y: 87 },
  { side: "end", x: 3, y: 13 },
  { side: "end", x: 0, y: 50 },
  { side: "end", x: 3, y: 87 },
];
// wide layout: two disciplines above the hub, two below
const CHIP_SLOTS = [
  { x: 41, y: 22 },
  { x: 59, y: 22 },
  { x: 41, y: 78 },
  { x: 59, y: 78 },
];

type Conn = {
  id: string;
  d: string;
  kind: "member" | "chip" | "spine";
  member?: number;
  from: number;
  to: number;
};
type Dot = {
  key: string;
  x: number;
  y: number;
  r: number;
  at: number;
  variant: "ink" | "ring";
  member?: number;
};
type Geom = {
  w: number;
  h: number;
  wide: boolean;
  conns: Conn[];
  dots: Dot[];
  hubAt: number;
  chipAt: number[];
  cardAt: number[];
};

type Box = { l: number; r: number; t: number; b: number; cx: number; cy: number };

const r1 = (n: number) => Math.round(n * 10) / 10;

export default function TeamLines() {
  const { t, lang } = useLang();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const stageRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<(HTMLLIElement | null)[]>([]);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const lastGeom = useRef("");

  const [geom, setGeom] = useState<Geom | null>(null);
  const [hot, setHot] = useState<number | null>(null);

  /* ---- read the boxes and build the connectors ---- */
  const measure = useCallback(() => {
    const st = stageRef.current;
    const hubEl = hubRef.current;
    if (!st || !hubEl) return;
    const s = st.getBoundingClientRect();
    if (s.width === 0) return;
    const box = (el: Element | null): Box => {
      const r = (el ?? st).getBoundingClientRect();
      const l = r.left - s.left;
      const tp = r.top - s.top;
      return {
        l,
        r: l + r.width,
        t: tp,
        b: tp + r.height,
        cx: l + r.width / 2,
        cy: tp + r.height / 2,
      };
    };
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    const rtl = document.documentElement.dir === "rtl";
    const hub = box(hubEl);
    const chips = CHIP_SLOTS.map((_, i) => box(chipRefs.current[i]));
    const cards = MEMBERS.map((_, i) => box(cardRefs.current[i]));

    const conns: Conn[] = [];
    const dots: Dot[] = [];
    const chipAt: number[] = [];
    const cardAt: number[] = [];
    let hubAt = 0.02;

    if (wide) {
      // ---- disciplines: short wires from the hub's top / bottom ----
      const topY = hub.t - 11;
      const botY = hub.b + 11;
      dots.push(
        { key: "ht", x: hub.cx, y: topY, r: 4.5, at: 0.03, variant: "ring" },
        { key: "hb", x: hub.cx, y: botY, r: 4.5, at: 0.03, variant: "ring" },
      );
      chips.forEach((c, i) => {
        const up = c.cy < hub.cy;
        const y1 = up ? topY : botY;
        const y2 = up ? c.b : c.t;
        const my = (y1 + y2) / 2;
        const from = 0.05 + i * 0.03;
        const to = from + 0.18;
        conns.push({
          id: `c${i}`,
          kind: "chip",
          d: `M${r1(hub.cx)} ${r1(y1)} C${r1(hub.cx)} ${r1(my)} ${r1(c.cx)} ${r1(my)} ${r1(c.cx)} ${r1(y2)}`,
          from,
          to,
        });
        chipAt.push(to - 0.02);
      });

      // ---- people: S-curves from the hub's sides to each card ----
      const ls = hub.l - 14;
      const rs = hub.r + 14;
      dots.push(
        { key: "hl", x: ls, y: hub.cy, r: 5, at: 0.12, variant: "ring" },
        { key: "hr", x: rs, y: hub.cy, r: 5, at: 0.12, variant: "ring" },
      );
      cards.forEach((c, i) => {
        const left = c.cx < hub.cx;
        const sx = left ? ls : rs;
        const ex = left ? c.r : c.l;
        const mx = (sx + ex) / 2;
        const row = i % 3;
        // the middle row first, then the outer rows fan out
        const order = row === 1 ? 0 : row === 0 ? 1 : 2;
        const from = 0.14 + order * 0.09 + (i >= 3 ? 0.03 : 0);
        const to = from + 0.42;
        conns.push({
          id: `m${i}`,
          kind: "member",
          member: i,
          d: `M${r1(sx)} ${r1(hub.cy)} C${r1(mx)} ${r1(hub.cy)} ${r1(mx)} ${r1(c.cy)} ${r1(ex)} ${r1(c.cy)}`,
          from,
          to,
        });
        dots.push({
          key: `e${i}`,
          x: ex,
          y: c.cy,
          r: 4,
          at: to - 0.01,
          variant: "ink",
          member: i,
        });
        cardAt.push(to - 0.02);
      });
    } else {
      // ---- a vertical spine down the inline-start edge ----
      const sx = rtl ? hub.r - 22 : hub.l + 22;
      const y0 = hub.b;
      const last = cards[cards.length - 1];
      const y1 = last.cy;
      const START = 0.03;
      const SPAN = 0.85;
      const f = (y: number) => START + (SPAN * (y - y0)) / Math.max(1, y1 - y0);
      conns.push({
        id: "spine",
        kind: "spine",
        d: `M${r1(sx)} ${r1(y0)} V${r1(y1)}`,
        from: START,
        to: START + SPAN,
      });
      hubAt = 0.01;

      // the disciplines row hangs off one hollow node
      const chipRow = chips[0];
      const ca = f(chipRow.cy);
      const cEdge = rtl
        ? Math.max(...chips.map((c) => c.r))
        : Math.min(...chips.map((c) => c.l));
      conns.push({
        id: "cb",
        kind: "member",
        d: `M${r1(sx)} ${r1(chipRow.cy)} H${r1(cEdge)}`,
        from: ca,
        to: ca + 0.04,
      });
      dots.push({
        key: "cr",
        x: sx,
        y: chipRow.cy,
        r: 4.5,
        at: ca,
        variant: "ring",
      });
      chips.forEach(() => chipAt.push(ca + 0.04));

      cards.forEach((c, i) => {
        const a = f(c.cy);
        const ex = rtl ? c.r : c.l;
        conns.push({
          id: `m${i}`,
          kind: "member",
          member: i,
          d: `M${r1(sx)} ${r1(c.cy)} H${r1(ex)}`,
          from: a,
          to: a + 0.04,
        });
        dots.push({
          key: `j${i}`,
          x: sx,
          y: c.cy,
          r: 4.5,
          at: a,
          variant: i === 0 ? "ring" : "ink",
          member: i,
        });
        cardAt.push(a + 0.035);
      });
    }

    const next: Geom = {
      w: r1(s.width),
      h: r1(s.height),
      wide,
      conns,
      dots,
      hubAt,
      chipAt,
      cardAt,
    };
    const key = JSON.stringify(next);
    if (key === lastGeom.current) return;
    lastGeom.current = key;
    setGeom(next);
  }, []);

  // measure after layout settles; again when the language (and with it the
  // direction, set by the provider after this effect) or the fonts change
  useEffect(() => {
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(measure);
    });
    const ro = new ResizeObserver(() => measure());
    if (stageRef.current) ro.observe(stageRef.current);
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [measure, lang]);

  /* ---- the scroll-scrubbed drawing ---- */
  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!geom || !stage) return;
      const targets = Array.from(
        stage.querySelectorAll<HTMLElement | SVGElement>("[data-at]"),
      );
      const apply = (p: number) => {
        for (const el of targets) {
          el.classList.toggle("is-on", p >= Number(el.dataset.at));
        }
        stage.classList.toggle("is-live", p >= 0.97);
      };

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (reduced) {
        apply(1);
        return;
      }

      stage.dataset.armed = "true";
      const tl = gsap.timeline({ paused: true });
      geom.conns.forEach((c) => {
        const el = stage.querySelector(`[data-conn="${c.id}"]`);
        if (!el) return;
        tl.fromTo(
          el,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            duration: c.to - c.from,
            ease: c.kind === "spine" ? "none" : "power1.inOut",
          },
          c.from,
        );
      });
      tl.add(() => {}, 1); // the timeline always spans exactly 0 → 1
      tl.eventCallback("onUpdate", () => apply(tl.progress()));
      apply(0);

      ScrollTrigger.create({
        trigger: stage,
        start: geom.wide ? "top 82%" : "top 78%",
        end: geom.wide ? "center 42%" : "bottom 62%",
        scrub: 0.8,
        animation: tl,
      });

      return () => {
        delete stage.dataset.armed;
        stage.classList.remove("is-live");
      };
    },
    { scope: stageRef, dependencies: [geom], revertOnUpdate: true },
  );

  const pulseConns = geom
    ? geom.conns.filter((c) =>
        geom.wide ? c.kind === "member" : c.kind === "spine",
      )
    : [];

  return (
    <section id="team" className="tl section">
      <div className="mx-auto max-w-6xl px-6">
        {/* ---- copy ---- */}
        <div className="tl__head">
          <span className="eyebrow-pill">
            <span className="eyebrow-pill__dot" />
            {t.team.eyebrow}
          </span>
          <h2 className="display-title mt-6 text-3xl sm:text-4xl lg:text-[2.9rem]">
            {t.team.title}
          </h2>
          <p className="tl__lead mt-5 text-base leading-relaxed text-muted">
            {t.team.lead}
          </p>
        </div>

        {/* ---- the network ---- */}
        <div
          ref={stageRef}
          className="tl__stage"
          onMouseLeave={() => setHot(null)}
        >
          {geom && (
            <svg
              className="tl__svg"
              viewBox={`0 0 ${geom.w} ${geom.h}`}
              preserveAspectRatio="none"
              fill="none"
              aria-hidden
            >
              <defs>
                {geom.conns
                  .filter((c) => c.kind === "chip")
                  .map((c) => (
                    <mask
                      key={c.id}
                      id={`${uid}-mk-${c.id}`}
                      maskUnits="userSpaceOnUse"
                      x="-20"
                      y="-20"
                      width={geom.w + 40}
                      height={geom.h + 40}
                    >
                      <path
                        className="tl__mask"
                        data-conn={c.id}
                        d={c.d}
                        pathLength={1}
                      />
                    </mask>
                  ))}
                <filter
                  id={`${uid}-glow`}
                  x="-300%"
                  y="-300%"
                  width="700%"
                  height="700%"
                >
                  <feGaussianBlur stdDeviation="3.5" />
                </filter>
              </defs>

              {/* faint guides, so the shape reads before it is drawn */}
              {geom.conns
                .filter((c) => c.kind !== "chip")
                .map((c) => (
                  <path key={`g-${c.id}`} className="fl-guide" d={c.d} />
                ))}

              {/* the connectors */}
              {geom.conns.map((c) =>
                c.kind === "chip" ? (
                  <path
                    key={c.id}
                    className="tl__wire"
                    d={c.d}
                    mask={`url(#${uid}-mk-${c.id})`}
                  />
                ) : (
                  <path
                    key={c.id}
                    id={`${uid}-${c.id}`}
                    data-conn={c.id}
                    className={`fl-line tl__conn${
                      c.member !== undefined && c.member === hot ? " is-hot" : ""
                    }`}
                    d={c.d}
                    pathLength={1}
                  />
                ),
              )}

              {/* amber pulses, once everything is drawn */}
              <g className="tl__pulses">
                {pulseConns.map((c, i) => {
                  const dur = geom.wide ? 3 + (i % 3) * 0.45 : 5.5;
                  const begin = `${(i * 0.6).toFixed(2)}s`;
                  return (
                    <g key={`p-${c.id}`}>
                      <circle
                        r="8"
                        fill="#FFA63D"
                        opacity="0.5"
                        filter={`url(#${uid}-glow)`}
                      >
                        <animateMotion
                          dur={`${dur}s`}
                          begin={begin}
                          repeatCount="indefinite"
                        >
                          <mpath href={`#${uid}-${c.id}`} />
                        </animateMotion>
                      </circle>
                      <circle r="3.2" fill="#FFA63D">
                        <animateMotion
                          dur={`${dur}s`}
                          begin={begin}
                          repeatCount="indefinite"
                        >
                          <mpath href={`#${uid}-${c.id}`} />
                        </animateMotion>
                      </circle>
                    </g>
                  );
                })}
              </g>

              {/* nodes pop in as the line reaches them */}
              {geom.dots.map((d) => (
                <circle
                  key={d.key}
                  data-at={d.at}
                  className={`fl-dot fl-dot--${d.variant}${
                    d.variant === "ink" ? " tl__dot-end" : ""
                  }${d.member !== undefined && d.member === hot ? " is-hot" : ""}`}
                  cx={d.x}
                  cy={d.y}
                  r={d.r}
                />
              ))}
            </svg>
          )}

          {/* hub */}
          <div ref={hubRef} className="tl__hub-wrap" data-at={geom?.hubAt}>
            <div className="tl__hub">
              <span className="tl__hub-mark">
                <LogoMark size={26} invert />
              </span>
              sudo studio
              <span className="tl__hub-live" aria-hidden />
            </div>
          </div>

          {/* disciplines */}
          <ul className="tl__chips" aria-label={t.team.eyebrow}>
            {t.team.disciplines.map((d, i) => (
              <li
                key={d}
                ref={(el) => {
                  chipRefs.current[i] = el;
                }}
                className="tl__chip-wrap"
                data-at={geom?.chipAt[i]}
                style={
                  {
                    "--x": `${CHIP_SLOTS[i]?.x ?? 50}%`,
                    "--y": `${CHIP_SLOTS[i]?.y ?? 50}%`,
                  } as CSSProperties
                }
              >
                <span className="tl__chip">{d}</span>
              </li>
            ))}
          </ul>

          {/* people */}
          <ul className="tl__cards">
            {MEMBERS.map((m, i) => (
              <li
                key={m.name}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="tl__item"
                data-side={SLOTS[i].side}
                data-at={geom?.cardAt[i]}
                style={
                  {
                    "--x": `${SLOTS[i].x}%`,
                    "--y": `${SLOTS[i].y}%`,
                  } as CSSProperties
                }
                onMouseEnter={() => setHot(i)}
                onMouseLeave={() => setHot(null)}
              >
                <div className="tl__pop">
                  <div className="tl__card">
                    <span className="tl__photo">
                      {m.image ? (
                        <Image
                          src={m.image}
                          alt={m.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="tl__initials" aria-hidden>
                          {m.initials}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <b className="tl__name">{m.name}</b>
                      <span className="tl__role">{t.team.roles[i]}</span>
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="tl__foot">
          <Link href="/team" className="btn-ghost">
            {t.team.cta}
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
              className="rtl-flip"
            >
              <path
                d="M5 12h14m0 0-6-6m6 6-6 6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
