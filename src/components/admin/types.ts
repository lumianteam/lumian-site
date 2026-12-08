/* Shapes the API sends and takes (mirror backend/app/schemas.py). */
export type L = { fa: string; en: string };
export const emptyL = (): L => ({ fa: "", en: "" });

export type Role = "admin" | "member";

export type User = {
  id: number;
  username: string;
  role: Role;
  is_active: boolean;
  created_at: string;
  last_login: string | null;
  slug: string | null;
  name: L | null;
};

export type Skill = { group: L; items: string[] };
export type Job = { period: string; title: L; place: L; note: L };
export type TermLine = { label: L | null; value: L };

export type PortfolioData = {
  member: { name: L; role: L; bio: L; initials: string; accent: string; number: string; avatar: string | null };
  photo: string | null;
  headline: L;
  about: L;
  location: L;
  since: string;
  available: boolean;
  pillars: L[];
  links: { github?: string | null; linkedin?: string | null; instagram?: string | null; dribbble?: string | null; website?: string | null };
  skills: Skill[];
  tools: string[];
  experience: Job[];
  terminal: { command: string; lines: TermLine[] };
  quote: L;
};

export type PortfolioOut = { slug: string; published: boolean; updated_at: string; data: PortfolioData };

export type Feature = { title: L; description: L };
export type ProjectData = {
  name: L;
  category: L;
  summary: L;
  overview: L;
  url: string | null;
  services: L[];
  features: Feature[];
  cover: { src: string; width: number; height: number; alt: L };
  mobile: string | null;
  theme: { accent: string; second: string; tint: string; deep: string; onAccent: string };
};

export type Project = {
  id: number;
  slug: string;
  published: boolean;
  sort: number;
  created_at: string;
  updated_at: string;
  data: ProjectData;
};

export const LEAD_STATUSES = ["new", "contacted", "in_progress", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export type Lead = {
  id: number;
  name: string;
  contact: string;
  needs: string[];
  timeline: string | null;
  message: string;
  lang: string;
  status: LeadStatus;
  note: string;
  created_at: string;
  updated_at: string;
};

export type Stats = {
  users: number;
  portfolios: number;
  projects: number;
  leads: number;
  leads_by_status: Partial<Record<LeadStatus, number>>;
};

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "جدید",
  contacted: "تماس گرفته شد",
  in_progress: "در حال پیگیری",
  won: "قرارداد بسته شد",
  lost: "منصرف شد",
};

export const emptyProject = (): ProjectData => ({
  name: emptyL(),
  category: emptyL(),
  summary: emptyL(),
  overview: emptyL(),
  url: "",
  services: [],
  features: [],
  cover: { src: "", width: 1440, height: 900, alt: emptyL() },
  mobile: null,
  theme: { accent: "#0c9c93", second: "#e3f5f1", tint: "#e3f5f1", deep: "#131c1b", onAccent: "#ffffff" },
});

/** "۲ روز پیش"-style date for lists */
export function when(iso: string): string {
  const d = new Date(iso.endsWith("Z") || iso.includes("+") ? iso : iso + "Z");
  return d.toLocaleString("fa-IR", { dateStyle: "medium", timeStyle: "short" });
}
