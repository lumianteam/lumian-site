import type { Metadata } from "next";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import TeamPage from "@/components/redesign/team/TeamPage";
import { breadcrumbJsonLd, jsonLdHtml, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "تیم ما | طراحان و برنامه‌نویسان",
  description:
    "با تیم سودو استودیو آشنا شوید: طراحان و برنامه‌نویسان باتجربه‌ای که خودشان پروژه‌ی شما را طراحی و اجرا می‌کنند — همان کسانی که با آن‌ها حرف می‌زنید.",
  path: "/team",
});

const crumbs = breadcrumbJsonLd([
  { name: "سودو استودیو", path: "/" },
  { name: "تیم", path: "/team" },
]);

export default function TeamRoute() {
  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(crumbs) }} />
      <main>
        <TeamPage />
      </main>
    </LanguageProvider>
  );
}
