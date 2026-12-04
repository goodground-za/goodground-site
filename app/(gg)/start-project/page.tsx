import type { Metadata } from "next";
import { Suspense } from "react";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { StartForm } from "@/components/so/StartForm";
import { Close, Ln, Sec, Shell } from "@/components/so/ui";
import { site } from "@/content/site";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "Start Your Website | GoodGround Website Development" };
const description = "Start your website with GoodGround. Four quick answers and we reply within 1 to 2 business days with a clear price and a start date.";
const path = "/start-project";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  ...pageSocialMeta({ title, description, path }),
};

const schema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${site.url}${path}`,
  name: "Start your website",
  url: `${site.url}${path}`,
  isPartOf: { "@id": `${site.url}/#website` },
};

export default function StartPage() {
  return (
    <Shell tone="canola" close={<Close />}>
      <BreadcrumbSchema trail={[{ name: "Start your website", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Suspense>
        <StartForm />
      </Suspense>
      <Sec tone="blue" className="l so-next">
        <Ln x="l" at={180} on="d" />
        <ol>
          <li>
            <h2>1. We reply</h2>
            <p className="lead">Within 1 to 2 business days.</p>
          </li>
          <li>
            <h2>2. We talk</h2>
            <p className="lead">One short call about your business.</p>
          </li>
          <li>
            <h2>3. You decide</h2>
            <p className="lead">You get a clear price and a start date.</p>
          </li>
        </ol>
      </Sec>
    </Shell>
  );
}
