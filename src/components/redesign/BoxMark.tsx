/* The sudo studio symbol: a stepped "S" with a cyan pixel (logo package,
   Concept 01). Graphite on light, white on dark — the S follows `tone`,
   the pixel is always cyan. Shared geometry with the canvas drawing in
   CrowdHero (the mark that flies out of the hero), all in a 112×112 box. */

export const MARK = {
  ink: "#101820",
  cyan: "#41CDDD",
  white: "#FFFFFF",
  size: 112,
  top: "M10 35 33 12H76V33H42L31 44 49 62H27L10 45Z",
  bottom: "M102 77 79 100H12V79H70L81 68 63 50H85L102 67Z",
  pixel: "M82 12H102V33H82Z",
} as const;

/** tone: "auto" follows the theme (graphite in light, white in dark),
    "dark" is always graphite (on white tiles), "light" always white */
export default function BoxMark({ className = "", tone = "dark" }: { className?: string; tone?: "auto" | "dark" | "light" }) {
  return (
    <svg viewBox="0 0 112 112" className={`sudo-mark is-${tone} ${className}`.trim()} aria-hidden="true">
      <path d={MARK.top} fill="currentColor" />
      <path d={MARK.bottom} fill="currentColor" />
      <path d={MARK.pixel} fill={MARK.cyan} />
    </svg>
  );
}
