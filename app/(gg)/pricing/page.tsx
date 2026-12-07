import type { Metadata } from "next";
import Link from "next/link";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { FAQSchema } from "@/components/Schema";
import { Btn, Close, Faq, Lines, Ln, Plots, Quote, Sec, Shell } from "@/components/so/ui";
import { formatRand } from "@/components/gg/format";
import { localPlans } from "@/content/pricing";
import { site } from "@/content/site";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "Website Plans and Prices, South Africa | GoodGround" };
const description = "Website plans from R950 a month on a 12-month term. Monthly changes included, and we set up hosting in your own name. See what is in each plan.";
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

/** What each plan includes, in plain words. The facts come from localPlans in content/pricing.ts. */
const DETAIL: { name: string; tone: "canola" | "blue" | "crop"; who: string; plus?: string; items: [string, string][] }[] = [
  {
    name: "Start",
    tone: "canola",
    who: "For trades and solo businesses that need to be found.",
    items: [
      ["Up to 5 pages", "Such as home, services and contact. Polished by hand, with POPIA notices."],
      ["Your web address", "A .co.za domain, registered in your name."],
      ["Hosting in your name", "We set it up in your own account, with daily backups. You pay the hosting company directly, usually about R100 a month."],
      ["Google profile", "We set up and verify your Google Business Profile."],
      ["AI snapshot", "Every quarter, we check if AI assistants mention your business."],
      ["1 change a month", "New prices, photos or opening hours? Send them and we update the site."],
    ],
  },
  {
    name: "Plus",
    tone: "blue",
    who: "For local businesses competing for “near me” searches.",
    plus: "Everything in Start, and:",
    items: [
      ["Up to 10 pages", "Including a page for each service in your town."],
      ["Google updates", "We update your Google profile every month and add 2 posts."],
      ["Monthly AI report", "How often ChatGPT, Gemini and Google’s AI name you, and who they name instead."],
      ["Payment link", "Customers can pay you from your site."],
      ["Review QR code", "Customers scan it to leave you a review."],
      ["3 changes a month", "Instead of 1."],
    ],
  },
  {
    name: "Pro",
    tone: "crop",
    who: "For busy businesses, or more than one location.",
    plus: "Everything in Plus, and:",
    items: [
      ["Up to 15 pages", "We add a new page every quarter."],
      ["Weekly Google posts", "We keep your Google profile busy for you."],
      ["Review replies", "We draft the replies to your Google reviews."],
      ["Bigger AI report", "Checked from 3 locations, next to your competitors."],
      ["AI Visibility Fix Pack", "We fix what AI reads about you: your Google profile, service pages and listings."],
      ["6 changes a month", "Instead of 3."],
    ],
  },
];

const ROWS: [string, string, string, string][] = [
  ["Pages", "Up to 5", "Up to 10", "Up to 15"],
  ["Changes", "1 a month", "3 a month", "6 a month"],
  ["Hosting and a .co.za domain in your own name", "We set it up", "We set it up", "We set it up"],
  ["Google Business Profile", "Set up for you", "2 posts a month", "Weekly posts"],
  ["AI visibility report", "Quarterly", "Monthly", "Monthly, with competitors"],
  ["Payment link and review QR code", "Not included", "Included", "Included"],
  ["New page every quarter", "Not included", "Not included", "Included"],
  ["AI visibility Fix Pack", "R2 950 once-off", "R1 450 once-off", "Included"],
];

const FAQ: [string, string][] = [
  ["What do I pay to start?", "One month’s fee as a deposit. No VAT is added."],
  ["How long does it take?", "10 to 15 working days, once we have your deposit and your brief."],
  ["What if I cancel early?", "Plans run for 12 months. Cancel before then and you pay what is left of the website’s full price. Your hosting and domain are already in your name, so they stay with you."],
  ["Is hosting included?", "No. Your hosting is in your own name and you pay the hosting company directly, usually about R100 a month. We set it all up for you."],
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
      {DETAIL.map((p, i) => (
        <Sec key={p.name} tone={p.tone} id={p.name.toLowerCase()} className={`l so-plan ${i % 2 ? "flip" : ""}`}>
          <div className="top">
            <h2 className="h104">{p.name}</h2>
            <p className="lead">{p.who}</p>
          </div>
          <Ln x={i % 2 ? "r" : "l"} />
          <div className="what">
            {p.plus ? <p className="plus">{p.plus}</p> : null}
            <dl>
              {p.items.map(([what, how]) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>{how}</dd>
                </div>
              ))}
            </dl>
            <Btn href={`/start-project?plan=local-${p.name.toLowerCase()}`} tone={p.tone === "canola" ? "blue" : undefined}>
              Choose {p.name}, {formatRand(localPlans[i].monthly)} a month
            </Btn>
          </div>
        </Sec>
      ))}
      <Sec tone="soil" className="l so-table">
        <h2 className="h80">Side by side.</h2>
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
        <Ln x="r" at={470} on="d" />
      </Sec>
      <Sec tone="crop" className="l so-terms">
        <Quote size={52} />
        <Faq title="The terms,/plainly." items={FAQ} />
      </Sec>
    </Shell>
  );
}
