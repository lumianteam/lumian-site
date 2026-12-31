/* Real captures of each live project (written by the capture script into
   project-media.json) plus each project's own colour world. Everything the
   project pages show comes through `projectKit()`, which falls back to the
   images already in the portfolio data when a project has no live capture. */
import raw from "./project-media.json";
import { portfolioProjects, type PortfolioProject } from "./portfolio";

export type Img = { src: string; w: number; h: number; label?: string };
export type UiShot = Img & { kind: string };
export type Swatch = { hex: string; role: string };
export type Band = { label: string; y: number; h: number };

export type LiveMedia = {
  url: string;
  capturedAt?: string;
  title?: string;
  themeColor?: string | null;
  desktop?: Img;
  desktopXL?: Img;
  tablet?: Img;
  tabletFull?: Img;
  mobile390?: Img;
  mobile430?: Img;
  desktopFull?: Img;
  mobileFull?: Img;
  mobileScreens?: Img[];
  ui?: UiShot[];
  icon?: Img | null;
  dark?: { desktop?: Img; mobile?: Img } | null;
  palette?: Swatch[];
  fonts?: string[];
  tech?: string[];
  framable?: boolean;
  bands?: Band[];
  notes?: string;
  error?: string;
};

const MEDIA = raw as Record<string, LiveMedia>;

/** Each project's colour world, picked from its real interface. */
export type ProjectTheme = {
  accent: string; // brand colour
  second: string; // its supporting colour
  tint: string; // light page background tinted toward the brand
  deep: string; // dark page background
  onAccent: string; // text on the accent
};

const THEMES: Record<string, ProjectTheme> = {
  rahdari: { accent: "#007d7a", second: "#dff1ef", tint: "#ecf6f5", deep: "#061d1c", onAccent: "#ffffff" },
  buddy: { accent: "#1f7a4d", second: "#dceb8a", tint: "#eef5ea", deep: "#0c1712", onAccent: "#ffffff" },
  tennisor: { accent: "#c5e03a", second: "#d2643c", tint: "#f1f5df", deep: "#0a0b08", onAccent: "#10140a" },
  "tog-academy": { accent: "#7a1528", second: "#d9a86c", tint: "#f7eeee", deep: "#22060d", onAccent: "#ffffff" },
  vakilvakil: { accent: "#1d4f8c", second: "#e0a85a", tint: "#edf2f9", deep: "#0a1626", onAccent: "#ffffff" },
  discant: { accent: "#c8201e", second: "#f0e6dc", tint: "#f8edeb", deep: "#170808", onAccent: "#ffffff" },
  "pet-online": { accent: "#ff8a5b", second: "#2d6be0", tint: "#edf4fe", deep: "#0b1628", onAccent: "#ffffff" },
  salamatab: { accent: "#14a39b", second: "#e6f6f4", tint: "#ecf7f6", deep: "#07181a", onAccent: "#ffffff" },
  pishfactor: { accent: "#2350d3", second: "#e9eefc", tint: "#eef2fd", deep: "#0a1230", onAccent: "#ffffff" },
  atrak: { accent: "#1e5e63", second: "#dff0ef", tint: "#ecf4f3", deep: "#08191a", onAccent: "#ffffff" },
  "game-account-bot": { accent: "#6c5ce7", second: "#ece9fd", tint: "#f1effe", deep: "#110d2b", onAccent: "#ffffff" },
};

/* the colour at the top of each mobile screen, so the phone's status bar
   continues the app's own header */
const STATUS_BAR: Record<string, string> = {
  rahdari: "#ecf5f5",
  buddy: "#f2f6eb",
  tennisor: "#090909",
  "tog-academy": "#4c0217",
  vakilvakil: "#ffffff",
  discant: "#230709",
  "pet-online": "#eef6ff",
};

/* mobile screenshots supplied directly (preferred over automatic captures) */
const MOBILE: Record<string, Img> = {
  "pet-online": { src: "/images/projects/pet-online/mobile.webp", w: 750, h: 1312 },
  tennisor: { src: "/images/projects/tennisor/mobile.webp", w: 748, h: 1308 },
};

const FALLBACK_THEME: ProjectTheme = { accent: "#139ba9", second: "#e3f6f6", tint: "#e3f6f6", deep: "#131c1b", onAccent: "#ffffff" };

export type ProjectKit = {
  project: PortfolioProject;
  number: number; // 1-based position in the portfolio
  total: number;
  theme: ProjectTheme;
  live: LiveMedia | null; // null when there's no usable capture
  /** the main desktop image (live 1440×900 capture, or the portfolio shot) */
  hero: Img;
  /** the phone screen shown beside it, when there is one */
  mobile: Img | null;
  /** status-bar colour for that phone screen */
  statusBar: string;
  prev: PortfolioProject;
  next: PortfolioProject;
};

const dims = (src: string, w = 2000, h = 1095): Img => ({ src, w, h });

export function projectKit(slug: string): ProjectKit | null {
  const i = portfolioProjects.findIndex((p) => p.slug === slug);
  if (i < 0) return null;
  const project = portfolioProjects[i];
  const m = MEDIA[slug];
  const live = m && !m.error ? m : null;
  const n = portfolioProjects.length;
  return {
    project,
    number: i + 1,
    total: n,
    theme: THEMES[slug] ?? FALLBACK_THEME,
    live,
    hero: live?.desktop ?? dims(project.shot.full, project.cover.width, project.cover.height),
    mobile: MOBILE[slug] ?? live?.mobile390 ?? null,
    statusBar: STATUS_BAR[slug] ?? "#ffffff",
    prev: portfolioProjects[(i - 1 + n) % n],
    next: portfolioProjects[(i + 1) % n],
  };
}

export const themeOf = (slug: string) => THEMES[slug] ?? FALLBACK_THEME;

/** the image a project opens on (used by "next project") */
export const heroOf = (slug: string): Img => projectKit(slug)?.hero ?? { src: "", w: 1440, h: 900 };

/** colours and phone screen for a project added from the admin panel
    (see src/data/remote.ts) */
export function setProjectLook(slug: string, theme: ProjectTheme, mobile: Img | null) {
  THEMES[slug] = theme;
  if (mobile) MOBILE[slug] = mobile;
  else delete MOBILE[slug];
}
