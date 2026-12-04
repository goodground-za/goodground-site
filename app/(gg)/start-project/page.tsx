import type { Metadata } from "next";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { StartJourney } from "@/components/so/StartJourney";
import { Close, Shell } from "@/components/so/ui";
import { site } from "@/content/site";
import { typedOfferSpots } from "@/lib/liveCounters";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "Start Your Website | GoodGround Website Development" };
const description = "Start your website with GoodGround. Four quick steps, and we reply within 1 to 2 business days with your next step.";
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
  // The typed count, so the page stays static. The live one replaces it after load.
  const { left, total, taken, month, nextMonth, soldOut } = typedOfferSpots();
  const spots = { left, total, taken, month, nextMonth, soldOut };
  return (
    <Shell tone="canola" close={<Close />}>
      <BreadcrumbSchema trail={[{ name: "Start your website", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <StartJourney spots={spots} />
    </Shell>
  );
}
