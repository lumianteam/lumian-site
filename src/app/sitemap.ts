import type { MetadataRoute } from "next";
import { portfolioProjects } from "@/data/portfolio";
import { portfolioSlugs } from "@/data/portfolios";
import { projectKit } from "@/data/projectMedia";
import { applyRemoteProjects, fetchRemoteProjects, remotePortfolios } from "@/data/remote";
import { SERVICES } from "@/data/services";
import { SERVICES_UPDATED } from "@/data/serviceContent";
import { abs } from "@/lib/seo";

/* Every public page: the fixed ones, the services, each project (built-in +
   added from the panel) and each team member's portfolio. Rebuilt hourly.
   /login stays out.
   `lastModified` only appears where the date is real (panel content has one,
   the service pages carry their own): Google stops trusting the field on
   sites that always say "just now". */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [remote, team] = await Promise.all([fetchRemoteProjects(), remotePortfolios()]);
  applyRemoteProjects(remote);
  const projectDate = new Map(remote?.map((p) => [p.slug, p.updated_at]));
  const teamDate = new Map(team.map((p) => [p.slug, p.updated_at]));
  const changed = (date?: string) => (date ? { lastModified: new Date(date) } : {});

  return [
    { url: abs("/"), changeFrequency: "weekly", priority: 1 },
    { url: abs("/services"), ...changed(SERVICES_UPDATED), changeFrequency: "monthly", priority: 0.9 },
    ...SERVICES.map((s) => ({ url: abs(`/services/${s.slug}`), ...changed(SERVICES_UPDATED), changeFrequency: "monthly" as const, priority: 0.9 })),
    { url: abs("/works"), changeFrequency: "weekly", priority: 0.8 },
    { url: abs("/contact"), changeFrequency: "yearly", priority: 0.7 },
    { url: abs("/team"), changeFrequency: "monthly", priority: 0.6 },
    ...portfolioProjects.map((p) => {
      const hero = projectKit(p.slug)?.hero.src;
      return {
        url: abs(`/works/${p.slug}`),
        ...changed(projectDate.get(p.slug)),
        changeFrequency: "monthly" as const,
        priority: 0.7,
        ...(hero ? { images: [abs(hero)] } : {}),
      };
    }),
    ...[...new Set([...portfolioSlugs(), ...teamDate.keys()])].map((slug) => ({
      url: abs(`/team/${slug}`),
      ...changed(teamDate.get(slug)),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
