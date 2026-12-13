import type { Metadata } from "next";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import TeamPage from "@/components/redesign/team/TeamPage";
import JsonLd from "@/components/seo/JsonLd";
import { TEAM } from "@/data/teamMembers";
import { portfolioHref } from "@/data/portfolios";
import { DEFAULT_OG_IMAGE, ORG_ID, WEBSITE_ID, abs, breadcrumbLd, graph } from "@/lib/seo";

const TITLE = "تیم طراحی و توسعه";
const DESCRIPTION =
  "با تیم سودو استودیو آشنا شوید؛ طراحان UI/UX، برنامه‌نویسان فرانت‌اند و بک‌اند و طراحان گرافیک که پروژه‌ی شما را از ایده تا انتشار می‌سازند — با ارتباط مستقیم و بدون واسطه.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/team" },
  openGraph: { url: "/team", type: "website", locale: "fa_IR", title: TITLE, description: DESCRIPTION, images: [DEFAULT_OG_IMAGE] },
};

export default function TeamRoute() {
  const jsonLd = graph(
    {
      "@type": "AboutPage",
      "@id": abs("/team#webpage"),
      url: abs("/team"),
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "fa-IR",
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORG_ID },
      mentions: TEAM.map((m) => {
        const href = portfolioHref(m.id);
        return {
          "@type": "Person",
          name: m.name.en,
          alternateName: m.name.fa,
          jobTitle: m.role.en,
          worksFor: { "@id": ORG_ID },
          ...(href ? { url: abs(href) } : {}),
        };
      }),
    },
    breadcrumbLd([
      ["خانه", "/"],
      ["تیم", "/team"],
    ]),
  );

  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <JsonLd data={jsonLd} />
      <main>
        <TeamPage />
      </main>
    </LanguageProvider>
  );
}
