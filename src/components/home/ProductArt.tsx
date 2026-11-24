/**
 * Five small line-art vignettes for the hero's "What we build" scene —
 * the same hand as StudioScene: ink outlines, a soft dashed blob behind,
 * one amber detail. All colours are theme tokens.
 */

const INK = "var(--foreground)";
const SOFT = "rgb(var(--fg-rgb) / 0.45)";
const BLOB = "rgb(var(--fg-rgb) / 0.06)";
const CARD = "var(--surface)";
const CARD2 = "var(--surface-2)";
const AMBER = "#FFA63D";

function Blob({ d }: { d: string }) {
  return (
    <path
      d={d}
      style={{ fill: BLOB, stroke: "rgb(var(--fg-rgb) / 0.16)" }}
      strokeWidth="1"
      strokeDasharray="2.5 3"
    />
  );
}

function Ground() {
  return (
    <line
      x1="14"
      x2="86"
      y1="86"
      y2="86"
      style={{ stroke: INK }}
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  );
}

/** an online store: awning, window, door and a bag */
function Store() {
  return (
    <>
      <Blob d="M20 40 C26 18 66 14 80 32 C94 50 88 78 70 84 C48 92 18 80 16 62 C14 52 16 46 20 40Z" />
      <rect
        x="24"
        y="44"
        width="46"
        height="42"
        style={{ fill: CARD, stroke: INK }}
        strokeWidth="1.8"
      />
      <path
        d="M20 44 L26 32 H68 L74 44 Z"
        style={{ fill: CARD, stroke: INK }}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {[29, 38, 47, 56, 65].map((x, i) => (
        <path
          key={x}
          d={`M${x} 32 L${x - 2} 44`}
          style={{ stroke: i % 2 ? SOFT : INK }}
          strokeWidth="1.4"
        />
      ))}
      <path
        d="M20 44 Q24.6 49 29.2 44 Q33.8 49 38.4 44 Q43 49 47.6 44 Q52.2 49 56.8 44 Q61.4 49 66 44 Q70 49 74 44"
        style={{ fill: AMBER, stroke: INK }}
        strokeWidth="1.4"
      />
      <rect
        x="30"
        y="56"
        width="16"
        height="12"
        rx="1.5"
        style={{ fill: CARD2, stroke: INK }}
        strokeWidth="1.4"
      />
      <rect
        x="52"
        y="58"
        width="12"
        height="28"
        rx="1"
        style={{ fill: CARD2, stroke: INK }}
        strokeWidth="1.4"
      />
      <circle cx="61" cy="72" r="1.2" style={{ fill: INK }} />
      <path
        d="M72 66 H86 L84 86 H74 Z"
        style={{ fill: CARD, stroke: INK }}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M75.5 69 C75.5 62 82.5 62 82.5 69"
        style={{ stroke: AMBER }}
        strokeWidth="1.6"
        fill="none"
      />
      <Ground />
    </>
  );
}

/** a CRM: stacked contact cards feeding a funnel */
function Crm() {
  return (
    <>
      <Blob d="M18 36 C28 16 70 16 82 34 C94 54 84 82 62 86 C38 90 16 76 14 58 C13 50 14 42 18 36Z" />
      <rect
        x="18"
        y="30"
        width="38"
        height="24"
        rx="4"
        style={{ fill: CARD2, stroke: SOFT }}
        strokeWidth="1.4"
      />
      <rect
        x="24"
        y="38"
        width="38"
        height="24"
        rx="4"
        style={{ fill: CARD, stroke: INK }}
        strokeWidth="1.8"
      />
      <circle
        cx="33"
        cy="48"
        r="4.5"
        style={{ fill: AMBER, stroke: INK }}
        strokeWidth="1.4"
      />
      <path
        d="M41 46 H55 M41 52 H51"
        style={{ stroke: INK }}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M58 64 H86 L77 74 V84 L67 86 V74 Z"
        style={{ fill: CARD, stroke: INK }}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M62 68 H82" style={{ stroke: SOFT }} strokeWidth="1.2" />
      <path
        d="M44 62 C44 70 52 70 60 68"
        style={{ stroke: INK }}
        strokeWidth="1.4"
        strokeDasharray="2 2"
        fill="none"
      />
      <Ground />
    </>
  );
}

/** a booking platform: a calendar with a picked day and a clock */
function Booking() {
  return (
    <>
      <Blob d="M22 34 C34 14 72 18 82 36 C92 56 84 82 60 86 C36 90 16 74 15 56 C14 46 17 40 22 34Z" />
      <rect
        x="20"
        y="34"
        width="50"
        height="46"
        rx="5"
        style={{ fill: CARD, stroke: INK }}
        strokeWidth="1.8"
      />
      <path d="M20 46 H70" style={{ stroke: INK }} strokeWidth="1.6" />
      <path
        d="M30 29 V38 M60 29 V38"
        style={{ stroke: INK }}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {[0, 1, 2, 3].map((c) =>
        [0, 1, 2].map((r) => {
          const on = c === 2 && r === 1;
          return (
            <rect
              key={`${c}-${r}`}
              x={26 + c * 10.5}
              y={51 + r * 9}
              width="7"
              height="6"
              rx="1.5"
              style={{ fill: on ? AMBER : CARD2, stroke: on ? INK : "none" }}
              strokeWidth="1.2"
            />
          );
        }),
      )}
      <circle
        cx="74"
        cy="72"
        r="12"
        style={{ fill: CARD, stroke: INK }}
        strokeWidth="1.8"
      />
      <path
        d="M74 65 V72 L79 75"
        style={{ stroke: AMBER }}
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <Ground />
    </>
  );
}

/** an admin dashboard: a window with bars and a donut */
function Dashboard() {
  return (
    <>
      <Blob d="M16 40 C24 18 66 14 82 30 C96 46 90 78 68 86 C44 94 18 82 15 62 C14 54 14 46 16 40Z" />
      <rect
        x="16"
        y="28"
        width="68"
        height="50"
        rx="5"
        style={{ fill: CARD, stroke: INK }}
        strokeWidth="1.8"
      />
      <path d="M16 37 H84" style={{ stroke: SOFT }} strokeWidth="1.2" />
      {[20, 24, 28].map((x) => (
        <circle key={x} cx={x} cy="32.5" r="1.3" style={{ fill: SOFT }} />
      ))}
      {[
        [24, 58],
        [31, 50],
        [38, 62],
        [45, 46],
      ].map(([x, y], i) => (
        <rect
          key={x}
          x={x}
          y={y}
          width="5"
          height={72 - y}
          rx="1"
          style={{ fill: i === 3 ? AMBER : INK }}
        />
      ))}
      <circle
        cx="68"
        cy="58"
        r="9"
        style={{ stroke: CARD2 }}
        strokeWidth="5"
        fill="none"
      />
      <path
        d="M68 49 A9 9 0 0 1 76.6 61"
        style={{ stroke: AMBER }}
        strokeWidth="5"
        fill="none"
      />
      <path
        d="M44 78 L40 86 M56 78 L60 86"
        style={{ stroke: INK }}
        strokeWidth="1.8"
      />
      <Ground />
    </>
  );
}

/** a Telegram bot: a friendly robot and a chat bubble */
function Bot() {
  return (
    <>
      <Blob d="M20 38 C30 16 72 16 84 36 C94 54 84 82 60 86 C36 90 16 76 15 58 C14 50 16 44 20 38Z" />
      <path d="M40 30 V22" style={{ stroke: INK }} strokeWidth="1.8" />
      <circle
        cx="40"
        cy="20"
        r="3"
        style={{ fill: AMBER, stroke: INK }}
        strokeWidth="1.4"
      />
      <rect
        x="22"
        y="30"
        width="36"
        height="28"
        rx="8"
        style={{ fill: CARD, stroke: INK }}
        strokeWidth="1.8"
      />
      <circle cx="33" cy="43" r="3" style={{ fill: INK }} />
      <circle cx="47" cy="43" r="3" style={{ fill: INK }} />
      <path
        d="M34 51 Q40 54 46 51"
        style={{ stroke: INK }}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <rect
        x="28"
        y="60"
        width="24"
        height="26"
        rx="5"
        style={{ fill: CARD2, stroke: INK }}
        strokeWidth="1.8"
      />
      <path
        d="M58 38 H82 A4 4 0 0 1 86 42 V54 A4 4 0 0 1 82 58 H68 L62 63 V58 H58"
        style={{ fill: CARD, stroke: INK }}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M64 46 H80 M64 51 H74"
        style={{ stroke: SOFT }}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <Ground />
    </>
  );
}

const ART = [Store, Crm, Booking, Dashboard, Bot];

export default function ProductArt({ index }: { index: number }) {
  const Art = ART[index % ART.length];
  return (
    <svg viewBox="0 0 100 100" fill="none" className="pa" aria-hidden>
      <Art />
    </svg>
  );
}
