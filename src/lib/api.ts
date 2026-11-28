import {
  getPortfolioProject,
  portfolioProjects,
  type PortfolioProject,
} from "@/data/portfolio";

/* ---------------------------------------------------------------------------
   Server-side reads from the FastAPI backend. Results are cached for a short
   while (so edits in the admin panel show up within REVALIDATE seconds) and
   fall back to the bundled static portfolio if the API can't be reached.
--------------------------------------------------------------------------- */

export const BACKEND_URL = (
  process.env.BACKEND_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

const REVALIDATE = 30;

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND_URL}${path}`, {
      next: { revalidate: REVALIDATE, tags: ["projects"] },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchProjects(): Promise<PortfolioProject[]> {
  const data = await get<PortfolioProject[]>("/api/projects");
  return data && data.length ? data : portfolioProjects;
}

export async function fetchProject(
  slug: string,
): Promise<PortfolioProject | undefined> {
  const all = await get<PortfolioProject[]>("/api/projects");
  if (all) return all.find((p) => p.slug === slug);
  return getPortfolioProject(slug);
}
