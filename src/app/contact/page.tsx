import type { Metadata } from "next";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import ContactPage from "@/components/redesign/contact/ContactPage";
import JsonLd from "@/components/seo/JsonLd";
import { DEFAULT_OG_IMAGE, ORG_ID, WEBSITE_ID, abs, breadcrumbLd, graph } from "@/lib/seo";

const TITLE = "تماس با ما و ثبت سفارش طراحی سایت";
const DESCRIPTION =
  "برای سفارش طراحی سایت، فروشگاه اینترنتی یا نرم‌افزار اختصاصی با سودو استودیو تماس بگیرید: تلفن، تلگرام یا ایمیل — یا چند خط درباره‌ی پروژه‌تان بنویسید.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/contact" },
  openGraph: { url: "/contact", type: "website", locale: "fa_IR", title: TITLE, description: DESCRIPTION, images: [DEFAULT_OG_IMAGE] },
};

export default function ContactRoute() {
  /* the contact page points at the studio (its phone, email and socials live
     on the Organization in the root layout) */
  const jsonLd = graph(
    {
      "@type": "ContactPage",
      "@id": abs("/contact#webpage"),
      url: abs("/contact"),
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "fa-IR",
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORG_ID },
    },
    breadcrumbLd([
      ["خانه", "/"],
      ["تماس با ما", "/contact"],
    ]),
  );
  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <JsonLd data={jsonLd} />
      <main>
        <ContactPage />
      </main>
    </LanguageProvider>
  );
}
