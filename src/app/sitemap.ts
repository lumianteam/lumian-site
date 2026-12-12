import type { MetadataRoute } from "next";
import { portfolioProjects } from "@/data/portfolio";
import { portfolioSlugs } from "@/data/portfolios";
import { projectKit } from "@/data/projectMedia";
import { applyRemoteProjects, fetchRemoteProjects } from "@/data/remote";
import { apiSafe } from "@/lib/api";
import { absoluteUrl } from "@/lib/seo";

/* rebuilt every hour so projects and portfolios added from the panel show up */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [remote, people] = await Promise.all([
    fetchRemoteProjects(),
    apiSafe<{ slug: string }[]>("/api/portfolios", 3600),
  ]);
  applyRemoteProjects(remote);
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/works"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/contact"), lastModified: now, changeFrequency: "yearly", priority: 0.8 },
    { url: absoluteUrl("/team"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];

  const works: MetadataRoute.Sitemap = portfolioProjects.map((p) => {
    const hero = projectKit(p.slug)?.hero.src;
    return {
      url: absoluteUrl(`/works/${p.slug}`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
      ...(hero ? { images: [absoluteUrl(hero)] } : {}),
    };
  });

  const team = [...new Set([...portfolioSlugs(), ...(people ?? []).map((p) => p.slug)])].map(
    (slug): MetadataRoute.Sitemap[number] => ({
      url: absoluteUrl(`/team/${slug}`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    }),
  );

  return [...pages, ...works, ...team];
}
