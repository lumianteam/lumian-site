"use client";

import { AnimatePresence, motion } from "framer-motion";

/**
 * The hero illustration — a little studio desk in line art: a server, a
 * monitor and a phone standing on one base line, over a soft dashed "map"
 * blob (a nod to Mosey's state outline). What is on the screens follows the
 * project stage:
 *   0 · design  → dashed wireframes and a cursor
 *   1 · build   → filled layout, code brackets beside the server
 *   2 · launch  → LIVE badge, a rising chart and a rocket taking off
 * Colours come from the theme tokens, so it works in dark and light.
 */

const INK = "var(--foreground)";
const SOFT = "rgb(var(--fg-rgb) / 0.5)";
const FAINT = "rgb(var(--fg-rgb) / 0.14)";
const CARD = "var(--surface)";
const CARD2 = "var(--surface-2)";
const AMBER = "#FFA63D";

const swap = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
};

export default function StudioScene({ stage }: { stage: number }) {
  const built = stage > 0;

  return (
    <svg
      viewBox="0 0 240 220"
      className="sc"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {/* the soft region behind everything */}
      <path
        className="sc-el"
        d="M58 64 C80 26 150 18 186 46 C222 74 226 132 202 164 C178 196 92 204 58 176 C26 150 34 104 58 64Z"
        style={{ fill: "rgb(var(--fg-rgb) / 0.05)", stroke: FAINT }}
        strokeWidth="1.2"
        strokeDasharray="3 4"
      />

      {/* ---- server tower ---- */}
      <g className="sc-el">
        <rect
          x="26"
          y="118"
          width="30"
          height="82"
          rx="3"
          style={{ fill: CARD, stroke: INK }}
          strokeWidth="2"
        />
        {[134, 152, 170].map((y) => (
          <line
            key={y}
            x1="31"
            x2="51"
            y1={y}
            y2={y}
            style={{ stroke: SOFT }}
            strokeWidth="1.4"
          />
        ))}
        {[127, 145, 163].map((y, i) => (
          <circle
            key={y}
            cx="34"
            cy={y}
            r="2"
            className="sc-led"
            style={{
              fill: i === 1 ? AMBER : "#34d399",
              animationDelay: `${i * 0.4}s`,
            }}
          />
        ))}
        {[127, 145, 163].map((y) => (
          <line
            key={y}
            x1="40"
            x2="50"
            y1={y}
            y2={y}
            style={{ stroke: FAINT }}
            strokeWidth="1.4"
          />
        ))}
      </g>

      {/* ---- monitor ---- */}
      <g className="sc-el">
        <path
          d="M112 154 L108 192 M132 154 L136 192"
          style={{ stroke: INK }}
          strokeWidth="2"
        />
        <rect
          x="96"
          y="191"
          width="52"
          height="6"
          rx="3"
          style={{ fill: INK }}
        />
        <rect
          x="62"
          y="70"
          width="120"
          height="84"
          rx="6"
          style={{ fill: CARD, stroke: INK }}
          strokeWidth="2.2"
        />
        <line
          x1="62"
          x2="182"
          y1="82"
          y2="82"
          style={{ stroke: FAINT }}
          strokeWidth="1.4"
        />
        {[70, 76, 82].map((x) => (
          <circle key={x} cx={x} cy="76" r="1.7" style={{ fill: SOFT }} />
        ))}
      </g>

      {/* ---- screen content, per stage ---- */}
      <AnimatePresence mode="wait">
        {!built ? (
          <motion.g
            key="wire"
            {...swap}
            strokeDasharray="3 2.5"
            strokeWidth="1.2"
            style={{ stroke: SOFT }}
          >
            <rect x="70" y="88" width="104" height="8" rx="2" />
            <rect x="72" y="102" width="46" height="6" rx="2" />
            <rect x="72" y="112" width="34" height="5" rx="2" />
            <rect x="72" y="121" width="22" height="7" rx="3.5" />
            <rect x="124" y="100" width="48" height="27" rx="3" />
            <path d="M124 100 L172 127 M172 100 L124 127" />
            <rect x="72" y="133" width="30" height="12" rx="2" />
            <rect x="107" y="133" width="30" height="12" rx="2" />
            <rect x="142" y="133" width="30" height="12" rx="2" />
          </motion.g>
        ) : (
          <motion.g key="built" {...swap}>
            <rect
              x="70"
              y="88"
              width="104"
              height="7"
              rx="2"
              style={{ fill: INK }}
            />
            <rect
              x="72"
              y="102"
              width="44"
              height="6"
              rx="2"
              style={{ fill: INK }}
            />
            <rect
              x="72"
              y="112"
              width="32"
              height="4"
              rx="2"
              style={{ fill: SOFT }}
            />
            <rect
              x="72"
              y="121"
              width="22"
              height="7"
              rx="3.5"
              style={{ fill: AMBER }}
            />
            <rect
              x="124"
              y="99"
              width="48"
              height="28"
              rx="3"
              style={{ fill: CARD2 }}
            />
            {stage === 1 ? (
              <path
                d="M126 125 L140 111 L150 119 L158 112 L170 125"
                style={{ stroke: SOFT }}
                strokeWidth="1.4"
              />
            ) : (
              <motion.path
                d="M127 122 L137 115 L147 118 L158 106 L170 100"
                style={{ stroke: AMBER }}
                strokeWidth="2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, delay: 0.2 }}
              />
            )}
            {[72, 107, 142].map((x, i) => (
              <rect
                key={x}
                x={x}
                y="133"
                width="30"
                height="12"
                rx="2"
                style={{
                  fill: CARD2,
                  stroke: i === 1 && stage === 2 ? AMBER : FAINT,
                }}
                strokeWidth="1.2"
              />
            ))}
          </motion.g>
        )}
      </AnimatePresence>

      {/* ---- phone ---- */}
      <g className="sc-el">
        <rect
          x="168"
          y="116"
          width="40"
          height="76"
          rx="7"
          style={{ fill: CARD, stroke: INK }}
          strokeWidth="2"
        />
        <line
          x1="182"
          x2="194"
          y1="123"
          y2="123"
          style={{ stroke: INK }}
          strokeWidth="2"
        />
        <AnimatePresence mode="wait">
          {!built ? (
            <motion.g
              key="pw"
              {...swap}
              strokeDasharray="2.5 2"
              strokeWidth="1.1"
              style={{ stroke: SOFT }}
            >
              <rect x="174" y="130" width="28" height="16" rx="2" />
              <rect x="174" y="151" width="20" height="4" rx="2" />
              <rect x="174" y="159" width="26" height="4" rx="2" />
              <rect x="174" y="172" width="28" height="9" rx="4.5" />
            </motion.g>
          ) : (
            <motion.g key="pb" {...swap}>
              <rect
                x="174"
                y="130"
                width="28"
                height="16"
                rx="2"
                style={{ fill: CARD2 }}
              />
              <rect
                x="174"
                y="151"
                width="20"
                height="4"
                rx="2"
                style={{ fill: INK }}
              />
              <rect
                x="174"
                y="159"
                width="26"
                height="4"
                rx="2"
                style={{ fill: SOFT }}
              />
              <rect
                x="174"
                y="172"
                width="28"
                height="9"
                rx="4.5"
                style={{ fill: stage === 2 ? AMBER : INK }}
              />
            </motion.g>
          )}
        </AnimatePresence>
      </g>

      {/* ---- plant ---- */}
      <g className="sc-el">
        <g className="sc-plant">
          <path
            d="M222 178 C218 166 210 160 204 158 C212 158 220 164 222 172"
            style={{ fill: "rgb(var(--fg-rgb) / 0.12)", stroke: INK }}
            strokeWidth="1.6"
          />
          <path
            d="M223 178 C224 162 232 154 238 152 C236 162 230 170 224 174"
            style={{ fill: "rgb(var(--fg-rgb) / 0.12)", stroke: INK }}
            strokeWidth="1.6"
          />
          <path d="M222 178 V166" style={{ stroke: INK }} strokeWidth="1.6" />
        </g>
        <path
          d="M213 178 H232 L229 197 H216 Z"
          style={{ fill: CARD, stroke: INK }}
          strokeWidth="1.8"
        />
      </g>

      {/* ---- the base line everything stands on ---- */}
      <line
        className="sc-el"
        x1="18"
        x2="226"
        y1="199"
        y2="199"
        style={{ stroke: INK }}
        strokeWidth="3.5"
      />

      {/* ---- per-stage accents ---- */}
      <AnimatePresence mode="wait">
        {stage === 0 && (
          // a cursor placing the image
          <motion.g key="cursor" {...swap}>
            <g className="sc-cursor">
              <path
                d="M150 112 L150 128 L154 124 L157 131 L160 129.6 L157 123 L162.5 123 Z"
                style={{ fill: INK, stroke: CARD }}
                strokeWidth="1"
              />
            </g>
          </motion.g>
        )}
        {stage === 1 && (
          // code brackets floating above the server
          <motion.g key="code" {...swap}>
            <g className="sc-float">
              <rect
                x="20"
                y="88"
                width="42"
                height="22"
                rx="6"
                style={{ fill: CARD, stroke: INK }}
                strokeWidth="1.6"
              />
              <path
                d="M32 94 L27 99 L32 104 M50 94 L55 99 L50 104 M44 93 L38 105"
                style={{ stroke: AMBER }}
                strokeWidth="1.8"
              />
            </g>
          </motion.g>
        )}
        {stage === 2 && (
          <motion.g key="live" {...swap}>
            {/* LIVE badge on the monitor */}
            <rect
              x="140"
              y="88"
              width="32"
              height="11"
              rx="5.5"
              style={{ fill: AMBER }}
            />
            <circle
              cx="146.5"
              cy="93.5"
              r="1.8"
              style={{ fill: "#111" }}
              className="sc-led"
            />
            <text
              x="151"
              y="96.4"
              fontSize="7"
              fontWeight="700"
              style={{ fill: "#111", fontFamily: "system-ui, sans-serif" }}
            >
              LIVE
            </text>
            {/* the rocket */}
            <g className="sc-rocket">
              <path
                d="M200 40 C210 46 214 60 210 74 L196 74 C192 60 192 46 200 40 Z"
                style={{ fill: CARD, stroke: INK }}
                strokeWidth="1.8"
              />
              <circle
                cx="203"
                cy="56"
                r="3.5"
                style={{ fill: AMBER, stroke: INK }}
                strokeWidth="1.4"
              />
              <path
                d="M196 66 L189 76 L196 74 M210 66 L217 76 L210 74"
                style={{ fill: CARD, stroke: INK }}
                strokeWidth="1.6"
              />
              <path
                className="sc-flame"
                d="M198 76 C199 86 203 90 203 90 C203 90 207 86 208 76 Z"
                style={{ fill: AMBER }}
              />
            </g>
            {[
              [186, 30],
              [222, 36],
              [214, 22],
              [190, 52],
            ].map(([x, y], i) => (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="1.8"
                className="sc-spark"
                style={{
                  fill: i % 2 ? AMBER : INK,
                  animationDelay: `${i * 0.3}s`,
                }}
              />
            ))}
          </motion.g>
        )}
      </AnimatePresence>

      {/* the location-style pin over the monitor */}
      <g className="sc-el sc-pin">
        <path
          d="M122 40 C114 40 109 46 109 52 C109 60 122 70 122 70 C122 70 135 60 135 52 C135 46 130 40 122 40 Z"
          style={{ fill: INK }}
        />
        <circle cx="122" cy="52" r="4.5" style={{ fill: AMBER }} />
      </g>
    </svg>
  );
}
