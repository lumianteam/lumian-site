import type { Metadata } from "next";
import NotFoundPage from "@/components/redesign/NotFoundPage";
import { LanguageProvider } from "@/i18n/LanguageProvider";

export const metadata: Metadata = { title: "صفحه پیدا نشد", robots: { index: false, follow: true } };

/* any address that doesn't exist (Next adds noindex and the 404 status) */
export default function NotFound() {
  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <NotFoundPage />
    </LanguageProvider>
  );
}
