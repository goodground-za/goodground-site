import type { Metadata } from "next";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { FAQSchema } from "@/components/Schema";
import { Close, Faq, Hero, Page } from "@/components/v3/ui";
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

const GROUPS: { title: string; items: [string, string][] }[] = [
  {
    title: "Monthly/plans.",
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
    items: [
      ["Is SEO included?", "The basics are in every website we build."],
      ["Can you get me to number one?", "Nobody honest can promise that."],
      ["Does AI recommend my business?", "We can check. The first one is free."],
      ["Do you work outside the Garden Route?", "Yes, across South Africa."],
    ],
  },
  {
    title: "Ads.",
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
    <Page close={<Close title="Still/wondering?" text="Ask us anything. We reply within 1 to 2 business days." action={{ label: "Ask us", href: "/contact" }} />}>
      <BreadcrumbSchema trail={[{ name: "FAQ", path }]} />
      <FAQSchema items={GROUPS.flatMap((g) => g.items.map(([question, answer]) => ({ question, answer })))} id="faq-page-faq" />
      <Hero tone="mint" kick="FAQ" title="Ask away." lead="Short answers to what people ask us most." />
      {GROUPS.map((g, i) => (
        <Faq key={g.title} title={g.title} items={g.items} more={false} id={`group-${i + 1}`} />
      ))}
    </Page>
  );
}
