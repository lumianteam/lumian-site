import type { Metadata } from "next";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import ContactPage from "@/components/redesign/contact/ContactPage";
import { ORG_ID, absoluteUrl, breadcrumbJsonLd, jsonLdHtml, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "تماس با ما | مشاوره و سفارش طراحی سایت",
  description:
    "با سودو استودیو در تماس باشید: تلفن، تلگرام یا ایمیل — یا چند خط درباره‌ی پروژه‌تان بنویسید تا برای طراحی سایت یا نرم‌افزارتان مشاوره بگیرید.",
  path: "/contact",
});

/* structured data: the contact page of the studio (the studio itself is
   described once, in the root layout) */
const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: absoluteUrl("/contact"),
    name: "تماس با سودو استودیو",
    inLanguage: "fa-IR",
    about: { "@id": ORG_ID },
  },
  breadcrumbJsonLd([
    { name: "سودو استودیو", path: "/" },
    { name: "تماس با ما", path: "/contact" },
  ]),
];

export default function ContactRoute() {
  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      <main>
        <ContactPage />
      </main>
    </LanguageProvider>
  );
}
