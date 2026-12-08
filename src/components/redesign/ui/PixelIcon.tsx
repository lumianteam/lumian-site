/* The site's icon tile: a deep, pixel-stepped square with a teal line icon
   (the same tile as the "why us" cards). One set of icons for contact links
   and anything else that needs one. Styles: .px-tile in redesign.css. */

const PATHS = {
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  telegram: <path d="M21 4L3 11l6 2.5M21 4l-3.5 16L9 13.5M21 4L9 13.5M9 13.5V19l3-3" />,
  mail: <path d="M3 5h18v14H3zM3 6l9 7 9-7" />,
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  pin: <path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />,
  clock: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" />,
  send: <path d="M4 12l16-8-6 16-2.5-6.5zM11.5 13.5L20 4" />,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
} as const;

export type PixelIconName = keyof typeof PATHS;

export default function PixelIcon({ name, size = "md", className = "" }: { name: PixelIconName; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <span className={`px-tile px-tile--${size} ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 24 24">{PATHS[name]}</svg>
    </span>
  );
}
