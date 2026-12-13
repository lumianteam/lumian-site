import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import ProjectGravity from "@/components/redesign/project/ProjectGravity";
import { getPortfolioProject, portfolioProjects } from "@/data/portfolio";
import { projectKit } from "@/data/projectMedia";
import { ORG_ID, SITE_NAME, SITE_NAME_FA, WEBSITE_ID, abs, breadcrumbLd, graph } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import RemoteProjects from "@/components/redesign/RemoteProjects";
import { applyRemoteProjects, fetchRemoteProjects } from "@/data/remote";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

/* built-in projects are pre-rendered; ones added from the panel are
   rendered on first visit and refreshed every 30 seconds */
export const dynamicParams = true;
export const revalidate = 30;

async function withRemote() {
  const remote = await fetchRemoteProjects();
  applyRemoteProjects(remote);
  return remote;
}

export function generateStaticParams() {
  return portfolioProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  await withRemote();
  const kit = projectKit(slug);
  if (!kit) return {};
  const { project, hero } = kit;
  const title = `${project.name.fa} (${project.name.en}) — نمونه‌کار ${project.category.fa}`;
  return {
    title,
    description: project.summary.fa,
    alternates: { canonical: `/works/${slug}` },
    openGraph: {
      type: "article",
      url: `/works/${slug}`,
      title: `${project.name.fa} — ${SITE_NAME_FA}`,
      description: project.summary.fa,
      images: [{ url: hero.src, width: hero.w, height: hero.h, alt: project.cover.alt.fa }],
      locale: "fa_IR",
      alternateLocale: ["en_US"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name.en} — ${SITE_NAME}`,
      description: project.summary.en,
      images: [hero.src],
    },
  };
}

export default async function ProjectRoute({ params }: ProjectPageProps) {
  const { slug } = await params;
  const remote = await withRemote();
  const project = getPortfolioProject(slug);
  if (!project) notFound();

  /* structured data so search engines read each project as a creative work
     by the studio, inside the portfolio */
  const hero = projectKit(slug)?.hero.src;
  const jsonLd = graph(
    {
      "@type": "CreativeWork",
      "@id": abs(`/works/${slug}#work`),
      name: project.name.fa,
      alternateName: project.name.en,
      headline: `${project.name.fa} — ${project.category.fa}`,
      description: project.summary.fa,
      abstract: project.summary.en,
      inLanguage: "fa-IR",
      url: abs(`/works/${slug}`),
      ...(hero ? { image: abs(hero) } : {}),
      genre: project.category.fa,
      keywords: project.services.map((s) => s.fa).filter(Boolean).join("، "),
      creator: { "@id": ORG_ID },
      isPartOf: { "@id": WEBSITE_ID },
      ...(project.url ? { sameAs: project.url } : {}),
    },
    breadcrumbLd([
      ["خانه", "/"],
      ["نمونه‌کارها", "/works"],
      [project.name.fa, `/works/${slug}`],
    ]),
  );

  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <RemoteProjects projects={remote} />
      <JsonLd data={jsonLd} />
      <ProjectGravity slug={slug} />
    </LanguageProvider>
  );
}
