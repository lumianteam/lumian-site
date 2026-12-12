import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import PortfolioPage from "@/components/redesign/portfolio/PortfolioPage";
import { portfolioSlugs } from "@/data/portfolios";
import { loadPortfolio } from "@/data/remote";
import { ORG_ID, absoluteUrl, breadcrumbJsonLd, clip, jsonLdHtml, pageMeta } from "@/lib/seo";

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
  return pageMeta({
    title: `${p.member.name.fa} (${p.member.name.en}) | ${p.member.role.fa}`,
    description: clip(`${p.headline.fa} ${p.about.fa}`),
    path: `/team/${slug}`,
    type: "profile",
    ...(p.photo ? { images: [{ url: p.photo, alt: p.member.name.fa }] } : {}),
  });
}

export default async function PortfolioRoute({ params }: Props) {
  const { slug } = await params;
  const data = await loadPortfolio(slug);
  if (!data) notFound();

  /* structured data: a person who works for the studio */
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      url: absoluteUrl(`/team/${slug}`),
      inLanguage: "fa-IR",
      mainEntity: {
        "@type": "Person",
        name: data.member.name.en,
        alternateName: data.member.name.fa,
        jobTitle: data.member.role.en,
        description: data.about.en,
        url: absoluteUrl(`/team/${slug}`),
        ...(data.photo ? { image: absoluteUrl(data.photo) } : {}),
        worksFor: { "@id": ORG_ID },
      },
    },
    breadcrumbJsonLd([
      { name: "سودو استودیو", path: "/" },
      { name: "تیم", path: "/team" },
      { name: data.member.name.fa, path: `/team/${slug}` },
    ]),
  ];

  return (
    <LanguageProvider lightOnlyFa={false} fallback="fa">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      <main>
        <PortfolioPage data={data} />
      </main>
    </LanguageProvider>
  );
}
