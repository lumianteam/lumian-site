import type { Metadata } from "next";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import ResizableNavbar from "@/components/nav/ResizableNavbar";
import WorksIndex from "@/components/work/WorksIndex";
import SiteFooter from "@/components/layout/SiteFooter";
import AmbientBackground from "@/components/ui/AmbientBackground";
import { ProjectsProvider } from "@/data/ProjectsContext";
import { fetchProjects } from "@/lib/api";

export const metadata: Metadata = {
  title: "Work — sudo studio",
  description:
    "Selected products, platforms, and data systems engineered by sudo studio.",
};

export default async function WorksPage() {
  const projects = await fetchProjects();
  return (
    <LanguageProvider>
      <ProjectsProvider projects={projects}>
        <div className="relative min-h-screen bg-background text-foreground">
          <AmbientBackground />
          <ResizableNavbar />
          <main className="relative z-[2]">
            <WorksIndex />
          </main>
          <div className="relative z-[2]">
            <SiteFooter />
          </div>
        </div>
      </ProjectsProvider>
    </LanguageProvider>
  );
}
