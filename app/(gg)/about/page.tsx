import type { Metadata } from "next";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { Close, Lines, Ln, Sec, Shell } from "@/components/so/ui";
import { site } from "@/content/site";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "About GoodGround | Website Development Studio, South Africa" };
const description = "An AI-assisted web design agency in George on the Garden Route, founded in 2026 and building websites for businesses across South Africa.";
const path = "/about";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  ...pageSocialMeta({ title, description, path }),
};

/** AboutPage + Organization (name, foundingDate 2026, George, Western Cape, email, sameAs Instagram/Facebook). */
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${site.url}/about`,
      name: "About GoodGround",
      url: `${site.url}/about`,
      isPartOf: { "@id": `${site.url}/#website` },
      about: { "@id": `${site.url}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${site.url}/#organization`,
      name: site.name,
      legalName: site.legalName,
      url: site.url,
      foundingDate: site.foundingDate,
      email: site.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: site.address.locality,
        addressRegion: site.address.region,
        addressCountry: site.address.country,
      },
      sameAs: site.socials.map((s) => s.href),
    },
  ],
};

const GROUNDS = [
  ["The path", "A website with no strategy."],
  ["Rocky ground", "A quick launch with no plan after it."],
  ["Thorns", "Good work buried by a poor experience."],
  ["Good ground", "A strong foundation, then growth."],
];

export default function AboutPage() {
  return (
    <Shell tone="soil" here={path} close={<Close title="Find your/good ground." />}>
      <BreadcrumbSchema trail={[{ name: "About", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Sec tone="soil" className="so-top so-about-top">
        <div className="so-split">
          <h1 className="h110">
            <Lines text="Where you/plant matters." />
          </h1>
          <p className="lead">Our name comes from an old parable. Same seed, four kinds of ground.</p>
        </div>
      </Sec>
      <section className="canola so-grounds">
        <ol>
          {GROUNDS.map(([name, text], i) => (
            <li key={name}>
              <div style={{ backgroundPositionX: `${(i * 100) / 3}%` }} aria-hidden="true" />
              <h2>{name}</h2>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <Ln t="start" x="r" at={960} on="d" />
        <Ln t="start" x="l" at={0} on="m" />
      </section>
      <Sec tone="blue" className="l so-why">
        <p className="say">
          <Lines text="Too many websites look good and do nothing./We started GoodGround to fix that." />
        </p>
        <div className="who">
          <div>
            <h2>We are based in George, on the Garden Route.</h2>
            <p className="lead">GoodGround was founded in 2026 by a web developer with more than 10 years in UX/UI, website and graphic design.</p>
          </div>
          <div className="face" data-ln="box" data-x="r" data-mx="l">
            <p className="lead">
              Founder photo
              <br />
              and name go here
            </p>
          </div>
        </div>
      </Sec>
      <Sec tone="crop" className="l so-ai">
        <Ln x="l" at={120} on="d" />
        <Ln x="l" at={40} on="m" />
        <div className="so-split beside">
          <h2 className="h80">
            <Lines text="AI speeds us up./People decide." />
          </h2>
          <p className="lead">A person designs, checks and signs off every page we build.</p>
        </div>
        <Ln x="r" at={540} on="d" />
      </Sec>
    </Shell>
  );
}
