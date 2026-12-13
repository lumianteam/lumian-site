import type { Metadata } from "next";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import WorksOrbit from "@/components/redesign/WorksOrbit";
import ProjectsIndex from "@/components/redesign/projects/ProjectsIndex";
import SiteFooter from "@/components/redesign/SiteFooter";
import RemoteProjects from "@/components/redesign/RemoteProjects";
import JsonLd from "@/components/seo/JsonLd";
import { portfolioProjects } from "@/data/portfolio";
import { applyRemoteProjects, fetchRemoteProjects } from "@/data/remote";
import { apiSafe } from "@/lib/api";
import { DEFAULT_OG_IMAGE, ORG_ID, WEBSITE_ID, abs, breadcrumbLd, graph } from "@/lib/seo";

/* projects added from the panel show up within half a minute */
export const revalidate = 30;

const TITLE = "نمونه‌کارهای طراحی سایت و برنامه‌نویسی";
const DESCRIPTION =
  "نمونه‌کارهای سودو استودیو: طراحی سایت، فروشگاه اینترنتی، پلتفرم‌های آنلاین، پنل مدیریت و ربات — پروژه‌هایی که از طراحی تا انتشار ساخته‌ایم.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/works" },
  openGraph: { url: "/works", type: "website", locale: "fa_IR", title: TITLE, description: DESCRIPTION, images: [DEFAULT_OG_IMAGE] },
};

export default async function WorksPage() {
  const [remote, orbit] = await Promise.all([fetchRemoteProjects(), apiSafe<{ slugs: string[] | null }>("/api/settings/works-orbit", 30)]);
  applyRemoteProjects(remote);

  /* the portfolio as a list of creative works, plus the breadcrumb */
  const jsonLd = graph(
    {
      "@type": "CollectionPage",
      "@id": abs("/works#webpage"),
      url: abs("/works"),
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "fa-IR",
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORG_ID },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: portfolioProjects.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: abs(`/works/${p.slug}`),
          name: p.name.fa,
        })),
      },
    },
    breadcrumbLd([
      ["خانه", "/"],
      ["نمونه‌کارها", "/works"],
    ]),
  );

  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <JsonLd data={jsonLd} />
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
