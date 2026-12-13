/* Everything search engines read about the site, in one place: names,
   address, keywords, and the structured-data (JSON-LD) builders every page
   shares. The production address is https://sudostudio.ir (see deploy/);
   NEXT_PUBLIC_SITE_URL overrides it for staging. */
import { CONTACT } from "@/data/contact";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://sudostudio.ir").replace(/\/$/, "");

export const SITE_NAME = "sudo studio";
export const SITE_NAME_FA = "سودو استودیو";

/* the homepage title — leads with the phrases people search for */
export const SITE_TITLE = "سودو استودیو | طراحی سایت، فروشگاه اینترنتی و برنامه‌نویسی اختصاصی";
export const SITE_TITLE_EN = "sudo studio | Web Design & Development Studio";

export const SITE_DESCRIPTION =
  "سودو استودیو؛ طراحی سایت حرفه‌ای، طراحی فروشگاه اینترنتی، طراحی UI/UX، برنامه‌نویسی وب و بک‌اند، پنل مدیریت، ربات و اتوماسیون — سریع، واکنش‌گرا و سئو‌شده، با ارتباط مستقیم با تیم توسعه.";
export const SITE_DESCRIPTION_EN =
  "sudo studio designs and builds websites, online stores, admin panels, bots and automation tools — fast, responsive and SEO-ready, by one small senior team.";

export const SITE_KEYWORDS = [
  "طراحی سایت",
  "طراحی وب سایت",
  "طراحی سایت حرفه ای",
  "طراحی سایت شرکتی",
  "طراحی فروشگاه اینترنتی",
  "شرکت طراحی سایت",
  "برنامه نویسی وب",
  "توسعه نرم افزار",
  "طراحی رابط کاربری",
  "طراحی UI/UX",
  "طراحی پنل مدیریت",
  "ساخت ربات تلگرام",
  "اتوماسیون کسب و کار",
  "سئو سایت",
  "سودو استودیو",
  "sudo studio",
  "web design",
  "web development",
];

/* the generated share card (app/opengraph-image.tsx); pages that set their
   own openGraph must list it again, or they lose it */
export const DEFAULT_OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "sudo studio — Web Design & Development" };

export const LOGO_URL =`${SITE_URL}/images/logo/sudo-black.png`;
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const abs = (path: string) => (/^https?:\/\//.test(path) ? path : new URL(path, SITE_URL).href);

/** JSON for a <script type="application/ld+json">, with `<` escaped so
    content from the panel can never close the tag early */
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

/* the services the studio sells — shared by the home page schema and its FAQ */
export const SERVICES = [
  { fa: "طراحی سایت شرکتی و فروشگاه اینترنتی", en: "Website & online store design" },
  { fa: "طراحی رابط و تجربه‌ی کاربری (UI/UX)", en: "UI/UX design" },
  { fa: "برنامه‌نویسی فرانت‌اند و بک‌اند", en: "Front-end & back-end development" },
  { fa: "طراحی پنل مدیریت و داشبورد", en: "Admin panels & dashboards" },
  { fa: "ساخت ربات و اتوماسیون", en: "Bots & automation" },
  { fa: "طراحی برند و گرافیک", en: "Brand & graphic design" },
] as const;

/** the studio itself — referenced by @id from every other page's schema */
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
      itemListElement: SERVICES.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.fa, alternateName: s.en, provider: { "@id": ORG_ID } },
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

/** wrap one or more nodes in a single @graph document */
export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });
