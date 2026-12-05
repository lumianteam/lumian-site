"use client";

import type { ComponentType } from "react";
import { motion } from "framer-motion";
import {
  SiDocker,
  SiLaravel,
  SiNextdotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiTelegram,
  SiTypescript,
  SiVuedotjs,
} from "react-icons/si";
import LogoMark from "@/components/ui/LogoMark";

/* ---------------------------------------------------------------------------
   Hero visual: the sudo mark glowing at the centre, two rings of our stack
   orbiting it in opposite directions (icons counter-rotate so they stay
   upright), and a few service chips floating around the edge.
--------------------------------------------------------------------------- */

type Icon = ComponentType<{ className?: string }>;
const INNER: { Icon: Icon; color: string }[] = [
  { Icon: SiReact, color: "#61DAFB" },
  { Icon: SiNextdotjs, color: "#ffffff" },
  { Icon: SiLaravel, color: "#FF2D20" },
  { Icon: SiPython, color: "#ffd343" },
];
const OUTER: { Icon: Icon; color: string }[] = [
  { Icon: SiTypescript, color: "#3178C6" },
  { Icon: SiDocker, color: "#2496ED" },
  { Icon: SiVuedotjs, color: "#4FC08D" },
  { Icon: SiPostgresql, color: "#6d9eeb" },
  { Icon: SiTelegram, color: "#26A5E4" },
];

const ease = [0.22, 1, 0.36, 1] as const;

function Ring({
  items,
  size,
  dur,
  reverse,
}: {
  items: { Icon: Icon; color: string }[];
  size: number; // % of the stage
  dur: number;
  reverse?: boolean;
}) {
  return (
    <div
      className={`fa-orbit__ring ${reverse ? "is-rev" : ""}`}
      style={{ width: `${size}%`, height: `${size}%`, "--dur": `${dur}s` } as React.CSSProperties}
    >
      {items.map(({ Icon, color }, i) => {
        const a = (360 / items.length) * i;
        return (
          <span
            key={i}
            className="fa-orbit__slot"
            style={{ transform: `rotate(${a}deg)` }}
          >
            <span className="fa-orbit__chip" style={{ "--a": `${-a}deg`, color } as React.CSSProperties}>
              <Icon />
            </span>
          </span>
        );
      })}
    </div>
  );
}

export default function HeroOrbit({ pills }: { pills: string[] }) {
  const spots = ["fa-orbit__pill--a", "fa-orbit__pill--b", "fa-orbit__pill--c"];
  return (
    <motion.div
      className="fa-orbit"
      aria-hidden
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.2, ease, delay: 0.2 }}
    >
      <div className="fa-orbit__glow" />
      <Ring items={OUTER} size={96} dur={46} reverse />
      <Ring items={INNER} size={62} dur={32} />
      <div className="fa-orbit__core">
        <LogoMark size={46} />
      </div>
      {pills.slice(0, 3).map((p, i) => (
        <motion.span
          key={p}
          className={`fa-orbit__pill ${spots[i]}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: [0, -8, 0] }}
          transition={{
            opacity: { duration: 0.6, delay: 0.9 + i * 0.15 },
            y: { duration: 5 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.6 },
          }}
        >
          {p}
        </motion.span>
      ))}
    </motion.div>
  );
}
