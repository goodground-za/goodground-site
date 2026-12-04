import type { ReactNode } from "react";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { FAQSchema } from "@/components/Schema";
import { servicePages } from "@/content/servicePages";
import { site } from "@/content/site";
import { Btn, Close, Faq, Lines, Ln, Sec, Shell, type Tone } from "./ui";

type Action = { label: string; href: string };
type Data = {
  tones: [Tone, Tone, Tone, Tone];
  h1: string;
  lead: string;
  go: Action;
  points: [string, string][];
  deal: { title: string; text: string; go: Action };
  faq: [string, string][];
  close: string;
  /** The line draws this, in a 540 unit wide box, and leaves on the right. */
  icon: string;
};

const ads = (name: string): Action => ({ label: "Ask about ads", href: `mailto:${site.email}?subject=${encodeURIComponent(name)}` });
const OWN: [string, string] = ["Who owns the ad account?", "You do, always."];

const DATA: Record<string, Data> = {
  seo: {
    tones: ["crop", "blue", "canola", "crop"],
    h1: "Be the one/they find.",
    lead: "SEO for small businesses in South Africa.",
    go: { label: "Check my site", href: "/start-project?intent=seo-audit&service=not-sure&ref=service-seo" },
    points: [
      ["Built in from day one.", "Every website we build has the basics done properly."],
      ["Found in your town.", "Pages for what you do and where you do it."],
      ["Quick and clear.", "Easy for people to use, and for Google to read."],
    ],
    deal: {
      title: "Already have/a website?",
      text: "Advanced SEO starts at R3 000. We check your site first.",
      go: { label: "Check my site", href: "/start-project?intent=seo-audit&service=not-sure&ref=service-seo" },
    },
    faq: [
      ["How long does it take?", "Fixes can help within weeks. Competitive searches take months."],
      ["Can you get me to number one?", "Nobody honest can promise that. We do the work that gives you the best chance."],
      ["Can you fix a site you didn’t build?", "Often. We check it first and tell you what can be fixed."],
    ],
    close: "Let’s get you/found.",
    icon: "M230 60 C324 60 400 136 400 230 C400 324 324 400 230 400 C136 400 60 324 60 230 C60 136 136 60 230 60|M350 350 L470 470 C515 515 540 545 540 620",
  },
  "google-ads": {
    tones: ["blue", "canola", "crop", "blue"],
    h1: "They’re/searching/right now.",
    lead: "Google Ads, run by the team that builds websites.",
    go: ads("Google Ads"),
    points: [
      ["The right searches.", "People ready to call, not people just looking."],
      ["A page that fits the ad.", "So the click you paid for isn’t wasted."],
      ["One plain report.", "What you spent, and the enquiries it brought."],
    ],
    deal: { title: "No long/contract.", text: "Month to month, with 30 days’ notice. You set the ad budget.", go: ads("Google Ads") },
    faq: [
      ["How much should I spend?", "Start with what you’re comfortable with. Spend more only when it pays off."],
      ["Do I need a new website first?", "Not always. If yours needs work, we tell you before you spend."],
      OWN,
    ],
    close: "Be there when/they search.",
    icon: "M60 420 L200 270 L300 360 L480 120|M345 110 L490 110 L490 255|M0 530 L430 530 C500 530 540 570 540 640",
  },
  "meta-ads": {
    tones: ["canola", "blue", "crop", "canola"],
    h1: "Boosting/posts isn’t/a plan.",
    lead: "Facebook and Instagram ads that lead somewhere.",
    go: ads("Meta Ads"),
    points: [
      ["The right people.", "Your area, and your kind of customer."],
      ["Made for the feed.", "We write and design the ads for you."],
      ["A second chance.", "We follow up with people who looked but didn’t enquire."],
    ],
    deal: { title: "No long/contract.", text: "Month to month, with 30 days’ notice. You set the ad budget.", go: ads("Meta Ads") },
    faq: [
      ["Google or Meta?", "Google reaches people who are searching. Meta reaches them before they search."],
      ["Do I need lots of followers?", "No. Ads reach people who don’t follow you yet."],
      OWN,
    ],
    close: "Get into/their feed.",
    icon: "M170 30 L370 30 C403 30 430 57 430 90 L430 510 C430 543 403 570 370 570 L170 570 C137 570 110 543 110 510 L110 90 C110 57 137 30 170 30|M270 390 C195 330 165 290 165 245 C165 208 190 188 218 188 C243 188 260 203 270 223 C280 203 297 188 322 188 C350 188 375 208 375 245 C375 290 345 330 270 390|M430 460 C505 460 540 500 540 580",
  },
  "website-redesign": {
    tones: ["blue", "crop", "canola", "blue"],
    h1: "You’ve/outgrown/your website.",
    lead: "We keep what works and rebuild the rest.",
    go: { label: "Get a fixed quote", href: "/start-project?intent=quote&service=redesign&ref=service-website-redesign" },
    points: [
      ["We check it first.", "So nothing useful gets thrown away."],
      ["Your links keep working.", "Old pages lead to the right new ones."],
      ["Your words come along.", "We move your content across for you."],
    ],
    deal: {
      title: "One fixed/price.",
      text: "Pay half now and half when it’s done, or spread it over 12 months.",
      go: { label: "Get a fixed quote", href: "/start-project?intent=quote&service=redesign&ref=service-website-redesign" },
    },
    faq: [
      ["Will I lose my place on Google?", "It can dip for a short while. We plan the move to protect it."],
      ["Do you need my old files?", "No. We build the new site fresh."],
      ["What if I only need a few pages fixed?", "Then we’ll say so, and quote for that."],
    ],
    close: "Time for/a new one.",
    icon: "M90 50 L440 50 C473 50 500 77 500 110 L500 420 C500 453 473 480 440 480 L90 480 C57 480 30 453 30 420 L30 110 C30 77 57 50 90 50|M30 170 L500 170|M120 275 L270 275|M120 375 L390 375|M500 400 C530 410 540 450 540 560",
  },
  "ux-design": {
    tones: ["crop", "blue", "canola", "crop"],
    h1: "One clear/next step.",
    lead: "Design that shows people where to go.",
    go: { label: "Start my website", href: "/start-project" },
    points: [
      ["Planned before it’s drawn.", "We start with what your customer came to do."],
      ["Phone first.", "If it works on a small screen, it works anywhere."],
      ["Easy for everyone.", "Readable text, simple forms and no guessing."],
    ],
    deal: { title: "It’s in/every site.", text: "Design comes with every website we build.", go: { label: "See the plans", href: "/pricing" } },
    faq: [
      ["Will I see the design first?", "Yes. You see the skeleton and design direction in Figma."],
      ["Can I buy design on its own?", "Tell us what you need and we’ll quote for it."],
      ["Can you improve the site I have?", "Sometimes. If a rebuild makes more sense, we’ll say so."],
    ],
    close: "Make it/obvious.",
    icon: "M0 260 C40 60 200 60 200 240 C200 420 40 430 60 290 C80 130 310 100 310 270 C310 420 160 430 190 310 C220 190 370 190 385 290 C395 360 425 390 455 400 C515 420 540 450 540 540",
  },
};

/** The opening of a service page: the promise, and a drawing the line makes. */
export function Hero({ tone, h1, lead, go, from, icon }: { tone: Tone; h1: string; lead: string; go: Action; from?: string; icon: string }) {
  return (
    <section className={`${tone} so-ind-hero`}>
      <div className="in">
        <div className="copy">
          <h1>
            <Lines text={h1} />
          </h1>
          <p className="lead">{lead}</p>
          <Btn href={go.href} tone={tone === "canola" ? "blue" : "white"}>
            {go.label}
          </Btn>
          {from ? <p className="from">{from}</p> : null}
        </div>
        <div className="so-icon" data-ln="path" data-w="540" data-join="r" data-d={icon} />
      </div>
    </section>
  );
}

export function Points({ tone, items, id, children }: { tone: Tone; items: [string, string][]; id?: string; children?: ReactNode }) {
  return (
    <Sec tone={tone} className="l so-points" id={id}>
      {children ?? (
        <>
          <Ln x="l" at={150} on="d" />
          <Ln x="l" at={48} on="m" />
        </>
      )}
      {items.map(([title, text]) => (
        <div className="so-split beside" key={title}>
          <h2 className="h56">{title}</h2>
          <p className="lead">{text}</p>
        </div>
      ))}
    </Sec>
  );
}

/** Breadcrumb, Service and FAQ data for search engines. */
export function ServiceData({ name, description, path, faq }: { name: string; description: string; path: string; faq: [string, string][] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${site.url}${path}#service`,
    name,
    description,
    provider: { "@id": `${site.url}/#organization` },
    areaServed: { "@type": "Country", name: "South Africa" },
    url: `${site.url}${path}`,
  };
  return (
    <>
      <BreadcrumbSchema trail={[{ name, path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <FAQSchema items={faq.map(([question, answer]) => ({ question, answer }))} id={`${path.split("/").pop()}-faq`} />
    </>
  );
}

export function Service({ slug }: { slug: string }) {
  const p = DATA[slug];
  const entry = servicePages.find((e) => e.slug === slug)!;
  return (
    <Shell tone={p.tones[0]} close={<Close title={p.close} action={p.go} />}>
      <ServiceData name={entry.title} description={entry.metaDescription} path={`/services/${slug}`} faq={p.faq} />
      <Hero tone={p.tones[0]} h1={p.h1} lead={p.lead} go={p.go} icon={p.icon} />
      <Points tone={p.tones[1]} items={p.points} />
      <Sec tone={p.tones[2]} className="l so-offer">
        <div className="so-split beside">
          <h2 className="h80">
            <Lines text={p.deal.title} />
          </h2>
          <div>
            <p className="lead">{p.deal.text}</p>
            <Btn href={p.deal.go.href} tone={p.tones[2] === "canola" ? "blue" : "white"}>
              {p.deal.go.label}
            </Btn>
          </div>
        </div>
        <Ln x="r" at={430} on="d" />
      </Sec>
      <Sec tone={p.tones[3]} className="l so-ask">
        <Faq title="People/ask us." items={p.faq} />
      </Sec>
    </Shell>
  );
}
