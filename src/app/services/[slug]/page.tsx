import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import ServicePage from "@/components/redesign/services/ServicePage";
import { portfolioProjects } from "@/data/portfolio";
import { SERVICE_CONTENT, SERVICES_UPDATED } from "@/data/serviceContent";
import { SERVICES, serviceBySlug } from "@/data/services";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { DEFAULT_OG_IMAGE, ORG_ID, WEBSITE_ID, abs, breadcrumbLd, faqLd, graph } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

/* one page per service, all known at build time; anything else is a 404 */
export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = SERVICE_CONTENT[slug];
  if (!c) return {};
  return {
    title: c.title,
    description: c.description,
    alternates: { canonical: `/services/${slug}` },
    openGraph: { url: `/services/${slug}`, type: "website", locale: "fa_IR", title: c.title, description: c.description, images: [DEFAULT_OG_IMAGE] },
  };
}

export default async function ServiceRoute({ params }: Props) {
  const { slug } = await params;
  const service = serviceBySlug(slug);
  const c = SERVICE_CONTENT[slug];
  if (!service || !c) notFound();

  const works = service.works.flatMap((w) => {
    const p = portfolioProjects.find((x) => x.slug === w);
    return p ? [{ slug: p.slug, name: p.name, field: p.category, thumb: p.shot.thumb }] : [];
  });

  const path = `/services/${slug}`;
  const guide = slug === "website-cost"; // an article about price, not something we sell
  const jsonLd = graph(
    {
      "@type": "WebPage",
      "@id": abs(`${path}#webpage`),
      url: abs(path),
      name: c.title,
      description: c.description,
      inLanguage: "fa-IR",
      dateModified: SERVICES_UPDATED,
      isPartOf: { "@id": WEBSITE_ID },
      ...(guide ? { about: { "@id": ORG_ID } } : { mainEntity: { "@id": abs(`${path}#service`) } }),
    },
    ...(guide
      ? []
      : [
          {
            "@type": "Service",
            "@id": abs(`${path}#service`),
            name: service.name.fa,
            alternateName: service.name.en,
            serviceType: service.name.fa,
            description: c.description,
            url: abs(path),
            provider: { "@id": ORG_ID },
            areaServed: { "@type": "Country", name: "Iran" },
          },
        ]),
    faqLd(path, c.fa.faq),
    breadcrumbLd([
      ["خانه", "/"],
      ["خدمات", "/services"],
      [service.name.fa, path],
    ]),
  );

  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <JsonLd data={jsonLd} />
      <ServicePage slug={slug} fa={c.fa} en={c.en} works={works} />
    </LanguageProvider>
  );
}
