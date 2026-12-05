"use client";

import { useLang } from "@/i18n/LanguageProvider";
import ResizableNavbar from "@/components/nav/ResizableNavbar";
import SiteFooter from "@/components/layout/SiteFooter";
import AmbientBackground from "@/components/ui/AmbientBackground";
import ProjectDetail from "@/components/work/ProjectDetail";
import FaProjectDetail from "@/components/fa/FaProjectDetail";
import type { PortfolioProject } from "@/data/portfolio";

/** English keeps the original case study; فارسی gets the Persian-design page. */
export default function ProjectView({ project }: { project: PortfolioProject }) {
  const { lang } = useLang();
  if (lang === "fa") return <FaProjectDetail project={project} />;
  return (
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
  );
}
