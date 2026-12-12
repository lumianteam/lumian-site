import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import ProjectGravity from "@/components/redesign/project/ProjectGravity";
import { getPortfolioProject, portfolioProjects } from "@/data/portfolio";
import { projectKit } from "@/data/projectMedia";
import { ORG_ID, absoluteUrl, breadcrumbJsonLd, clip, jsonLdHtml, pageMeta } from "@/lib/seo";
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
  return pageMeta({
    title: `${project.name.fa} (${project.name.en}) | نمونه‌کار طراحی سایت`,
    description: clip(project.summary.fa),
    path: `/works/${slug}`,
    type: "article",
    images: [{ url: hero.src, width: hero.w, height: hero.h, alt: project.cover.alt.fa }],
  });
}

export default async function ProjectRoute({ params }: ProjectPageProps) {
  const { slug } = await params;
  const remote = await withRemote();
  const project = getPortfolioProject(slug);
  if (!project) notFound();

  /* structured data so search engines read each project as a creative work */
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: project.name.en,
      alternateName: project.name.fa,
      headline: project.name.fa,
      description: project.summary.fa,
      inLanguage: "fa-IR",
      url: absoluteUrl(`/works/${slug}`),
      image: absoluteUrl(projectKit(slug)!.hero.src),
      genre: project.category.en,
      creator: { "@id": ORG_ID },
      ...(project.url ? { sameAs: project.url } : {}),
    },
    breadcrumbJsonLd([
      { name: "سودو استودیو", path: "/" },
      { name: "نمونه‌کارها", path: "/works" },
      { name: project.name.fa, path: `/works/${slug}` },
    ]),
  ];

  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <RemoteProjects projects={remote} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      <ProjectGravity slug={slug} />
    </LanguageProvider>
  );
}
