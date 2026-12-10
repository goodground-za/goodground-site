import type { Metadata } from "next";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { Close, Hero, Lines, Page, Sec, type Tone } from "@/components/v3/ui";
import { site } from "@/content/site";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "About GoodGround | Website Development Studio, South Africa" };
const description = "An AI-assisted web design agency building websites for businesses across South Africa. Founded in 2026 and based in George.";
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

const GROUNDS: [string, string, Tone][] = [
  ["The path", "A website with no strategy.", "cream"],
  ["Rocky ground", "A quick launch with no plan after it.", "peach"],
  ["Thorns", "Good work buried by a poor experience.", "lav"],
  ["Good ground", "A strong foundation, then growth.", "forest"],
];

export default function AboutPage() {
  return (
    <Page close={<Close title="Find your/good ground." />}>
      <BreadcrumbSchema trail={[{ name: "About", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero tone="ink" kick="GoodGround, a South African web design studio" title="Where you/plant matters." lead="Our name comes from an old parable. Same seed, four kinds of ground." />

      <Sec tone="white" className="tight" label="Four kinds of ground">
        <ol className="v3-grounds" data-stagger>
          {GROUNDS.map(([name, text, tone], i) => (
            <li key={name} className={`t-${tone}`} style={{ "--i": i } as React.CSSProperties}>
              <span className="n">0{i + 1}</span>
              <h2>{name}</h2>
              <p>{text}</p>
              {i === 3 ? <span className="g" aria-hidden="true" /> : null}
            </li>
          ))}
        </ol>
      </Sec>

      <Sec tone="lav" label="Why we started">
        <Lines as="p" text="Too many websites look good and do nothing./We started GoodGround to fix that." className="v3-say" />
        <div className="v3-who">
          <div>
            <h2 className="h-m">Based in George. Building websites for all of South Africa.</h2>
            <p className="lead-txt">GoodGround was founded in 2026 by a web developer with more than 10 years in UX/UI, website and graphic design. Everything runs online, from the first call to launch day, so it makes no difference where your business is.</p>
          </div>
          <div className="face">
            <p>
              Founder photo
              <br />
              and name go here
            </p>
          </div>
        </div>
      </Sec>

      <Sec tone="mint" label="How we use AI">
        <div className="v3-split">
          <Lines text="AI speeds us up./People decide." className="h-l" />
          <p className="lead-txt" data-reveal>
            A person designs, checks and signs off every page we build.
          </p>
        </div>
      </Sec>
    </Page>
  );
}
