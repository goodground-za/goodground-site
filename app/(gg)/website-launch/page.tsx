import type { Metadata } from "next";

import { Points, ServiceData, ServiceTop } from "@/components/v3/Service";
import { Close, Faq, Page } from "@/components/v3/ui";
import { newBusinessOffer } from "@/content/newBusinessOffer";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: newBusinessOffer.seo.title };
const description = newBusinessOffer.seo.description;
const path = newBusinessOffer.path;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  ...pageSocialMeta({ title, description, path }),
};

const MONTHS: [string, string][] = [
  ["To start: R950", "Your deposit. It pays for month 2."],
  ["Month 1: free", "Nothing more to pay."],
  ["Month 3: R950", "The same every month, to the end of your 12-month plan."],
];

const FAQ: [string, string][] = [
  ["Who can get it?", "New businesses without a website. It’s not for redesigns."],
  ["I have a Facebook page. Can I still get it?", "Yes. A Facebook page is not a website."],
  ["What do I pay to start?", "A deposit of R950. It pays for your second month."],
  ["What else is free?", "A business mailbox, for 12 months."],
  ["How many spaces are there?", "Two a month. When they’re gone, you join the waitlist."],
];

const go = { label: "Claim the offer", href: "/start-project?offer=new-business&ref=offer" };

export default function OfferPage() {
  return (
    <Page close={<Close title="Put down/roots." action={go} />}>
      <ServiceData name={newBusinessOffer.name} description={description} path={path} faq={FAQ} />
      <ServiceTop
        tone="butter"
        kick="Website offer for new businesses"
        h1="New business?/First month/free."
        lead="Your first website, on the Start plan."
        go={go}
        from="R950 a month after that, on a 12-month plan."
        icon="M270 560 L270 250|M270 345 C270 215 170 150 60 160 C60 275 150 345 270 345|M270 250 C270 130 360 70 480 80 C480 190 390 250 270 250|M0 560 L430 560 C500 560 540 600 540 680"
      />
      <Points title="What/you pay." items={MONTHS} />
      <Faq title="The offer,/plainly." items={FAQ} more={false} />
    </Page>
  );
}
