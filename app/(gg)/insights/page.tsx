import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { articleCards } from "@/components/gg/insights/data";
import { Btn, Close, Ln, Photo, Sec, Shell } from "@/components/so/ui";
import { site } from "@/content/site";
import { pageSocialMeta } from "@/lib/metadata";

// Kept under ~60 chars so it doesn't truncate in search results.
const title = { absolute: "Website Advice for South African Businesses | GoodGround" };
const description = "Straight answers on website prices, design and getting found online, for small businesses in South Africa.";
const path = "/insights";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  ...pageSocialMeta({ title, description, path }),
};

/** Blog + an ItemList of BlogPosting (headline, datePublished, url). */
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Blog",
      "@id": `${site.url}/insights#blog`,
      name: "GoodGround Insights",
      url: `${site.url}${path}`,
      publisher: { "@id": `${site.url}/#organization` },
      blogPost: articleCards.map((a) => ({ "@id": `${site.url}/insights/${a.slug}` })),
    },
    {
      "@type": "ItemList",
      itemListElement: articleCards.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "BlogPosting",
          "@id": `${site.url}/insights/${a.slug}`,
          headline: a.title,
          datePublished: a.date,
          url: `${site.url}/insights/${a.slug}`,
        },
      })),
    },
  ],
};

export default function InsightsPage() {
  const first = articleCards.find((a) => a.slug.includes("cost")) ?? articleCards[0];
  const rest = articleCards.filter((a) => a !== first);
  return (
    <Shell tone="crop" here={path} close={<Close title="Ask us/anything." action={{ label: "WhatsApp us", href: site.whatsapp.link }} />}>
      <BreadcrumbSchema trail={[{ name: "Articles", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Sec tone="crop" className="so-top so-answers">
        <h1>Straight answers.</h1>
        <div className="lead-story">
          <div>
            <h2>{first.title.split(" (")[0]}</h2>
            <p className="lead">Real 2026 prices for DIY builders, freelancers, agencies and us. {first.minutes} min read.</p>
            <Btn href={`/insights/${first.slug}`}>Read the article</Btn>
          </div>
          <Photo src="/so/market.webp" w={1536} h={864} width={760} rot={3} alt="From above: a crowded market, and one stall on its own plot" priority />
          <Ln t="start" x={1250} at={230} on="d" />
          <Ln x="r" at={230} on="d" />
        </div>
      </Sec>
      <Sec tone="blue" className="l so-rows">
        <Ln t="start" x="r" at={0} on="m" />
        <Ln x="l" />
        {rest.map((a, i) => (
          <Fragment key={a.slug}>
            <Link href={`/insights/${a.slug}`}>
              <strong>{a.title}</strong>
              <span>{a.minutes} min</span>
            </Link>
            <Ln x={i % 2 ? "l" : "r"} on="d" />
          </Fragment>
        ))}
        {rest.length % 2 ? null : <Ln x="r" on="d" />}
      </Sec>
    </Shell>
  );
}
