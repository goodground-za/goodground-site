import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { articleCards } from "@/components/gg/insights/data";
import { Close, Hero, Lines, Page, Sec, vars } from "@/components/v3/ui";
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
    <Page close={<Close title="Ask us/anything." action={{ label: "Contact us", href: "/contact" }} />}>
      <BreadcrumbSchema trail={[{ name: "Articles", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero tone="butter" kick="Website articles for small businesses" title="Straight/answers." lead="Website prices, design and getting found, for small businesses in South Africa." />
      <Sec tone="white" className="tight" label="Featured article">
        <Link href={`/insights/${first.slug}`} className="v3-lead-story t-ink" data-reveal>
          <span className="pic">
            <Image src="/so/market.webp" width={1536} height={864} alt="From above: a crowded market, and one stall on its own plot" priority sizes="(min-width: 1024px) 50vw, 92vw" />
          </span>
          <span className="txt">
            <span className="v3-kick">Start here</span>
            <strong>{first.title.split(" (")[0]}</strong>
            <span className="lead-txt">Real 2026 prices for DIY builders, freelancers, agencies and us. {first.minutes} min read.</span>
            <span className="v3-btn on-tone">Read the article</span>
          </span>
        </Link>
      </Sec>
      <Sec tone="white" label="More articles">
        <div className="v3-split">
          <Lines text="More/answers." className="h-l" />
          <div className="v3-rows list" data-stagger>
            {rest.map((a, i) => (
              <Link key={a.slug} href={`/insights/${a.slug}`} style={vars({ "--i": i, "--row": ["var(--lav)", "var(--mint)", "var(--peach)", "var(--cream)"][i % 4] })}>
                <span className="col">
                  <strong>{a.title}</strong>
                  <span>{a.minutes} min read</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Sec>
    </Page>
  );
}
