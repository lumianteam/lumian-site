import type { Metadata } from "next";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import WorksOrbit from "@/components/redesign/WorksOrbit";
import ProjectsIndex from "@/components/redesign/projects/ProjectsIndex";
import SiteFooter from "@/components/redesign/SiteFooter";
import RemoteProjects from "@/components/redesign/RemoteProjects";
import { fetchRemoteProjects } from "@/data/remote";
import { apiSafe } from "@/lib/api";

/* projects added from the panel show up within half a minute */
export const revalidate = 30;

export const metadata: Metadata = {
  title: "Work — sudo studio",
  description:
    "Selected products, platforms, and data systems engineered by sudo studio.",
};

export default async function WorksPage() {
  const [remote, orbit] = await Promise.all([fetchRemoteProjects(), apiSafe<{ slugs: string[] | null }>("/api/settings/works-orbit", 30)]);
  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <RemoteProjects projects={remote} />
      <main>
        <WorksOrbit slugs={orbit?.slugs} />
        {/* every project as a list — stays tidy however many there are */}
        <ProjectsIndex />
      </main>
      <SiteFooter />
    </LanguageProvider>
  );
}
