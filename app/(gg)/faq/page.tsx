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
      ["What do I pay to start?", "Paying once off, a 50% deposit secures your slot. Paying monthly, one month’s fee starts your build. The total is the same either way, and no VAT is added."],
      ["How do I pay?", "Every payment goes through PayFast."],
      ["How long does it take?", "10 to 15 working days, once we have your deposit and your brief."],
      ["What if I cancel early?", "Plans run for 12 months. Cancel before then and you pay what is left of the website’s full price. Your hosting and domain are already in your name, so they stay with you."],
    ],
  },
  {
    title: "Bigger/sites.",
    items: [
      ["Plan or custom?", "A plan gets you online and found. Ask for a quote if you need more than 15 pages or special features."],
      ["How is a custom build priced?", "We send you a price first. Once you accept it, that’s the price."],
      ["What if I want to add something?", "We quote for it first. The price never changes without you knowing."],
    ],
  },
  {
    title: "Getting/found.",
    items: [
      ["Is SEO included?", "The basics are in every website we build."],
      ["Can you get me to number one?", "Nobody honest can promise that."],
      ["Does AI recommend my business?", "We can check. The first one is free."],
      ["Do you work outside George?", "Yes. We build websites for businesses all over South Africa, and the whole process runs online."],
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
      <Hero tone="mint" kick="Web design questions" title="Ask away." lead="Short answers to what people ask us most." />
      {GROUPS.map((g, i) => (
        <Faq key={g.title} title={g.title} items={g.items} more={false} id={`group-${i + 1}`} />
      ))}
    </Page>
  );
}
