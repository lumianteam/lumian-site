"use client";

import { MotionConfig } from "framer-motion";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import ResizableNavbar from "@/components/nav/ResizableNavbar";
import AmbientBackground from "@/components/ui/AmbientBackground";
import HomeHero from "@/components/home/HomeHero";
import StatsStrip from "@/components/sections/StatsStrip";
import EverythingSection from "@/components/sections/EverythingSection";
import AudienceTabs from "@/components/home/AudienceTabs";
import TechStack from "@/components/sections/TechStack";
import ProjectsRail from "@/components/sections/ProjectsRail";
import TeamLines from "@/components/sections/TeamLines";
import CTAFlow from "@/components/sections/CTAFlow";
import SideRails from "@/components/sections/SideRails";
import SiteFooter from "@/components/layout/SiteFooter";
import { ProjectsProvider } from "@/data/ProjectsContext";
import type { PortfolioProject } from "@/data/portfolio";
import "./landing.css";

export default function LandingPage({
  projects,
}: {
  projects?: PortfolioProject[];
}) {
  return (
    <LanguageProvider>
      <ProjectsProvider projects={projects}>
        <MotionConfig reducedMotion="user">
          <div className="landing">
            {/* calm backdrop: theme colour, a warm glow up top, a faint dot grid */}
            <AmbientBackground />

            <ResizableNavbar />

            <main className="landing__main">
              <HomeHero />
              <StatsStrip />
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
        </MotionConfig>
      </ProjectsProvider>
    </LanguageProvider>
  );
}
