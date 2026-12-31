import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import PortfolioPage from "@/components/redesign/portfolio/PortfolioPage";
import { portfolioSlugs } from "@/data/portfolios";
import { loadPortfolio } from "@/data/remote";
import { DEFAULT_OG_IMAGE, ORG_ID, SITE_NAME_FA, WEBSITE_ID, abs, breadcrumbLd, graph, memberTitle, metaText } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";

type Props = { params: Promise<{ slug: string }> };

/* one page per team member — what they saved in the panel (/login), else
   the built-in profile; new members render on first visit. Unknown slugs 404. */
export const dynamicParams = true;
export const revalidate = 30;

export function generateStaticParams() {
  return portfolioSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await loadPortfolio(slug);
  if (!p) return {};
  const title = memberTitle(p.member.name, p.member.role);
  const description = metaText(`${p.member.name.fa}، ${p.member.role.fa} در ${SITE_NAME_FA}. ${p.about.fa || p.headline.fa}`);
  return {
    title,
    description,
    alternates: { canonical: `/team/${slug}` },
    openGraph: {
      type: "profile",
      url: `/team/${slug}`,
      title,
      description,
      images: [p.photo ? { url: p.photo, width: 600, height: 800, alt: p.member.name.fa } : DEFAULT_OG_IMAGE],
      locale: "fa_IR",
      alternateLocale: ["en_US"],
    },
  };
}

export default async function PortfolioRoute({ params }: Props) {
  const { slug } = await params;
  const data = await loadPortfolio(slug);
  if (!data) notFound();

  /* structured data: a person who works for the studio */
  const sameAs = Object.values(data.links ?? {}).filter((v): v is string => typeof v === "string" && /^https?:\/\//.test(v));
  const jsonLd = graph(
    {
      "@type": "ProfilePage",
      "@id": abs(`/team/${slug}#webpage`),
      url: abs(`/team/${slug}`),
      name: `${data.member.name.fa} — ${SITE_NAME_FA}`,
      inLanguage: "fa-IR",
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: {
        "@type": "Person",
        name: data.member.name.fa,
        alternateName: data.member.name.en,
        jobTitle: data.member.role.fa,
        description: data.about.fa,
        url: abs(`/team/${slug}`),
        ...(data.photo ? { image: abs(data.photo) } : {}),
        ...(sameAs.length ? { sameAs } : {}),
        worksFor: { "@id": ORG_ID },
      },
    },
    breadcrumbLd([
      ["خانه", "/"],
      ["تیم", "/team"],
      [data.member.name.fa, `/team/${slug}`],
    ]),
  );

  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <JsonLd data={jsonLd} />
      <main>
        <PortfolioPage data={data} />
      </main>
    </LanguageProvider>
  );
}
