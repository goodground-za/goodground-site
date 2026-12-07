import type { Metadata } from "next";
import Link from "next/link";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { Close, Hero, Lines, Page, Sec } from "@/components/v3/ui";
import { site } from "@/content/site";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "Contact GoodGround | Website Development, South Africa" };
const description = "Email us or fill in a one-minute form. GoodGround replies within 1 to 2 business days. Web design from George, for businesses across South Africa.";
const path = "/contact";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  ...pageSocialMeta({ title, description, path }),
};

/** ContactPage + LocalBusiness (George, Western Cape, email, sameAs Instagram/Facebook). */
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": `${site.url}/contact`,
      name: "Contact GoodGround",
      url: `${site.url}/contact`,
      isPartOf: { "@id": `${site.url}/#website` },
      about: { "@id": `${site.url}/#organization` },
    },
    {
      "@type": "LocalBusiness",
      "@id": `${site.url}/#localbusiness`,
      name: site.name,
      url: site.url,
      email: site.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: site.address.locality,
        addressRegion: site.address.region,
        addressCountry: site.address.country,
      },
      areaServed: { "@type": "Country", name: "South Africa" },
      sameAs: site.socials.map((s) => s.href),
    },
  ],
};

export default function ContactPage() {
  const [user, domain] = site.email.split("@");
  return (
    <Page close={<Close title="Want prices/first?" text="Every plan, what is in it and what it costs, on one page." action={{ label: "See the plans", href: "/pricing" }} photo={{ src: "/v3/card-plumber.webp", alt: "A plumber checking his phone in the back of his van" }} />}>
      <BreadcrumbSchema trail={[{ name: "Contact", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero tone="forest" kick="Contact" title="Talk to us." lead="We reply within 1 to 2 business days." />

      <Sec tone="white" className="tight" label="Ways to reach us">
        <div className="v3-rows" data-reveal>
          <a href={`mailto:${site.email}`} style={{ "--row": "var(--lime)" } as React.CSSProperties}>
            <span className="col">
              <strong>
                {user}@<wbr />
                {domain}
              </strong>
              <span>Opens your email.</span>
            </span>
          </a>
          <Link href="/start-project" style={{ "--row": "var(--lav)", "--row-fg": "var(--purple)" } as React.CSSProperties}>
            <span className="col">
              <strong>Start my website</strong>
              <span>A short form. It takes about a minute.</span>
            </span>
          </Link>
          <Link href="/services/ai-visibility#book" style={{ "--row": "var(--cream)", "--row-fg": "var(--forest)" } as React.CSSProperties}>
            <span className="col">
              <strong>Free AI check</strong>
              <span>See if AI tools recommend your business.</span>
            </span>
          </Link>
        </div>
      </Sec>

      <Sec tone="white" className="tight" label="Where we are">
        <div className="v3-panel t-butter v3-offer" data-reveal>
          <Lines text="George,/Garden Route." className="h-l" />
          <p className="lead-txt">We build websites for businesses across South Africa.</p>
        </div>
      </Sec>
    </Page>
  );
}
