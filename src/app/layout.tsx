import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import InlineScript from "@/components/theme/InlineScript";
import SiteLoader from "@/components/loader/SiteLoader";
import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_NAME_FA,
  SITE_TITLE,
  SITE_URL,
  jsonLdHtml,
  organizationJsonLd,
} from "@/lib/seo";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

// IRANSansX (variable) — the Persian face, applied when the site is in فارسی.
const iranSans = localFont({
  src: "../fonts/IRANSansXV.woff2",
  weight: "100 900",
  variable: "--font-fa",
  display: "swap",
});

/* Runs before first paint: theme, the loader's once-per-visit flag, and the
   visitor's language. The server renders Persian (the default), so only a
   visitor who chose English waits for the swap (data-lang-pending hides the
   page until React has applied it — see globals.css). */
const THEME_SCRIPT = `(function(){try{var d=document.documentElement,t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}d.setAttribute("data-theme",t);if(sessionStorage.getItem("sudo-loaded"))d.classList.add("loader-seen");if(localStorage.getItem("lumian-lang")==="en"){d.lang="en";d.dir="ltr";d.dataset.lang="en";d.setAttribute("data-lang-pending","")}}catch(e){}})()`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "technology",
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: "website",
    siteName: `${SITE_NAME_FA} | ${SITE_NAME}`,
    locale: "fa_IR",
    alternateLocale: ["en_US"],
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  // Renders <meta name="enamad" content="19901651" /> for eNamad verification.
  other: {
    enamad: "19901651",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0e12" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      data-lang="fa"
      data-theme="dark"
      className={`${inter.variable} ${spaceGrotesk.variable} ${iranSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Apply the saved (or system) theme before first paint — no flash. */}
        <InlineScript html={THEME_SCRIPT} />
      </head>
      {/* Browser extensions inject attributes onto <body> before hydration
          (ColorZilla's cz-shortcut-listen, Grammarly's data-gr-*, …). Those
          are outside our control and harmless, so keep the DOM's version
          instead of letting React report a mismatch. */}
      <body
        className="min-h-screen bg-background text-foreground antialiased"
        suppressHydrationWarning
      >
        {/* who the studio is, for search engines (every page) */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(organizationJsonLd()) }} />
        {/* the opening screen, once per visit */}
        <SiteLoader />
        {children}
      </body>
    </html>
  );
}
