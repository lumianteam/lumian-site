/* The sudo studio box: a sealed isometric package — dark body, white tape
   flaps on top, a teal side with the tape running down it. Shared geometry
   with the canvas version in CrowdHero (drawBox), all in a 100×100 box. */

export const BOX = {
  ink: "#1b1b1b",
  teal: "#3ecfc4",
  white: "#ffffff",
  /* rounded hexagon outline (stroked with a round join to soften corners) */
  hex: "50,4 90,27 90,73 50,96 10,73 10,27",
  side: "50,50 83,31 83,69 50,88",
  tapeSide: "63.9,42 69.1,39 69.1,56.1 63.9,59.1",
  flapA: "50,50 63.9,42 33.5,24.5 19.6,32.5",
  flapB: "69.1,39 83,31 52.6,13.5 38.8,21.5",
} as const;

export default function BoxMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <polygon
        points={BOX.hex}
        fill={BOX.ink}
        stroke={BOX.ink}
        strokeWidth={8}
        strokeLinejoin="round"
      />
      <polygon points={BOX.side} fill={BOX.teal} />
      <polygon points={BOX.tapeSide} fill={BOX.ink} />
      <polygon points={BOX.flapA} fill={BOX.white} />
      <polygon points={BOX.flapB} fill={BOX.white} />
    </svg>
  );
}
