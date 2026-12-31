import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import ServicesHub from "@/components/redesign/services/ServicesHub";
import { SERVICES } from "@/data/services";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { DEFAULT_OG_IMAGE, ORG_ID, WEBSITE_ID, abs, breadcrumbLd, graph } from "@/lib/seo";

const TITLE = "خدمات طراحی سایت و برنامه‌نویسی";
const DESCRIPTION =
  "همه‌ی خدمات سودو استودیو در یک نگاه: طراحی سایت شرکتی و فروشگاهی، برنامه‌نویسی وب و نرم‌افزار اختصاصی، پنل مدیریت، ربات تلگرام، سئو و پشتیبانی سایت.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/services" },
  openGraph: { url: "/services", type: "website", locale: "fa_IR", title: TITLE, description: DESCRIPTION, images: [DEFAULT_OG_IMAGE] },
};

export default function ServicesRoute() {
  const jsonLd = graph(
    {
      "@type": "CollectionPage",
      "@id": abs("/services#webpage"),
      url: abs("/services"),
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "fa-IR",
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORG_ID },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: SERVICES.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/services/${s.slug}`), name: s.name.fa })),
      },
    },
    breadcrumbLd([
      ["خانه", "/"],
      ["خدمات", "/services"],
    ]),
  );
  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <JsonLd data={jsonLd} />
      <ServicesHub />
    </LanguageProvider>
  );
}
