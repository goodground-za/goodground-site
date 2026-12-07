import type { Metadata } from "next";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { FAQSchema } from "@/components/Schema";
import { Close, Faq, Ln, Sec, Shell, type Tone } from "@/components/so/ui";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "Frequently Asked Questions | GoodGround" };
const description = "Short answers about website plans, prices, deposits, timelines, SEO and ads, before you start with GoodGround.";
const path = "/faq";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  ...pageSocialMeta({ title, description, path }),
};

/** `side` is where the line runs past the group on desktop. */
const GROUPS: { title: string; tone: Tone; side: "l" | "r"; items: [string, string][] }[] = [
  {
    title: "Monthly/plans.",
    tone: "blue",
    side: "l",
    items: [
      ["What’s included?", "Your website, your Google Business Profile and changes every month."],
      ["Is hosting included?", "No. Your hosting is in your own name and you pay the hosting company directly, usually about R100 a month. We set it all up for you."],
      ["What do I pay to start?", "One month’s fee as a deposit. No VAT is added."],
      ["How long does it take?", "10 to 15 working days, once we have your deposit and your brief."],
      ["What if I cancel early?", "Plans run for 12 months. Cancel before then and you pay what is left of the website’s full price. Your hosting and domain are already in your name, so they stay with you."],
    ],
  },
  {
    title: "Custom/websites.",
    tone: "canola",
    side: "r",
    items: [
      ["Plan or custom?", "A plan gets you online and found. Go custom for special features or a bigger site."],
      ["How do I pay?", "One fixed price. Pay half to start and half when it’s done, or spread it over 12 months."],
      ["How long does it take?", "1 to 6 weeks, depending on the size."],
      ["What if I want to add something?", "We quote for it first. The price never changes without you knowing."],
      ["What if I cancel partway?", "The rest of the agreed price is still due."],
      ["Who looks after it?", "We can. A monthly Care Plan keeps it online and up to date."],
    ],
  },
  {
    title: "Getting/found.",
    tone: "crop",
    side: "l",
    items: [
      ["Is SEO included?", "The basics are in every website we build."],
      ["Can you get me to number one?", "Nobody honest can promise that."],
      ["Does AI recommend my business?", "We can check. The first one is free."],
      ["Do you work outside the Garden Route?", "Yes, across South Africa."],
    ],
  },
  {
    title: "Ads.",
    tone: "blue",
    side: "r",
    items: [
      ["How much should I spend?", "Start with what you’re comfortable with. Spend more only when it pays off."],
      ["Google or Meta?", "Google reaches people who are searching. Meta reaches them before they search."],
      ["Is there a long contract?", "Not for ads. It’s month to month, with 30 days’ notice."],
      ["Who owns the ad account?", "You do, always."],
    ],
  },
];

export default function FaqPage() {
  return (
    <Shell tone="soil" close={<Close title="Still/wondering?" action={{ label: "Ask us", href: "/contact" }} />}>
      <BreadcrumbSchema trail={[{ name: "FAQ", path }]} />
      <FAQSchema items={GROUPS.flatMap((g) => g.items.map(([question, answer]) => ({ question, answer })))} id="faq-page-faq" />
      <Sec tone="soil" className="so-top so-talk">
        <h1>Ask away.</h1>
        <p className="lead">Short answers to what people ask us most.</p>
        <Ln t="start" x="r" at={300} on="d" />
        <Ln t="start" x="r" at={210} on="m" />
      </Sec>
      {GROUPS.map((g, i) => (
        <Sec key={g.title} tone={g.tone} className="l so-ask so-group">
          <Ln x={g.side} at={110} on="d" />
          {i ? null : <Ln x="l" at={44} on="m" />}
          <div className={g.side === "l" ? "beside" : undefined}>
            <Faq title={g.title} items={g.items} />
          </div>
        </Sec>
      ))}
    </Shell>
  );
}
