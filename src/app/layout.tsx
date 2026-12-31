import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import InlineScript from "@/components/theme/InlineScript";
import SiteLoader from "@/components/loader/SiteLoader";
import JsonLd from "@/components/seo/JsonLd";
import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_NAME_FA,
  SITE_TITLE,
  SITE_URL,
  graph,
  organizationLd,
  websiteLd,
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

// Maneli — hand-lettered Persian script for the display titles. No page uses
// it right now, so it is not preloaded (274 KB); it loads when something asks.
const maneli = localFont({
  src: "../fonts/Maneli.ttf",
  weight: "400",
  variable: "--font-script",
  display: "swap",
  preload: false,
});

// tall condensed caps for the big English words on the service cards
// (Bebas Neue, OFL — bundled locally too)
const bebas = localFont({
  src: "../fonts/BebasNeue-latin.woff2",
  weight: "400",
  variable: "--font-condensed",
  display: "swap",
  preload: false,
});

// IRANSansX (variable) — the Persian face, applied when the site is in فارسی.
const iranSans = localFont({
  src: "../fonts/IRANSansXV.woff2",
  weight: "100 900",
  variable: "--font-fa",
  display: "swap",
});

/* The server renders Persian (the default for new visitors), so <html> starts
   as lang="fa" dir="rtl"; a visitor who picked English gets switched back
   before first paint.
   Pages stay hidden until the saved language is known (redesign.css). On a
   first visit in Persian there's nothing to wait for, so the server's HTML
   paints right away under the opening screen: search engines and slow phones
   get the text without waiting for the scripts. */
const THEME_SCRIPT = `(function(){try{var d=document.documentElement,t=localStorage.getItem("theme"),l=localStorage.getItem("lumian-lang"),seen=sessionStorage.getItem("sudo-loaded");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}d.setAttribute("data-theme",t);if(seen)d.classList.add("loader-seen");if(l==="en"){d.lang="en";d.dir="ltr"}else{if(l==="fa")d.dataset.lang="fa";if(!seen)d.setAttribute("data-lang-ready","")}}catch(e){}})()`;

const GOOGLE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME_FA}`,
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "technology",
  // canonical/og:url are set per page — a canonical here would leak to every child route
  openGraph: {
    type: "website",
    siteName: SITE_NAME_FA,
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
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  formatDetection: { telephone: false, email: false, address: false },
  ...(GOOGLE_VERIFICATION ? { verification: { google: GOOGLE_VERIFICATION } } : {}),
  // Renders <meta name="enamad" content="19901651" /> for eNamad verification.
  other: {
    enamad: "19901651",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0e11" },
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
      data-theme="dark"
      className={`${inter.variable} ${spaceGrotesk.variable} ${iranSans.variable} ${maneli.variable} ${bebas.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Apply the saved (or system) theme before first paint — no flash. */}
        <InlineScript html={THEME_SCRIPT} />
        {/* without scripts there's no saved language to wait for: show the page */}
        <noscript>
          <style>{"html .rd{visibility:visible!important}.sl{display:none!important}"}</style>
        </noscript>
        {/* who we are, on every page: the studio and the site */}
        <JsonLd data={graph(organizationLd(), websiteLd())} />
      </head>
      {/* Browser extensions inject attributes onto <body> before hydration
          (ColorZilla's cz-shortcut-listen, Grammarly's data-gr-*, …). Those
          are outside our control and harmless, so keep the DOM's version
          instead of letting React report a mismatch. */}
      <body
        className="min-h-screen bg-background text-foreground antialiased"
        suppressHydrationWarning
      >
        {/* the opening screen, once per visit */}
        <SiteLoader />
        {children}
      </body>
    </html>
  );
}
