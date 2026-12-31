/* Everything search engines read about the site, in one place: names,
   address, keywords, and the structured-data (JSON-LD) builders every page
   shares. The production address is https://sudostudio.ir (see deploy/);
   NEXT_PUBLIC_SITE_URL overrides it for staging. */
import { CONTACT } from "@/data/contact";
import { SERVICES } from "@/data/services";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://sudostudio.ir").replace(/\/$/, "");

export const SITE_NAME = "sudo studio";
export const SITE_NAME_FA = "سودو استودیو";

/* the homepage title. It leads with the phrase for "who does this" (the
   team); each service page leads with its own phrase */
export const SITE_TITLE = "تیم طراحی سایت و برنامه‌نویسی | سودو استودیو";
export const SITE_TITLE_EN = "sudo studio | Web Design & Development Studio";

export const SITE_DESCRIPTION =
  "سودو استودیو تیم طراحی سایت و برنامه‌نویسی است: ساخت وبسایت شرکتی و فروشگاهی، وب‌اپلیکیشن، پنل مدیریت و ربات تلگرام، با کد اختصاصی و پشتیبانی مستقیم.";
export const SITE_DESCRIPTION_EN =
  "sudo studio designs and builds websites, online stores, admin panels, bots and automation tools — fast, responsive and SEO-ready, by one small senior team.";

/* Google ignores this tag; a few smaller engines still read it. The words
   that matter are in the titles, headings and text of the pages. */
export const SITE_KEYWORDS = [
  "طراحی سایت",
  "طراحی وبسایت",
  "طراحی وب سایت",
  "ساخت وبسایت",
  "ساخت سایت",
  "برنامه نویسی",
  "برنامه نویسی وبسایت",
  "برنامه نویسی سایت",
  "برنامه نویسی وب",
  "شرکت طراحی سایت",
  "تیم برنامه نویسی",
  "سفارش طراحی سایت",
  "سفارش برنامه نویسی",
  "طراحی سایت شرکتی",
  "طراحی فروشگاه اینترنتی",
  "طراحی سایت فروشگاهی",
  "نرم افزار اختصاصی",
  "طراحی وب اپلیکیشن",
  "طراحی پنل مدیریت",
  "طراحی UI/UX",
  "ساخت ربات تلگرام",
  "سئو سایت",
  "پشتیبانی سایت",
  "هزینه طراحی سایت",
  "سودو استودیو",
  "sudo studio",
  "web design",
  "web development",
];
/* the generated share card (app/opengraph-image.tsx); pages that set their
   own openGraph must list it again, or they lose it */
export const DEFAULT_OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "sudo studio — Web Design & Development" };

export const LOGO_URL = `${SITE_URL}/images/logo/sudo-black.png`;
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const abs = (path: string) => (/^https?:\/\//.test(path) ? path : new URL(path, SITE_URL).href);

/** JSON for a <script type="application/ld+json">, with `<` escaped so
    content from the panel can never close the tag early */
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

/** page titles built from panel content — shared by the pages and by the
    panel's Google preview, so what the editor sees is what gets published */
type Bi = { fa: string; en: string };
const both = (n: Bi) => (n.fa && n.en ? `${n.fa} (${n.en})` : n.fa || n.en);
export const projectTitle = (name: Bi, category: Bi) => {
  const field = category.fa.split("·")[0].trim();
  return both(name) && `${both(name)}، نمونه‌کار${field ? ` ${field}` : ""}`;
};
export const memberTitle = (name: Bi, role: Bi) => {
  const job = role.fa.split("·")[0].trim();
  return both(name) && `${both(name)}${job ? `، ${job}` : ""}`;
};

/** the studio itself — referenced by @id from every other page's schema */
/** a meta description: whole words, about as long as a result page shows */
export const metaText = (text: string, max = 155) => {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, t.lastIndexOf(" ", max - 1)).replace(/[،؛:.,]+$/, "")}…`;
};

export function organizationLd() {
  return {
    "@type": ["Organization", "ProfessionalService"],
    "@id": ORG_ID,
    name: SITE_NAME,
    alternateName: SITE_NAME_FA,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: LOGO_URL },
    image: LOGO_URL,
    description: SITE_DESCRIPTION,
    email: CONTACT.email,
    telephone: CONTACT.phone.tel,
    areaServed: { "@type": "Country", name: "Iran" },
    knowsLanguage: ["fa", "en"],
    sameAs: [CONTACT.telegram.url, CONTACT.linkedin],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: CONTACT.email,
      telephone: CONTACT.phone.tel,
      availableLanguage: ["Persian", "English"],
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "خدمات سودو استودیو",
      itemListElement: SERVICES.filter((s) => s.slug !== "website-cost").map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", "@id": abs(`/services/${s.slug}#service`), name: s.name.fa, alternateName: s.name.en, url: abs(`/services/${s.slug}`) },
      })),
    },
  };
}

export function websiteLd() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: SITE_NAME_FA,
    alternateName: SITE_NAME,
    description: SITE_DESCRIPTION,
    inLanguage: "fa-IR",
    publisher: { "@id": ORG_ID },
  };
}

/** breadcrumb trail: [["خانه", "/"], ["نمونه‌کارها", "/works"], …] */
export function breadcrumbLd(trail: [name: string, path: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
  };
}

/** questions and answers that are visible on the page, word for word */
export const faqLd = (path: string, list: { q: string; a: string }[]) => ({
  "@type": "FAQPage",
  "@id": abs(`${path}#faq`),
  inLanguage: "fa-IR",
  mainEntity: list.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
});
/** wrap one or more nodes in a single @graph document */
export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });
