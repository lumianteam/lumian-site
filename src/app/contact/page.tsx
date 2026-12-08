import type { Metadata } from "next";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import ContactPage from "@/components/redesign/contact/ContactPage";
import { CONTACT } from "@/data/contact";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `تماس با ما — ${SITE_NAME}`,
  description: "با سودو استودیو در تماس باشید: تلفن، تلگرام یا ایمیل — یا چند خط درباره‌ی پروژه‌تان بنویسید.",
  alternates: { canonical: "/contact" },
};

export default function ContactRoute() {
  /* structured data: how to reach the studio */
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    email: CONTACT.email,
    telephone: CONTACT.phone.tel,
    sameAs: [CONTACT.telegram.url, CONTACT.linkedin],
    contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: CONTACT.email, telephone: CONTACT.phone.tel, availableLanguage: ["fa", "en"] },
  };
  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main>
        <ContactPage />
      </main>
    </LanguageProvider>
  );
}
