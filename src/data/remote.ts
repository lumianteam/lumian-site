/* Content added from the panel (/login) through the API, merged into the
   site's built-in data. Everything here falls back quietly: when the API is
   down the site simply shows what's in src/data. */
import { apiSafe } from "@/lib/api";
import { portfolioProjects, type PortfolioProject } from "./portfolio";
import { getPortfolio, type Portfolio } from "./portfolios";
import { setProjectLook, type ProjectTheme } from "./projectMedia";
import { TEAM, type TeamMember } from "./teamMembers";

type L = { fa: string; en: string };
const blank: L = { fa: "", en: "" };

export type ApiProject = {
  slug: string;
  sort: number;
  data: {
    name: L;
    category: L;
    summary: L;
    overview: L;
    url: string | null;
    services: L[];
    features: { title: L; description: L }[];
    cover: { src: string; width: number; height: number; alt: L };
    mobile: string | null;
    theme: ProjectTheme;
  };
};

/* ---------- projects ---------- */
const BUILT_IN = new Set(portfolioProjects.map((p) => p.slug));
const added = new Set<string>();

const toProject = ({ slug, data: d }: ApiProject): PortfolioProject => ({
  slug,
  url: d.url || undefined,
  shot: { full: d.cover.src, thumb: d.cover.src },
  name: d.name,
  category: d.category,
  summary: d.summary,
  overview: d.overview,
  challenge: blank,
  solution: blank,
  services: d.services,
  features: d.features,
  cover: { src: d.cover.src, width: d.cover.width || 1440, height: d.cover.height || 900, alt: d.cover.alt },
  gallery: [],
});

/** add the panel's projects to the list every page reads (safe to call
    again: the previous batch is swapped out, built-in projects never move) */
export function applyRemoteProjects(list: ApiProject[] | null | undefined) {
  if (!list) return;
  for (let i = portfolioProjects.length - 1; i >= 0; i--) {
    if (added.has(portfolioProjects[i].slug)) portfolioProjects.splice(i, 1);
  }
  added.clear();
  for (const p of list) {
    if (BUILT_IN.has(p.slug) || !p.data.cover.src) continue;
    portfolioProjects.push(toProject(p));
    setProjectLook(p.slug, p.data.theme, p.data.mobile ? { src: p.data.mobile, w: 750, h: 1624 } : null);
    added.add(p.slug);
  }
}

/** server: the panel's published projects (null when the API is down) */
export async function fetchRemoteProjects() {
  return apiSafe<ApiProject[]>("/api/projects", 30);
}

/* ---------- portfolios ---------- */
type ApiPortfolio = {
  slug: string;
  data: Omit<Portfolio, "slug" | "memberId" | "pillars" | "links" | "terminal" | "photo"> & {
    photo: string | null;
    pillars: L[];
    links: Record<string, string | null>;
    terminal: { command: string; lines: { label: L | null; value: L }[] };
    member: { name: L; role: L; bio: L; initials: string; accent: string; number: string; avatar: string | null };
  };
};

const clean = (o: Record<string, string | null>) => Object.fromEntries(Object.entries(o).filter(([, v]) => !!v)) as Portfolio["links"];

/** server: a portfolio as saved in the panel, else the built-in one */
export async function loadPortfolio(slug: string): Promise<(Portfolio & { member: TeamMember }) | null> {
  const local = getPortfolio(slug);
  const remote = await apiSafe<ApiPortfolio>(`/api/portfolios/${encodeURIComponent(slug)}`, 30);
  if (!remote) return local;
  const d = remote.data;
  const team = local?.member ?? TEAM.find((t) => t.name.en === d.member.name.en);
  const member: TeamMember = {
    id: team?.id ?? slug,
    name: d.member.name,
    role: d.member.role,
    bio: d.member.bio,
    avatar: d.member.avatar ?? team?.avatar,
    initials: d.member.initials || team?.initials || "",
    accent: d.member.accent || team?.accent || "#139ba9",
    number: d.member.number || team?.number || "000",
  };
  const p = [...d.pillars, blank, blank, blank];
  return {
    slug: remote.slug,
    memberId: member.id,
    photo: d.photo ?? undefined,
    headline: d.headline,
    about: d.about,
    location: d.location,
    since: d.since,
    available: d.available,
    pillars: [p[0], p[1], p[2]],
    links: clean(d.links),
    skills: d.skills,
    tools: d.tools,
    experience: d.experience,
    terminal: { command: d.terminal.command, lines: d.terminal.lines.map((l) => ({ label: l.label && (l.label.fa || l.label.en) ? l.label : undefined, value: l.value })) },
    quote: d.quote,
    member,
  };
}

/** server: every published portfolio's address */
export async function remotePortfolioSlugs(): Promise<string[]> {
  const list = await apiSafe<{ slug: string }[]>("/api/portfolios", 30);
  return list?.map((p) => p.slug) ?? [];
}
