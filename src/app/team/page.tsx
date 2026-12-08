import type { Metadata } from "next";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import TeamPage from "@/components/redesign/team/TeamPage";

export const metadata: Metadata = {
  title: "Team — sudo studio",
  description:
    "Meet sudo studio — a senior, hands-on software & data studio. The people who design and build your project are the people you talk to.",
};

export default function TeamRoute() {
  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <main>
        <TeamPage />
      </main>
    </LanguageProvider>
  );
}
