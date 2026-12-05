"use client";

import { MotionConfig } from "framer-motion";
import { LanguageProvider, useLang } from "@/i18n/LanguageProvider";
import FaLanding from "@/components/fa/FaLanding";
import ResizableNavbar from "@/components/nav/ResizableNavbar";
import AmbientBackground from "@/components/ui/AmbientBackground";
import HomeHero from "@/components/home/HomeHero";
import EverythingSection from "@/components/sections/EverythingSection";
import AudienceTabs from "@/components/home/AudienceTabs";
import TechStack from "@/components/sections/TechStack";
import ProjectsRail from "@/components/sections/ProjectsRail";
import TeamLines from "@/components/sections/TeamLines";
import CTAFlow from "@/components/sections/CTAFlow";
import SideRails from "@/components/sections/SideRails";
import SiteFooter from "@/components/layout/SiteFooter";
import "./landing.css";

export default function LandingPage() {
  return (
    <LanguageProvider>
      <MotionConfig reducedMotion="user">
        <LandingSwitch />
      </MotionConfig>
    </LanguageProvider>
  );
}

/** فارسی gets its own layout; English keeps the original one. */
function LandingSwitch() {
  const { lang } = useLang();
  if (lang === "fa") return <FaLanding />;
  return <EnglishLanding />;
}

function EnglishLanding() {
  return (
        <div className="landing">
          {/* calm backdrop: theme colour, a warm glow up top, a faint dot grid */}
          <AmbientBackground />

          <ResizableNavbar />

          <main className="landing__main">
            <HomeHero />
            {/* below the hero, thin rails run down both page edges and draw
                themselves in as you scroll */}
            <SideRails>
              <EverythingSection />
              <AudienceTabs />
              <TechStack />
              <ProjectsRail />
              <TeamLines />
              <CTAFlow />
            </SideRails>
          </main>

          <SiteFooter />
        </div>
  );
}
