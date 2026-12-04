import type { Metadata } from "next";
import Link from "next/link";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { Close, Lines, Ln, Sec, Shell } from "@/components/so/ui";
import { site } from "@/content/site";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "Contact GoodGround | Website Development, South Africa" };
const description = "WhatsApp, email or a one-minute form. GoodGround replies within 1 to 2 business days. Web design from George, for businesses across South Africa.";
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
  return (
    <Shell tone="soil" here={path} close={<Close title="Want prices first?" action={{ label: "See the plans", href: "/pricing" }} />}>
      <BreadcrumbSchema trail={[{ name: "Contact", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Sec tone="soil" className="so-top so-talk">
        <h1>Talk to us.</h1>
        <p className="lead">We reply within 1 to 2 business days.</p>
        <Ln t="start" x="r" at={300} on="d" />
        <Ln t="start" x="r" at={210} on="m" />
      </Sec>
      <Sec tone="blue" className="l so-rows big">
        <Ln x="l" />
        <a href={site.whatsapp.link}>
          <strong>WhatsApp us</strong>
          <span>Opens a chat.</span>
        </a>
        <Ln x="r" />
        <a href={`mailto:${site.email}`}>
          <strong>
            {site.email.split("@")[0]}@<wbr />
            {site.email.split("@")[1]}
          </strong>
          <span>Opens your email.</span>
        </a>
        <Ln x="l" />
        <Link href="/start-project">
          <strong>Start my website</strong>
          <span>A short form. It takes about a minute.</span>
        </Link>
      </Sec>
      <Sec tone="canola" className="l so-where">
        <div className="so-split beside">
          <h2>
            <Lines text="George,/Garden Route." />
          </h2>
          <p className="lead">We build websites for businesses across South Africa.</p>
        </div>
        <Ln x="r" at={330} on="d" />
      </Sec>
    </Shell>
  );
}
