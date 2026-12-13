import { ldJson } from "@/lib/seo";

/* Structured data for search engines. A plain <script> (not next/script):
   it's data, not code — see node_modules/next/dist/docs/01-app/02-guides/json-ld.md */
export default function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(data) }} />;
}
