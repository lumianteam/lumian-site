import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import InlineScript from "@/components/theme/InlineScript";
import SiteLoader from "@/components/loader/SiteLoader";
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

// Maneli — hand-lettered Persian script for the display titles
const maneli = localFont({
  src: "../fonts/Maneli.ttf",
  weight: "400",
  variable: "--font-script",
  display: "swap",
});

// tall condensed caps for the big English words on the service cards
// (Bebas Neue, OFL — bundled locally too)
const bebas = localFont({
  src: "../fonts/BebasNeue-latin.woff2",
  weight: "400",
  variable: "--font-condensed",
  display: "swap",
});

// IRANSansX (variable) — the Persian face, applied when the site is in فارسی.
const iranSans = localFont({
  src: "../fonts/IRANSansXV.woff2",
  weight: "100 900",
  variable: "--font-fa",
  display: "swap",
});

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}document.documentElement.setAttribute("data-theme",t);if(sessionStorage.getItem("sudo-loaded"))document.documentElement.classList.add("loader-seen");if(localStorage.getItem("lumian-lang")==="fa"){var d=document.documentElement;d.lang="fa";d.dir="rtl";d.dataset.lang="fa";d.setAttribute("data-theme","light")}}catch(e){}})()`;

export const metadata: Metadata = {
  title: "sudo studio — Web Design & Development",
  description:
    "sudo studio designs and builds websites, online stores, admin panels, and automation tools — end to end, by one small senior team.",
  // Renders <meta name="enamad" content="19901651" /> for eNamad verification.
  other: {
    enamad: "19901651",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.variable} ${spaceGrotesk.variable} ${iranSans.variable} ${maneli.variable} ${bebas.variable}`}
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
        {/* the opening screen, once per visit */}
        <SiteLoader />
        {children}
      </body>
    </html>
  );
}
