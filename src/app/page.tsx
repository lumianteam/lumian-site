import type { Metadata } from "next";
import RedesignHome from "@/components/redesign/RedesignHome";
import JsonLd from "@/components/seo/JsonLd";
import { HOME_FAQ } from "@/components/redesign/faqData";
import { ORG_ID, SITE_DESCRIPTION, SITE_TITLE, SITE_URL, WEBSITE_ID, graph } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  alternates: { canonical: "/" },
  openGraph: { url: "/", type: "website", locale: "fa_IR", title: SITE_TITLE, description: SITE_DESCRIPTION },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={graph(
          {
            "@type": "WebPage",
            "@id": `${SITE_URL}/#webpage`,
            url: SITE_URL,
            name: SITE_TITLE,
            description: SITE_DESCRIPTION,
            inLanguage: "fa-IR",
            isPartOf: { "@id": WEBSITE_ID },
            about: { "@id": ORG_ID },
          },
          {
            "@type": "FAQPage",
            "@id": `${SITE_URL}/#faq`,
            inLanguage: "fa-IR",
            mainEntity: HOME_FAQ.fa.map((q) => ({
              "@type": "Question",
              name: q.q,
              acceptedAnswer: { "@type": "Answer", text: q.a },
            })),
          },
        )}
      />
      <RedesignHome />
    </>
  );
}
