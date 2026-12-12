import type { Metadata } from "next";
import RedesignHome from "@/components/redesign/RedesignHome";
import { SITE_DESCRIPTION, SITE_TITLE, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: SITE_TITLE,
  absolute: true,
  description: SITE_DESCRIPTION,
  path: "/",
});

export default function Page() {
  return <RedesignHome />;
}
