"use client";

import { LanguageProvider } from "@/i18n/LanguageProvider";
import CrowdHero from "./CrowdHero";

/* The redesigned home page, built section by section. Only the hero so far.
   Persian by default for new visitors; both languages and both themes work. */
export default function RedesignHome() {
  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <main>
        <CrowdHero />
      </main>
    </LanguageProvider>
  );
}
