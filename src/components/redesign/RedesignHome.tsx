"use client";

import { LanguageProvider } from "@/i18n/LanguageProvider";
import CrowdHero from "./CrowdHero";
import WhyUs from "./WhyUs";
import TeamLanyard from "./TeamLanyard";
import CtaBand from "./CtaBand";

/* The redesigned home page, built section by section: hero, why us, team, call to action.
   Persian by default for new visitors; both languages and both themes work. */
export default function RedesignHome() {
  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <main>
        <CrowdHero />
        <WhyUs />
        <TeamLanyard />
        <CtaBand />
      </main>
    </LanguageProvider>
  );
}
