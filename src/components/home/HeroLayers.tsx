"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  SiDjango,
  SiLaravel,
  SiNextdotjs,
  SiNuxt,
  SiPython,
  SiReact,
  SiVuedotjs,
} from "react-icons/si";
import type { Dict } from "@/i18n/dictionary";
import LogoMark from "@/components/ui/LogoMark";
import StudioScene from "./StudioScene";
import ProductArt from "./ProductArt";

/* ---------------------------------------------------------------------------
   The three hero scenes. Every piece sits in the shared 1240×620 design space
   (see HomeHero): HTML pieces get --x/--y as % of the stage, the SVG overlay
   uses the same viewBox. Lines always DRAW in (pathLength), dashed wires are
   revealed through a drawing mask, cards spring in — on load and on every
   scene change.
--------------------------------------------------------------------------- */
export const W = 1240;
export const H = 520; // the scene box (it sits below the headline row)
export const ROW = 382;
export const SNAKE_END = 466;

const ease = [0.22, 1, 0.36, 1] as const;

export const at = (x: number, y: number): CSSProperties =>
  ({ "--x": `${(x / W) * 100}%`, "--y": `${(y / H) * 100}%` }) as CSSProperties;

type Home = Dict["home"];

const TEAM = [
  { name: "Aref Pourhashemi", image: "/images/team/aref-pourhashemi.png" },
  { name: "Arefe Mousavi", image: "/images/team/arefe-mousavi.png" },
  { name: "Mehran Hatami", image: "/images/team/mehran-hatami.png" },
  { name: "Shirin Mohebi", image: "/images/team/shirin-mohebi.png" },
  { name: "Mahdie Saffar", image: "/images/team/mahdie-saffar.png" },
  { name: "Reyhane Firouzi", initials: "RF" },
];
// who sits behind each role card (indexes into TEAM)
const ROLE_PEOPLE = [
  [5, 2],
  [1, 3],
  [0, 4],
];

/* ---------------- primitives ---------------- */

function Draw({
  d,
  delay = 0,
  dur = 1.2,
  className,
}: {
  d: string;
  delay?: number;
  dur?: number;
  className?: string;
}) {
  return (
    <motion.path
      d={d}
      className={className}
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ delay, duration: dur, ease: [0.65, 0, 0.35, 1] }}
    />
  );
}

/** a dashed / dotted line revealed by a solid mask stroke that draws in */
function DrawDashed({
  d,
  delay = 0,
  dur = 0.9,
  className = "hx__wire",
}: {
  d: string;
  delay?: number;
  dur?: number;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
        <motion.path
          d={d}
          stroke="#fff"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay, duration: dur, ease }}
        />
      </mask>
      <path d={d} className={className} mask={`url(#${id})`} />
    </>
  );
}

function Dot({
  cx,
  cy,
  r = 7,
  delay = 0,
  className,
}: {
  cx: number;
  cy: number;
  r?: number;
  delay?: number;
  className: string;
}) {
  return (
    <motion.circle
      cx={cx}
      cy={cy}
      r={r}
      className={className}
      style={{ transformBox: "fill-box", transformOrigin: "center" }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 320, damping: 14 }}
    />
  );
}

function Pop({
  x,
  y,
  delay = 0,
  className = "",
  center = false,
  children,
}: {
  x: number;
  y: number;
  delay?: number;
  className?: string;
  center?: boolean;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={`hx__piece ${center ? "hx__c " : ""}${className}`}
      style={at(x, y)}
      initial={{ opacity: 0, y: 16, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 220, damping: 20 }}
    >
      {children}
    </motion.div>
  );
}

function Face({ i, size = "sm" }: { i: number; size?: "sm" | "md" }) {
  const m = TEAM[i];
  return (
    <span className={`hx__face hx__face--${size}`} title={m.name}>
      {m.image ? (
        <Image
          src={m.image}
          alt=""
          fill
          sizes="48px"
          className="object-cover"
        />
      ) : (
        m.initials
      )}
    </span>
  );
}

function Check() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="m5 12.5 4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** a faint placeholder blob — texture, like the grey skeletons on mosey */
function Ghost({
  x,
  y,
  kind,
  delay,
}: {
  x: number;
  y: number;
  kind: "doc" | "lines" | "pill";
  delay: number;
}) {
  return (
    <motion.div
      className={`hx__piece hx__ghost hx__ghost--${kind}`}
      style={at(x, y)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay, duration: 0.8 }}
      aria-hidden
    >
      <i />
      <i />
      <i />
    </motion.div>
  );
}

function Layer({ children, name }: { children: ReactNode; name: string }) {
  return (
    <motion.div
      className={`hx__layer hx__layer--${name}`}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.985, transition: { duration: 0.35 } }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------- 1 · your team ---------------- */

export function TeamLayer({ h, snake }: { h: Home; snake: string | null }) {
  const roles = [
    { x: 436, y: 146, wire: "M560 194 L604 254" },
    { x: 300, y: 254, wire: "M482 292 L520 316" },
    { x: 812, y: 328, wire: "M812 360 L752 368" },
  ];
  return (
    <Layer name="team">
      <svg
        className="hx__lines"
        viewBox={`0 0 ${W} ${H}`}
        fill="none"
        aria-hidden
      >
        {snake && <Draw d={snake} className="hx__snake" delay={0.25} dur={2} />}
        <Dot cx={SNAKE_END} cy={ROW} className="hx__node--ink" delay={2.15} />
        <Draw
          d={`M1240 ${ROW - 82} H1170 C1092 ${ROW - 82} 1066 ${ROW} 1000 ${ROW} H781`}
          className="hx__amber"
          delay={0.7}
          dur={1.6}
        />
        <Dot cx={774} cy={ROW} className="hx__node--ring" delay={2.2} />
        {roles.map((r, i) => (
          <DrawDashed key={i} d={r.wire} delay={1.3 + i * 0.15} />
        ))}
        <DrawDashed d="M772 268 L724 300" delay={1.2} />
      </svg>

      <Pop x={480} y={196} delay={0.15} className="hx__scene">
        <StudioScene stage={0} />
      </Pop>

      {/* the whole team, together */}
      <Pop x={744} y={210} delay={0.9} className="hx__card hx__card--dark">
        <div className="hx__card-in">
          <span className="hx__faces">
            {TEAM.map((_, i) => (
              <Face key={i} i={i} size="md" />
            ))}
          </span>
          <span>
            <b>{h.team.title}</b>
            <small>{h.team.sub}</small>
          </span>
        </div>
      </Pop>

      {roles.map((r, i) => (
        <Pop key={i} x={r.x} y={r.y} delay={1 + i * 0.12} className="hx__card">
          <div className="hx__card-in">
            <span className="hx__faces hx__faces--pair">
              {ROLE_PEOPLE[i].map((p) => (
                <Face key={p} i={p} />
              ))}
            </span>
            <span>{h.team.roles[i]}</span>
          </div>
        </Pop>
      ))}
    </Layer>
  );
}

/* ---------------- 2 · our stack ---------------- */

// orbit centred on the illustration; cards sit in two tidy columns either side
const CX = 620;
const CY = 270;

export function StackLayer({ h }: { h: Home }) {
  const s = h.stack;
  const ring = (r: number) =>
    `M${CX} ${CY - r} A${r} ${r} 0 1 1 ${CX - 0.01} ${CY - r}`;
  return (
    <Layer name="stack">
      <svg
        className="hx__lines"
        viewBox={`0 0 ${W} ${H}`}
        fill="none"
        aria-hidden
      >
        <Draw d={ring(212)} className="hx__orbit" delay={0.1} dur={1.8} />
        <DrawDashed
          d={ring(186)}
          className="hx__orbit-dots"
          delay={0.4}
          dur={1.8}
        />
        {/* a dashed path leaving the backend card and coming back to the list */}
        <DrawDashed
          d="M1098 148 H1150 C1180 148 1196 170 1196 200 C1196 234 1180 256 1150 256 H1040"
          delay={1.4}
          dur={1.2}
        />
        <Draw
          d="M1124 142 L1134 148 L1124 154"
          className="hx__arrow"
          delay={1.6}
          dur={0.4}
        />
        <Dot cx={1196} cy={202} r={6} className="hx__node--ink" delay={2} />
      </svg>

      <Pop x={480} y={142} delay={0.2} className="hx__scene">
        <StudioScene stage={1} />
      </Pop>

      <Ghost x={330} y={430} kind="lines" delay={1} />
      <Ghost x={860} y={410} kind="lines" delay={1.1} />

      {/* left column — frontend: icon pill + table, then the alert */}
      <Pop x={190} y={92} delay={0.7} className="hx__card hx__card--soft">
        <div className="hx__card-in">
          <span className="hx__ico hx__ico--amber">&lt;/&gt;</span>
          <span>{s.frontend}</span>
        </div>
      </Pop>
      <Pop x={190} y={148} delay={0.85} className="hx__table">
        {s.rows.map(([name, kind], i) => (
          <div key={name} className="hx__table-row">
            <span className="hx__table-icons">
              {i === 0 ? (
                <>
                  <SiReact />
                  <SiNextdotjs />
                </>
              ) : (
                <>
                  <SiVuedotjs />
                  <SiNuxt />
                </>
              )}
              <span dir="ltr">{name}</span>
            </span>
            <b>{kind}</b>
          </div>
        ))}
      </Pop>
      <Pop x={190} y={300} delay={1.3} className="hx__alert">
        <span className="hx__alert-mark">!</span>
        <span>
          <b>{s.alertTitle}</b>
          <small>{s.alertSub}</small>
        </span>
      </Pop>

      {/* right column — backend card, then the checklist */}
      <Pop
        x={800}
        y={118}
        delay={1}
        className="hx__card hx__card--dark hx__card--square"
      >
        <div className="hx__card-in">
          <span className="hx__tile">
            <SiPython />
            <SiDjango />
            <SiLaravel />
          </span>
          <span>
            <b>{s.backendTitle}</b>
            <small dir="ltr">{s.backendSub}</small>
          </span>
        </div>
      </Pop>
      <Pop x={800} y={214} delay={1.15} className="hx__checks">
        {s.checks.map((c, i) => (
          <div key={c} className={`hx__check${i === 0 ? " is-done" : ""}`}>
            <span className="hx__check-node">{i === 0 && <Check />}</span>
            {c}
          </div>
        ))}
      </Pop>
    </Layer>
  );
}

/* ---------------- 3 · what we build ---------------- */

const HUB = { x: 620, y: 354 };
const PRODUCTS = [
  { x: 330, y: 306, label: { x: 196, y: 360 } },
  { x: 620, y: 200, label: { x: 682, y: 136 } },
  { x: 910, y: 306, label: { x: 884, y: 362 } },
  { x: 452, y: 448, label: { x: 270, y: 470 } },
  { x: 788, y: 448, label: { x: 836, y: 426 } },
];
const R = 66;

export function ProductsLayer({ h }: { h: Home }) {
  // dashed spokes from the hub's edge to each circle's edge
  const spoke = (p: { x: number; y: number }) => {
    const dx = p.x - HUB.x;
    const dy = p.y - HUB.y;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const a = { x: HUB.x + ux * 74, y: HUB.y + uy * 30 };
    const b = { x: p.x - ux * (R + 6), y: p.y - uy * (R + 6) };
    return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  };
  return (
    <Layer name="products">
      <svg
        className="hx__lines"
        viewBox={`0 0 ${W} ${H}`}
        fill="none"
        aria-hidden
      >
        {PRODUCTS.map((p, i) => (
          <DrawDashed key={i} d={spoke(p)} delay={0.5 + i * 0.12} dur={0.8} />
        ))}
      </svg>

      <Ghost x={190} y={440} kind="lines" delay={1} />
      <Ghost x={1000} y={402} kind="lines" delay={1.2} />

      {PRODUCTS.map((p, i) => (
        <Pop
          key={i}
          x={p.x}
          y={p.y}
          delay={0.25 + i * 0.12}
          center
          className="hx__orb"
        >
          <span className="hx__orb-ring" />
          <span className="hx__orb-art">
            <ProductArt index={i} />
          </span>
          <span className="hx__orb-cap">{h.products.items[i]}</span>
        </Pop>
      ))}

      {PRODUCTS.map((p, i) => (
        <Pop
          key={`l${i}`}
          x={p.label.x}
          y={p.label.y}
          delay={0.9 + i * 0.12}
          className="hx__card hx__card--soft hx__orb-label"
        >
          <div className="hx__card-in">
            <span className="hx__ico">
              <Check />
            </span>
            <span>{h.products.items[i]}</span>
          </div>
        </Pop>
      ))}

      <Pop x={HUB.x} y={HUB.y} delay={0.1} center className="hx__hub">
        <LogoMark size={26} />
        <span dir="ltr">{h.products.hub}</span>
      </Pop>
    </Layer>
  );
}
