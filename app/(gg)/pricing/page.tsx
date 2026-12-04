import type { Metadata } from "next";
import Link from "next/link";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { FAQSchema } from "@/components/Schema";
import { Btn, Close, Faq, Lines, Ln, Plots, Quote, Sec, Shell } from "@/components/so/ui";
import { localPlans } from "@/content/pricing";
import { site } from "@/content/site";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "Website Plans and Prices, South Africa | GoodGround" };
const description = "Website plans from R950 a month on a 12-month term. Hosting, backups, a .co.za domain and monthly changes included. See what is in each plan.";
const path = "/pricing";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  ...pageSocialMeta({ title, description, path }),
};

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": `${site.url}/pricing#service`,
  name: "Monthly website plans",
  provider: { "@id": `${site.url}/#organization` },
  areaServed: { "@type": "Country", name: "South Africa" },
  url: `${site.url}${path}`,
  offers: localPlans.map((plan) => ({
    "@type": "Offer",
    name: `${plan.name} monthly plan`,
    description: plan.tagline,
    priceCurrency: "ZAR",
    url: `${site.url}${path}`,
    priceSpecification: { "@type": "UnitPriceSpecification", price: plan.monthly, priceCurrency: "ZAR", unitCode: "MON" },
  })),
};

const ROWS: [string, string, string, string][] = [
  ["Pages", "Up to 5", "Up to 10", "Up to 15"],
  ["Changes", "1 a month", "3 a month", "6 a month"],
  ["Hosting, backups and a .co.za domain in your name", "Included", "Included", "Included"],
  ["Google Business Profile", "Set up for you", "2 posts a month", "Weekly posts"],
  ["AI visibility report", "Quarterly", "Monthly", "Monthly, with competitors"],
  ["Payment link and review QR code", "Not included", "Included", "Included"],
  ["New page every quarter", "Not included", "Not included", "Included"],
  ["AI visibility Fix Pack", "R2 950 once-off", "R1 450 once-off", "Included"],
];

const FAQ: [string, string][] = [
  ["What do I pay to start?", "One month’s fee as a deposit. No VAT is added."],
  ["How long does it take?", "10 to 15 working days, once we have your deposit and your brief."],
  ["What if I cancel early?", "Plans run for 12 months. Cancel before then and you pay what is left of the website’s full price, then take over the hosting and domain."],
  ["Can I add business email?", "Yes, R49 a month for each mailbox."],
  ["What if I need something bigger?", "Ask us for a fixed quote on a custom build."],
];

export default function PricingPage() {
  return (
    <Shell tone="soil" here={path} close={<Close title="Not sure which?" action={{ label: "Help me pick", href: "/start-project?plan=local-help" }} />}>
      <BreadcrumbSchema trail={[{ name: "Plans", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <FAQSchema items={FAQ.map(([question, answer]) => ({ question, answer }))} id="pricing-faq" />
      <Sec tone="soil" className="so-plans-top">
        <Plots as="h1" />
        <Ln t="start" x="r" />
      </Sec>
      <Sec tone="blue" className="l so-table">
        <h2 className="h80">What’s in each plan.</h2>
        <Ln x="l" />
        <table className="beside">
          <thead>
            <tr>
              <td />
              <th scope="col">Start</th>
              <th scope="col">Plus</th>
              <th scope="col">Pro</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([name, ...cells]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {cells.map((c, i) => (
                  <td key={i} data-plan={["Start", "Plus", "Pro"][i]} className={c === "Not included" ? "no" : undefined}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Sec>
      <Sec tone="canola" className="l so-offer">
        <div className="so-split beside">
          <h2 className="h80">
            <Lines text="New business?/First month free." />
          </h2>
          <div>
            <p className="lead">On the Start plan, with a business mailbox free for 12 months. Two new businesses a month.{" "}
              <Link href="/website-launch" className="so-link">
                See how it works
              </Link>
            </p>
            <Btn href="/start-project?offer=new-business&ref=pricing-monthly" tone="blue">
              Claim the offer
            </Btn>
          </div>
        </div>
        <Ln x="r" at={430} on="d" />
      </Sec>
      <Sec tone="crop" className="l so-terms">
        <Quote size={52} />
        <Faq title="The terms,/plainly." items={FAQ} />
      </Sec>
    </Shell>
  );
}
