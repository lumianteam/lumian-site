import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import ResizableNavbar from "@/components/nav/ResizableNavbar";
import SiteFooter from "@/components/layout/SiteFooter";
import ProjectDetail from "@/components/work/ProjectDetail";
import AmbientBackground from "@/components/ui/AmbientBackground";
import { getPortfolioProject, portfolioProjects } from "@/data/portfolio";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return portfolioProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getPortfolioProject(slug);

  if (!project) return {};

  return {
    title: `${project.name.fa} — نمونه‌کار سودو استودیو`,
    description: project.summary.fa,
    openGraph: {
      title: `${project.name.fa} — sudo studio`,
      description: project.summary.fa,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getPortfolioProject(slug);

  if (!project) notFound();

  return (
    <LanguageProvider>
      <div className="relative min-h-screen bg-background text-foreground">
        <AmbientBackground />
        <ResizableNavbar />
        <div className="relative z-[2]">
          <ProjectDetail project={project} />
        </div>
        <div className="relative z-[2]">
          <SiteFooter />
        </div>
      </div>
    </LanguageProvider>
  );
}
