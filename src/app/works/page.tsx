import type { Metadata } from "next";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import WorksOrbit from "@/components/redesign/WorksOrbit";

export const metadata: Metadata = {
  title: "Work — sudo studio",
  description:
    "Selected products, platforms, and data systems engineered by sudo studio.",
};

export default function WorksPage() {
  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <main>
        <WorksOrbit />
      </main>
    </LanguageProvider>
  );
}
