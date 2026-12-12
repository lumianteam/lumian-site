import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/* everything public is crawlable; the team panel is not */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/login", "/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
