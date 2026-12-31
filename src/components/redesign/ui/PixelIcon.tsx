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
  /* the service pages (data/services.ts) */
  browser: <path d="M3 5h18v14H3zM3 9.5h18M6 7.3h.01M8.5 7.3h.01" />,
  building: <path d="M5 20V4h9v16M14 9h5v11M3 20h18M8 8h3M8 12h3M8 16h3" />,
  cart: <path d="M3 4h2.5l2 11h10l2-8H6.3M9 19.5h.01M16 19.5h.01" />,
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" />,
  gear: <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2" />,
  app: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16.5 13.5v6M13.5 16.5h6" />,
  panel: <path d="M3 4h18v16H3zM9 4v16M12.5 15v-3M15.5 15V8.5M18 15v-4" />,
  pen: <path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5" />,
  bot: <path d="M5 9h14v10H5zM12 5v4M9 13.5h.01M15 13.5h.01M10 16.5h4M12 4.5h.01M3 13v2M21 13v2" />,
  chart: <path d="M4 19h16M5 15l4.5-5 3.5 3L20 6M15.5 6H20v4.5" />,
  shield: <path d="M12 3l7.5 3v5.5c0 4.5-3 7.8-7.5 9.5-4.500-1.700-7.500-5-7.500-9.500V6zM8.800 12l2.200 2.200 4.200-4.400" />,
  tag: <path d="M4 4h8l8.500 8.500-8 8L4 12zM8 8h.01" />,
} as const;

export type PixelIconName = keyof typeof PATHS;

export default function PixelIcon({ name, size = "md", className = "" }: { name: PixelIconName; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <span className={`px-tile px-tile--${size} ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 24 24">{PATHS[name]}</svg>
    </span>
  );
}
