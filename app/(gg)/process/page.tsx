import type { Metadata } from "next";
import Image from "next/image";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { Close, Lines, Ln, Sec, Shell, type Tone } from "@/components/so/ui";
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

const BriefArt = () => (
  <div className="art form" aria-hidden="true">
    <b>Your brief</b>
    {[
      ["Business", "Point Break Surf Academy"],
      ["What should the site do?", "Book surf lessons"],
      ["Pages", "Lessons, camps, gallery, contact"],
    ].map(([k, v]) => (
      <p key={k}>
        <span>{k}</span>
        <i>{v}</i>
      </p>
    ))}
  </div>
);
const PlanArt = () => (
  <div className="art wire" aria-hidden="true">
    <div>
      <i />
      <i />
      <i />
      <i />
    </div>
    <p>
      <span>Learn to ride the</span>
      <span>world’s best</span>
      <span>right-hand break.</span>
      <i />
    </p>
    <div>
      <i />
      <i />
      <i />
    </div>
  </div>
);
const SetupArt = () => (
  <ul className="art list" aria-hidden="true">
    {["Domain connected", "Hosting ready", "Backups on", "Secure connection on", "Forms delivering"].map((t) => (
      <li key={t}>{t}</li>
    ))}
  </ul>
);
const SiteArt = ({ grey }: { grey?: boolean }) => (
  <Image src="/so/point-break.webp" width={1424} height={890} alt="" sizes="(min-width: 760px) 42vw, 82vw" className={grey ? "art grey" : "art"} />
);

const STEPS: { tone: Tone; title: string; text: string; you: string; get: string; art: React.ReactNode }[] = [
  { tone: "blue", title: "1. Brief", text: "We send a short form and go through it with you on a call.", you: "Tell us about your business.", get: "Dates for every stage.", art: <BriefArt /> },
  { tone: "canola", title: "2. Plan", text: "We map the skeleton and the design direction in Figma.", you: "Comment on it, right on the page.", get: "A layout you can see before we build.", art: <PlanArt /> },
  { tone: "ink", title: "3. Set up", text: "We put your domain, hosting and backend in place.", you: "Share your logins if you already have a domain.", get: "A domain in your own name.", art: <SetupArt /> },
  { tone: "crop", title: "4. Build and test", text: "We build on a private test site and check it on phones, tablets and desktops.", you: "Open the link and send us your changes.", get: "A finished site only you can see.", art: <SiteArt grey /> },
  { tone: "blue", title: "5. Launch", text: "We push it live when you say yes.", you: "Approve it.", get: "A complete handoff pack.", art: <SiteArt /> },
];

export default function ProcessPage() {
  return (
    <Shell tone="soil" here={path} close={<Close title="Ready when/you are." />}>
      <BreadcrumbSchema trail={[{ name: "Our process", path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Sec tone="soil" className="so-top so-proc-top">
        <h1 className="h110">
          <Lines text="Live in 10 to 15/working days." />
        </h1>
        <p className="lead">Counted from the day we have your deposit and your brief.</p>
        <Ln t="start" x="r" at={400} on="d" />
        <Ln t="start" x="r" at={310} on="m" />
      </Sec>
      {STEPS.map((s, i) => (
        <Sec tone={s.tone} className="l so-ground" key={s.title}>
          {i === 0 ? <Ln x="l" at={44} on="m" /> : null}
          <div className="txt">
            <h2>{s.title}</h2>
            <Ln x={i % 2 ? "r" : "l"} on="d" />
            <p className="lead">{s.text}</p>
            <dl>
              <dt>You do</dt>
              <dd>{s.you}</dd>
              <dt>You get</dt>
              <dd>{s.get}</dd>
            </dl>
          </div>
          {s.art}
        </Sec>
      ))}
      <Sec tone="canola" className="l so-pack">
        <h2 className="h64">
          <Lines text="What is in your/handoff pack." />
        </h2>
        <ul>
          <li>Your logins</li>
          <li>Your files</li>
          <li>A short guide to your site</li>
          <li>Google Search Console, set up</li>
          <li>Analytics, set up</li>
        </ul>
        <Ln x="r" at={480} on="d" />
      </Sec>
    </Shell>
  );
}
