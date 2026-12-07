import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import ProjectGravity from "@/components/redesign/project/ProjectGravity";
import { getPortfolioProject, portfolioProjects } from "@/data/portfolio";
import { projectKit } from "@/data/projectMedia";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return portfolioProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const kit = projectKit(slug);
  if (!kit) return {};
  const { project, hero } = kit;
  const title = `${project.name.fa} (${project.name.en}) — نمونه‌کار ${SITE_NAME}`;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description: project.summary.fa,
    alternates: { canonical: `/works/${slug}` },
    openGraph: {
      type: "article",
      url: `/works/${slug}`,
      title: `${project.name.fa} — ${SITE_NAME}`,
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
  const project = getPortfolioProject(slug);
  if (!project) notFound();

  /* structured data so search engines read each project as a creative work */
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name.en,
    alternateName: project.name.fa,
    description: project.summary.en,
    url: `${SITE_URL}/works/${slug}`,
    image: `${SITE_URL}${projectKit(slug)!.hero.src}`,
    genre: project.category.en,
    creator: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    ...(project.url ? { sameAs: project.url } : {}),
  };

  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProjectGravity slug={slug} />
    </LanguageProvider>
  );
}
