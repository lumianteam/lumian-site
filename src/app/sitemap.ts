import type { MetadataRoute } from "next";
import { portfolioProjects } from "@/data/portfolio";
import { portfolioSlugs } from "@/data/portfolios";
import { projectKit } from "@/data/projectMedia";
import { applyRemoteProjects, fetchRemoteProjects, remotePortfolioSlugs } from "@/data/remote";
import { abs } from "@/lib/seo";

/* Every public page: the fixed ones, each project (built-in + added from the
   panel) and each team member's portfolio. Rebuilt hourly. /login stays out. */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [remote, remoteTeam] = await Promise.all([fetchRemoteProjects(), remotePortfolioSlugs()]);
  applyRemoteProjects(remote);
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: abs("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: abs("/works"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: abs("/contact"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: abs("/team"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];

  const projects: MetadataRoute.Sitemap = portfolioProjects.map((p) => {
    const hero = projectKit(p.slug)?.hero.src;
    return {
      url: abs(`/works/${p.slug}`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
      ...(hero ? { images: [abs(hero)] } : {}),
    };
  });

  const team: MetadataRoute.Sitemap = [...new Set([...portfolioSlugs(), ...remoteTeam])].map((slug) => ({
    url: abs(`/team/${slug}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...pages, ...projects, ...team];
}
