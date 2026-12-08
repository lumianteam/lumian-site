import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import PortfolioPage from "@/components/redesign/portfolio/PortfolioPage";
import { getPortfolio, portfolioSlugs } from "@/data/portfolios";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

/* one static page per team member; unknown slugs 404 */
export const dynamicParams = false;

export function generateStaticParams() {
  return portfolioSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPortfolio(slug);
  if (!p) return {};
  const title = `${p.member.name.fa} (${p.member.name.en}) — ${SITE_NAME}`;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description: p.headline.fa,
    alternates: { canonical: `/team/${slug}` },
    openGraph: {
      type: "profile",
      url: `/team/${slug}`,
      title,
      description: p.headline.fa,
      ...(p.photo ? { images: [{ url: p.photo, width: 600, height: 800, alt: p.member.name.fa }] } : {}),
      locale: "fa_IR",
      alternateLocale: ["en_US"],
    },
  };
}

export default async function PortfolioRoute({ params }: Props) {
  const { slug } = await params;
  const data = getPortfolio(slug);
  if (!data) notFound();

  /* structured data: a person who works for the studio */
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: data.member.name.en,
    alternateName: data.member.name.fa,
    jobTitle: data.member.role.en,
    description: data.about.en,
    url: `${SITE_URL}/team/${slug}`,
    ...(data.photo ? { image: `${SITE_URL}${data.photo}` } : {}),
    worksFor: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };

  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main>
        <PortfolioPage data={data} />
      </main>
    </LanguageProvider>
  );
}
