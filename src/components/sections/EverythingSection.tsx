"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useLang } from "@/i18n/LanguageProvider";

/* ---------------------------------------------------------------------------
   "Everything you need": a huge headline on a glass shelf, then five branches
   (one per service) that draw themselves as you scroll and converge into a
   single spine, which lands on the line that introduces the services grid.
   Everything lives in one fixed 1400×760 viewBox and scales uniformly.
   Each branch lists the fractions (along its length) where a node sits.
--------------------------------------------------------------------------- */
const VB_W = 1400;
const VB_H = 760;
const TOP = 60;
// theme tokens (CSS), so the drawing follows the dark / light theme
const LINE = "rgb(var(--fg-rgb) / 0.62)";
const NODE = "var(--foreground)";
const AMBER = "#FFA63D";

const BRANCHES: { x: number; d: string; nodes: number[] }[] = [
  {
    x: 240,
    d: "M240 60 C240 120 243 172 284 201 L446 317 L621 422 C673 453 700 480 700 540",
    nodes: [0.23, 0.51, 0.8],
  },
  {
    x: 468,
    d: "M468 60 C468 120 495 163 542 193 L621 243 C660 268 700 310 700 376",
    nodes: [0.4, 0.63],
  },
  {
    x: 700,
    d: "M700 60 V760",
    nodes: [0.53, 0.59, 0.8],
  },
  {
    x: 932,
    d: "M932 60 V100 C932 175 890 210 830 245 C760 285 700 320 700 410",
    nodes: [0.09, 0.51],
  },
  {
    x: 1163,
    d: "M1163 60 C1163 150 1109 232 1051 264 L820 391 C765 421 700 470 700 540",
    nodes: [0.05, 0.36, 0.75],
  },
];

type Node = { x: number; y: number; f: number };

export default function EverythingSection() {
  const { t, lang } = useLang();
  const e = t.everything;
  const labels = t.hero.pills; // the five things we build
  const uid = useId().replace(/:/g, "");

  const stageRef = useRef<HTMLDivElement>(null);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const [nodes, setNodes] = useState<Node[][]>([]);

  // draw progress: the branches grow as the stage scrolls through the view
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start 0.8", "end 0.75"],
  });
  const eased = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });
  const full = useMotionValue(1);
  const progress = reduced ? full : eased;

  // the travelling pulses fade in only as the tree finishes drawing
  const pulseOpacity = useTransform(progress, [0.9, 1], [0, 1]);

  // place the nodes exactly on the rendered paths
  useEffect(() => {
    setNodes(
      BRANCHES.map((b, i) => {
        const p = pathRefs.current[i];
        if (!p) return [];
        const len = p.getTotalLength();
        return b.nodes.map((f) => {
          const pt = p.getPointAtLength(len * f);
          return { x: pt.x, y: pt.y, f };
        });
      }),
    );
  }, []);

  // RTL reads the labels right-to-left, so mirror their slots
  const slots = BRANCHES.map((b) => b.x);
  if (lang === "fa") slots.reverse();

  return (
    <section className="every">
      <div className="mx-auto max-w-6xl px-6">
        <div className="every__head">
          <div className="every__shelf" aria-hidden />
          <motion.h2
            className="every__title display-title"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            {e.title}
          </motion.h2>
        </div>

        {/* phones: the five labels as a simple wrap, the slots get too narrow */}
        <ul className="every__chips">
          {labels.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>

        <div ref={stageRef} className="every__stage">
          <ul className="every__labels" aria-label={e.title}>
            {labels.map((l, i) => (
              <motion.li
                key={l}
                style={{ left: `${(slots[i] / VB_W) * 100}%` }}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: 0.1 + i * 0.07, duration: 0.6 }}
              >
                {l}
              </motion.li>
            ))}
          </ul>

          <svg
            className="every__svg"
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            fill="none"
            aria-hidden
          >
            <defs>
              {/* user-space: a straight vertical line has a zero-width bbox */}
              <linearGradient
                id={`${uid}-fade`}
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1={TOP}
                x2="0"
                y2={VB_H}
              >
                <stop offset="0.85" style={{ stopColor: LINE }} />
                <stop offset="1" style={{ stopColor: LINE, stopOpacity: 0 }} />
              </linearGradient>
              <filter
                id={`${uid}-glow`}
                x="-200%"
                y="-200%"
                width="500%"
                height="500%"
              >
                <feGaussianBlur stdDeviation="4" />
              </filter>
            </defs>

            {/* faint guides, so the shape reads before it is drawn */}
            {BRANCHES.map((b, i) => (
              <path
                key={`g${i}`}
                d={b.d}
                style={{ stroke: "rgb(var(--fg-rgb) / 0.08)" }}
                strokeWidth="1.4"
              />
            ))}

            {/* the drawn branches */}
            {BRANCHES.map((b, i) => (
              <motion.path
                key={`p${i}`}
                id={`${uid}-b${i}`}
                ref={(el) => {
                  pathRefs.current[i] = el;
                }}
                d={b.d}
                stroke={i === 2 ? `url(#${uid}-fade)` : undefined}
                strokeWidth="1.4"
                strokeLinecap="round"
                style={{
                  pathLength: progress,
                  stroke: i === 2 ? undefined : LINE,
                }}
              />
            ))}

            {/* nodes along each branch pop in as the line reaches them */}
            {nodes.flatMap((list, bi) =>
              list.map((n, ni) => (
                <BranchNode key={`${bi}-${ni}`} node={n} progress={progress} />
              )),
            )}

            {/* the five heads */}
            {BRANCHES.map((b, i) => (
              <circle
                key={`h${i}`}
                cx={b.x}
                cy={TOP}
                r="11"
                style={{ fill: NODE }}
              />
            ))}

            {/* amber pulses travelling down into the spine */}
            {!reduced && (
              <motion.g style={{ opacity: pulseOpacity }}>
                {BRANCHES.map((_, i) => (
                  <g key={`o${i}`}>
                    <circle
                      r="9"
                      fill={AMBER}
                      opacity="0.55"
                      filter={`url(#${uid}-glow)`}
                    >
                      <animateMotion
                        dur={`${3.2 + (i % 3) * 0.5}s`}
                        begin={`${i * 0.55}s`}
                        repeatCount="indefinite"
                      >
                        <mpath href={`#${uid}-b${i}`} />
                      </animateMotion>
                    </circle>
                    <circle r="4.5" fill={AMBER}>
                      <animateMotion
                        dur={`${3.2 + (i % 3) * 0.5}s`}
                        begin={`${i * 0.55}s`}
                        repeatCount="indefinite"
                      >
                        <mpath href={`#${uid}-b${i}`} />
                      </animateMotion>
                    </circle>
                  </g>
                ))}
              </motion.g>
            )}
          </svg>
        </div>

        {/* the spine lands on this line */}
        <motion.p
          className="every__outro"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="every__endnode" aria-hidden />
          {e.pre}
          <span className="accent-text">{e.accent}</span>
          {e.post}
        </motion.p>
      </div>
    </section>
  );
}

function BranchNode({
  node,
  progress,
}: {
  node: Node;
  progress: MotionValue<number>;
}) {
  const scale = useTransform(progress, [node.f - 0.04, node.f], [0, 1], {
    clamp: true,
  });
  return (
    <motion.circle
      cx={node.x}
      cy={node.y}
      r="8"
      style={{
        fill: NODE,
        scale,
        transformBox: "fill-box",
        transformOrigin: "center",
      }}
    />
  );
}
