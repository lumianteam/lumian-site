import type { Metadata } from "next";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import WorksOrbit from "@/components/redesign/WorksOrbit";
import ProjectsShowcase from "@/components/redesign/projects/ProjectsShowcase";
import SiteFooter from "@/components/redesign/SiteFooter";
import RemoteProjects from "@/components/redesign/RemoteProjects";
import { fetchRemoteProjects } from "@/data/remote";

/* projects added from the panel show up within half a minute */
export const revalidate = 30;

export const metadata: Metadata = {
  title: "Work — sudo studio",
  description:
    "Selected products, platforms, and data systems engineered by sudo studio.",
};

export default async function WorksPage() {
  const remote = await fetchRemoteProjects();
  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <RemoteProjects projects={remote} />
      <main>
        <WorksOrbit />
        {/* every project, in the same drifting row as the project pages */}
        <ProjectsShowcase variant="all" />
      </main>
      <SiteFooter />
    </LanguageProvider>
  );
}
