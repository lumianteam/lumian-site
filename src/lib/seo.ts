/* Everything search engines and link previews read about the studio, in one
   place. The live address comes from NEXT_PUBLIC_SITE_URL so canonical
   links, the sitemap and structured data always point at the real domain. */
import type { Metadata } from "next";
import { CONTACT } from "@/data/contact";

export const SITE_NAME = "sudo studio";
export const SITE_NAME_FA = "سودو استودیو";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://sudostudio.ir").replace(/\/$/, "");

/** the home page title (other pages use "<page> — sudo studio") */
export const SITE_TITLE = "سودو استودیو | طراحی سایت، فروشگاه اینترنتی و نرم‌افزار اختصاصی";
export const SITE_DESCRIPTION =
  "سودو استودیو (sudo studio) طراحی و برنامه‌نویسی سایت، فروشگاه اینترنتی، پنل مدیریت، اپلیکیشن و ابزارهای اتوماسیون را از ایده تا اجرا انجام می‌دهد — با یک تیم کوچک و باتجربه.";
export const SITE_DESCRIPTION_EN =
  "sudo studio designs and builds websites, online stores, admin panels, and automation tools — end to end, by one small senior team.";
export const SITE_KEYWORDS = [
  "طراحی سایت",
  "طراحی وب سایت",
  "برنامه نویسی سایت",
  "طراحی فروشگاه اینترنتی",
  "طراحی سایت اختصاصی",
  "طراحی اپلیکیشن",
  "پنل مدیریت",
  "سئو",
  "سودو استودیو",
  "sudo studio",
  "web design",
  "web development",
];

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** a site path → its full address */
export const absoluteUrl = (path = "/") => new URL(path, SITE_URL).href;

/** the studio itself — rendered once, in the root layout */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: SITE_NAME,
        alternateName: SITE_NAME_FA,
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: absoluteUrl("/icon.png"), width: 512, height: 512 },
        image: absoluteUrl("/opengraph-image"),
        description: SITE_DESCRIPTION,
        email: CONTACT.email,
        telephone: CONTACT.phone.tel,
        sameAs: [CONTACT.telegram.url, CONTACT.linkedin],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: CONTACT.email,
          telephone: CONTACT.phone.tel,
          areaServed: "IR",
          availableLanguage: ["fa", "en"],
        },
        knowsAbout: ["Web design", "Web development", "E-commerce", "UI/UX design", "Automation", "SEO"],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        alternateName: SITE_NAME_FA,
        url: SITE_URL,
        inLanguage: "fa-IR",
        publisher: { "@id": ORG_ID },
      },
    ],
  };
}

/** "Home › Section › Page" trail for search results */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

/** JSON for a <script type="application/ld+json">, safe to inline */
export const jsonLdHtml = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

/** app/opengraph-image.tsx — the preview for pages without a picture of their own */
export const DEFAULT_SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "sudo studio — Web Design & Development" };

/** a description cut to what search results show (~160 characters) */
export function clip(text: string, max = 160) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : cut.length)}…`;
}

type PageMetaInput = {
  /** shown as "<title> — sudo studio" in the tab; set `absolute` to skip the suffix */
  title: string;
  absolute?: boolean;
  description: string;
  path: string;
  type?: "website" | "article" | "profile";
  images?: { url: string; width?: number; height?: number; alt?: string }[];
};

/** canonical link + full Open Graph / Twitter tags for one page. (A page's
    openGraph replaces the layout's as a whole, so it's rebuilt here.) */
export function pageMeta({ title, absolute, description, path, type = "website", images = [DEFAULT_SHARE_IMAGE] }: PageMetaInput): Metadata {
  const full = absolute ? title : `${title} — ${SITE_NAME}`;
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: `${SITE_NAME_FA} | ${SITE_NAME}`,
      locale: "fa_IR",
      alternateLocale: ["en_US"],
      title: full,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: full,
      description,
      images: images.map((i) => i.url),
    },
  };
}
