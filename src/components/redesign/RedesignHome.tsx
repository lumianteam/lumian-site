"use client";

import { LanguageProvider } from "@/i18n/LanguageProvider";
import CrowdHero from "./CrowdHero";
import WhyUs from "./WhyUs";
import ProjectsShowcase from "./projects/ProjectsShowcase";
import TeamLanyard from "./TeamLanyard";
import Faq from "./Faq";
import CtaBand from "./CtaBand";
import SiteFooter from "./SiteFooter";

/* The redesigned home page, built section by section: hero, why us, projects, team, call to action, footer.
   Persian by default for new visitors; both languages and both themes work. */
export default function RedesignHome() {
  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <main>
        <CrowdHero />
        <WhyUs />
        <ProjectsShowcase />
        <TeamLanyard />
        <Faq />
        <CtaBand />
      </main>
      <SiteFooter />
    </LanguageProvider>
  );
}
