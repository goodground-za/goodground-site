import type { Metadata } from "next";
import Image from "next/image";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { Close, Hero, Lines, Page, Review, Sec, type Tone } from "@/components/v3/ui";
import { site } from "@/content/site";
import { pageSocialMeta } from "@/lib/metadata";

const title = { absolute: "Our Process | How We Build Websites | GoodGround" };
const description = "How a GoodGround website gets built, from brief to launch, in 10 to 15 working days: what you do and what you get at each of the five steps.";
const path = "/process";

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
  name: "Our process",
  url: `${site.url}${path}`,
  isPartOf: { "@id": `${site.url}/#website` },
};

const STEPS: { tone: Tone; n: string; title: string; text: string; you: string; get: string; src: string; alt: string }[] = [
  { tone: "lav", n: "01", title: "Brief", text: "We send a short form and go through it with you on a call.", you: "Tell us about your business.", get: "Dates for every stage.", src: "/v3/step-brief-designer.webp", alt: "A café owner pointing at a page layout a GoodGround designer is sketching" },
  { tone: "butter", n: "02", title: "Plan", text: "We map the page layout and the design direction in Figma.", you: "Comment on it, right on the page.", get: "A layout you can see before we build.", src: "/v3/step-plan.webp", alt: "A guesthouse owner pointing at a website layout on a large screen" },
  { tone: "ink", n: "03", title: "Set up", text: "We put your domain, hosting and backend in place.", you: "If you already have a domain, add us as a user. Never send passwords.", get: "A domain in your own name.", src: "/v3/step-setup.webp", alt: "A surf school owner on a laptop outside her surfboard shed by the sea" },
  { tone: "mint", n: "04", title: "Build and test", text: "We build on a private test site and check it on phones, tablets and desktops.", you: "Open the link and send us your changes.", get: "A finished site only you can see.", src: "/v3/step-build.webp", alt: "A website being built on a laptop, with the phone version beside it" },
  { tone: "peach", n: "05", title: "Launch", text: "We push it live when you say yes.", you: "Approve it.", get: "A complete handoff pack.", src: "/v3/step-launch.webp", alt: "A salon owner smiling at her new website on her phone" },
];

const PACK = ["Your logins", "Your files", "A short guide to your site", "Google Search Console, set up", "Analytics, set up"];

export default function ProcessPage() {
  return (
    <Page close={<Close title="Ready when/you are." />}>
      <BreadcrumbSchema trail={[{ name: "Our process", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero tone="lav" kick="Our web design process" title="Built in 10 to 15/working days." lead="Counted from the day we have your deposit and your brief. Five stages, and you know the date of each one before we start. Your site goes live when you approve it." />

      <Sec tone="white" className="tight" label="The five stages">
        <ol className="v3-stages">
          {STEPS.map((s) => (
            <li className={`v3-stage t-${s.tone}`} key={s.n}>
              <div>
                <span className="n">{s.n}</span>
                <h2>{s.title}</h2>
                <p className="lead-txt">{s.text}</p>
                <dl>
                  <div>
                    <dt>You do</dt>
                    <dd>{s.you}</dd>
                  </div>
                  <div>
                    <dt>You get</dt>
                    <dd>{s.get}</dd>
                  </div>
                </dl>
              </div>
              <div className="pic">
                <Image src={s.src} alt={s.alt} width={1536} height={2048} sizes="(min-width: 900px) 40vw, 90vw" />
              </div>
            </li>
          ))}
        </ol>
      </Sec>

      <Sec tone="forest" label="Your handoff pack">
        <div className="v3-split">
          <div>
            <p className="v3-kick">When you go live</p>
            <Lines text="What is in your/handoff pack." className="h-l" />
          </div>
          <ul className="v3-ticks big" data-stagger>
            {PACK.map((t, n) => (
              <li key={t} style={{ "--i": n } as React.CSSProperties}>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </Sec>

      <Review line="comms" />
    </Page>
  );
}
