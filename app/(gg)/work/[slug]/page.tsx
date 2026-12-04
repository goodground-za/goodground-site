import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { CasePage } from "@/components/gg/case/CasePage";
import { Case, hasStory } from "@/components/so/Case";
import { caseStudies, getCaseStudy } from "@/content/caseStudies";
import { site } from "@/content/site";

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

// Unknown slugs 404 through the branded app/not-found.tsx (with lang and one
// H1) instead of rendering on demand into the bare error shell.
export const dynamicParams = false;

// Next 16: params is a Promise and must be awaited.
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};

  // Short search titles and descriptions (QA 27 Oct 2026): `client: title`
  // ran to 83-133 characters and the standfirst to 168-230.
  const title = study.metaTitle;
  const description = study.metaDescription;
  const url = `${site.url}/work/${study.slug}`;
  const ogImage = study.heroImage
    ? { url: study.heroImage.src, width: study.heroImage.width, height: study.heroImage.height, alt: study.heroImage.alt }
    : { url: study.image, width: 1440, height: 900, alt: study.imageAlt };

  return {
    title: { absolute: `${title} | GoodGround` },
    description,
    alternates: { canonical: `/work/${study.slug}` },
    openGraph: { type: "article", url, title, description, images: [ogImage] },
    // Without its own twitter block this inherits the root layout's homepage
    // title/description on X specifically — same fix as the insights pages.
    twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();
  if (!hasStory(slug)) return <CasePage study={study} />;

  const schema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${site.url}/work/${slug}`,
    name: `${study.client}: ${study.title}`,
    headline: `${study.client}: ${study.title}`,
    description: study.standfirst,
    creator: { "@id": `${site.url}/#organization` },
    datePublished: study.datePublished,
    dateCreated: study.year,
    genre: "Case study",
    keywords: study.tags.join(", "),
    url: study.liveUrl ?? `${site.url}/work/${slug}`,
    mainEntityOfPage: `${site.url}/work/${slug}`,
    isPartOf: { "@id": `${site.url}/#website` },
  };
  return (
    <Case
      slug={slug}
      live={study.liveUrl}
      schema={
        <>
          <BreadcrumbSchema trail={[{ name: "Projects", path: "/work" }, { name: study.client, path: `/work/${slug}` }]} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        </>
      }
    />
  );
}
