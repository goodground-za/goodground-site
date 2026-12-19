import type { Metadata } from "next";
import Link from "next/link";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { FAQSchema } from "@/components/Schema";
import { formatRand } from "@/components/gg/format";
import { Plans } from "@/components/v3/Plans";
import { Close, Faq, Hero, Lines, Page, Review, Sec, type Tone } from "@/components/v3/ui";
import { newBusinessOffer } from "@/content/newBusinessOffer";
import { localPlans, planTotal } from "@/content/pricing";
import { site } from "@/content/site";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "Website Plans and Prices, South Africa | GoodGround" };
const description = "Website plans from R11 400 once off, or R950 a month for 12 months. Monthly changes included, and we set up hosting in your own name. See what is in each plan.";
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
const DETAIL: { name: string; tone: Tone; who: string; plus?: string; items: [string, string][] }[] = [
  {
    name: "Start",
    tone: "ink",
    who: "For trades and solo businesses that need to be found.",
    items: [
      ["Up to 5 pages", "Such as home, services and contact. Polished by hand, with POPIA notices."],
      ["Your web address", "A .co.za domain, registered in your name."],
      ["Hosting in your name", "We set it up in your own account, with daily backups. You pay the hosting company directly, usually about R100 a month."],
      ["Google profile", "We set up your Google Business Profile and help you get Google to verify it."],
      ["AI snapshot", "Every quarter, we check if AI assistants mention your business."],
      ["1 change a month", "New prices, photos or opening hours? Send them and we update the site."],
    ],
  },
  {
    name: "Plus",
    tone: "brown",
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
    tone: "orange",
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
  ["Once off", ...localPlans.map((p) => formatRand(planTotal(p.monthly)))] as [string, string, string, string],
  ["Or monthly, for 12 months", ...localPlans.map((p) => `${formatRand(p.monthly)} a month`)] as [string, string, string, string],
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
  ["What do I pay to start?", "Paying once off, a 50% deposit secures your slot. Paying monthly, one month’s fee starts your build. The total is the same either way, and no VAT is added."],
  ["How do I pay?", "Every payment goes through PayFast."],
  ["How long does it take?", "10 to 15 working days, once we have your deposit and your brief."],
  ["What if I cancel early?", "Plans run for 12 months. Cancel before then and you pay what is left of the website’s full price. Your hosting and domain are already in your name, so they stay with you."],
  ["Is hosting included?", "No. Your hosting is in your own name and you pay the hosting company directly, usually about R100 a month. We set it all up for you."],
  ["Can I add business email?", "Yes, R49 a month for each mailbox."],
  ["What is Visibility Watch?", "The monthly AI visibility report on its own, R199 a month, for sites we’ve built."],
  ["What if I need something bigger?", "Ask us for a quote. Once you accept it, that’s the price."],
];

export default function PricingPage() {
  return (
    <Page close={<Close title="Not sure/which?" text="Tell us about your business and we’ll tell you which plan fits. No pressure, no jargon." action={{ label: "Help me pick", href: "/start-project?plan=local-help" }} />}>
      <BreadcrumbSchema trail={[{ name: "Plans", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <FAQSchema items={FAQ.map(([question, answer]) => ({ question, answer }))} id="pricing-faq" />

      <Hero tone="ink" kick="Website design prices" title="A website that’s/easy to start." lead="Three plans, one price each. Pay once off with a 50% deposit to secure your slot, or monthly from R950 for 12 months. No VAT is added." />

      <section className="v3-plans tight-top" id="plans">
        <div className="in">
          <Plans />
        </div>
      </section>

      {DETAIL.map((p, i) => (
        <Sec key={p.name} tone={p.tone} id={p.name.toLowerCase()} className="v3-plan-detail">
          <div className="v3-split">
            <div>
              <p className="v3-kick">
                {formatRand(planTotal(localPlans[i].monthly))} once off, or {formatRand(localPlans[i].monthly)} a month for 12 months
              </p>
              <Lines text={p.name} className="h-xl" />
              <p className="lead-txt" data-reveal>
                {p.who}
              </p>
              <div data-reveal style={{ marginTop: 32 }}>
                <a className="v3-btn on-tone" href={`/start-project?plan=local-${p.name.toLowerCase()}`}>
                  Choose {p.name}
                </a>
              </div>
            </div>
            <div>
              {p.plus ? <p className="v3-plus">{p.plus}</p> : null}
              <ul className="v3-tiles two" data-stagger>
                {p.items.map(([what, how], n) => (
                  <li key={what} style={{ "--i": n } as React.CSSProperties}>
                    <strong>{what}</strong>
                    <p>{how}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Sec>
      ))}

      <Sec tone="white" label="Plans side by side">
        <div className="v3-head">
          <Lines text="Side by side." className="h-l" />
        </div>
        <div className="v3-table-wrap" data-reveal tabIndex={0} role="region" aria-label="Plans compared">
          <table className="v3-table">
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
                    <td key={i} className={c === "Not included" ? "no" : undefined}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Sec>

      {newBusinessOffer.open && (
        <Sec tone="white" className="tight" label="New business offer">
          <div className="v3-panel t-butter v3-offer" data-reveal>
            <Lines text="New business?/First month free." className="h-l" />
            <div>
              <p className="lead-txt">
                On the Start plan, with a business mailbox free for 12 months. Two new businesses a month.
              </p>
              <div className="go">
                <Link className="v3-btn ink" href="/start-project?offer=new-business&ref=pricing-monthly">
                  Claim the offer
                </Link>
                <Link className="v3-link" href="/website-launch">
                  See how it works
                </Link>
              </div>
            </div>
          </div>
        </Sec>
      )}

      <Sec tone="lav" id="custom" label="Custom builds">
        <div className="v3-head">
          <div>
            <p className="v3-kick">Custom builds</p>
            <Lines text="Need something/bigger?" className="h-l" />
          </div>
          <p className="lead-txt">More than 15 pages, online bookings, a calculator or something else the plans don’t cover. Tell us what you need and we’ll send a price, usually within a day or two. Once you accept it, that’s the price.</p>
        </div>
        <div className="go-row">
          <Link className="v3-btn" href="/start-project?intent=quote&service=new-website">
            Ask for a quote
          </Link>
        </div>
      </Sec>

      <Review />
      <Faq title="The terms,/plainly." items={FAQ} id="terms" />
    </Page>
  );
}
