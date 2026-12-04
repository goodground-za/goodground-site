import type { Metadata } from "next";
import Image from "next/image";

import { HomeSchema, ServicesSchema } from "@/components/Schema";
import { Btn, Card, Close, Ln, Lines, PaintedLogo, Plots, Quote, Sec, Shell } from "@/components/so/ui";
import { services } from "@/content/services";

export const metadata: Metadata = {
  title: "Website Development in South Africa | GoodGround",
  description:
    "An AI-assisted web design agency in South Africa. One team plans, builds, launches and looks after your website, from R950 a month on a 12-month plan.",
  alternates: { canonical: "/" },
};

const STEPS = [
  { title: "1. Brief", text: "Tell us about your business. We collect everything the site needs.", src: "/so/stage1.webp" },
  { title: "2. Plan", text: "You see the skeleton and design direction in Figma.", src: "/so/stage2.webp" },
  { title: "3. Set up", text: "Hosting, domain and the technical backend go in.", src: "/so/stage3.webp" },
  { title: "4. Build and test", text: "We build on a test site and check every page.", src: "/so/renovation-grey.webp" },
  { title: "5. Launch", text: "You approve, we go live, you get a full handoff pack.", src: "/so/renovation.webp" },
];

export default function HomePage() {
  return (
    <Shell
      tone="soil"
      home
      close={
        <Close
          title="Let’s grow yours."
          end={false}
          top={
            <div className="so-home-plots" id="plans">
              <Plots />
              <Ln t="start" x="r" />
              <div className="rest" />
              <Ln t="end" />
            </div>
          }
        />
      }
    >
      {/* The painted logo is a CSS background, so it is asked for early here. */}
      <link rel="preload" as="image" href="/so/logo-stacked.webp" media="(max-width: 759px)" />
      <link rel="preload" as="image" href="/so/logo-wide.webp" media="(min-width: 760px)" />
      <HomeSchema />
      <ServicesSchema services={services} />
      <section className="soil so-home-hero">
        <PaintedLogo first />
        <div className="in">
          <h1>
            <Lines text="AI-assisted/web design,/start to finish." />
          </h1>
          <div className="go">
            <p className="lead">One team plans it, builds it, launches it and looks after it.</p>
            <Btn href="/start-project" tone="blue">
              Start my website
            </Btn>
            <p>From R950 a month on a 12-month plan.</p>
          </div>
          <Ln t="start" x="r" at={748} on="d" />
          <Ln t="start" x="r" at={716} on="m" />
        </div>
      </section>

      <Sec tone="blue" className="so-how">
        <div className="so-steps-head">
          <h2 className="h100">
            <Lines text="One line from/brief to live." />
          </h2>
        </div>
        <Ln x="l" at={196} on="m" />
        <ol className="so-steps">
          {STEPS.map((s, i) => (
            <li className="so-step" key={s.title}>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
              <Image src={s.src} width={960} height={600} alt="" sizes="(min-width: 760px) 34vw, 82vw" />
              <Ln x={i % 2 ? "r" : "l"} on="d" />
            </li>
          ))}
        </ol>
      </Sec>

      <Sec tone="canola" className="l so-look">
        <h2 className="h100 so-look-title">
          <Lines text="Have a look/around." />
        </h2>
        <div className="so-cards">
          <Card href="/work/renovation-solutions" src="/so/renovation.webp" name="Renovation Solutions" kind="Client build" w={760} x={120} y={557} rot={-3.1} />
          <Card href="/work/point-break-surf" src="/so/point-break.webp" name="Point Break Surf Academy" kind="Concept build" w={540} x={821} y={69} rot={3.7} />
          <Card href="/work/b3tter-bottle" src="/so/b3tter.webp" name="B3TTER" kind="Concept build" w={480} x={835} y={509} rot={-2} />
          <Card href="/work/sunbird-early-learners" src="/so/sunbird.webp" name="Sunbird Early Learners" kind="Concept build" w={520} x={821} y={884} rot={-3.4} />
        </div>
        <Ln x="r" at={640} on="d" />
      </Sec>

      <Sec tone="crop" className="l so-said">
        <Quote />
      </Sec>
    </Shell>
  );
}
