import type { Metadata } from "next";
import Image from "next/image";

import { HomeSchema, ServicesSchema } from "@/components/Schema";
import { Panels } from "@/components/so/Panels";
import { Btn, Card, Close, Kick, Ln, Lines, PaintedLogo, Plots, Quote, Sec, Shell } from "@/components/so/ui";
import { services } from "@/content/services";

export const metadata: Metadata = {
  title: "Website Development in South Africa | GoodGround",
  description:
    "An AI-assisted web design agency in South Africa. One team plans, builds, launches and looks after your website, from R950 a month on a 12-month plan.",
  alternates: { canonical: "/" },
};

const STEPS = [
  { title: "1. Brief", text: "Tell us about your business. We collect everything the site needs.", tags: ["Short form", "A call with us", "Dates for every stage"], src: "/so/stage1.webp" },
  { title: "2. Plan", text: "You see the skeleton and design direction in Figma.", tags: ["Page layout", "Design direction", "Your comments"], src: "/so/stage2.webp" },
  { title: "3. Set up", text: "Hosting, domain and the technical backend go in.", tags: ["Domain in your name", "Hosting", "Backups"], src: "/so/stage3.webp" },
  { title: "4. Build and test", text: "We build on a test site and check every page.", tags: ["Private test site", "Phones and desktops", "Your changes"], src: "/so/renovation-grey.webp" },
  { title: "5. Launch", text: "You approve, we go live, you get a full handoff pack.", tags: ["Your yes", "Go live", "Handoff pack"], src: "/so/renovation.webp" },
];

/** The plain facts, said big. Every one is on the pricing page too. */
const FACTS = [
  { big: "10–15", text: "working days to build your site" },
  { big: "R950", text: "a month to start, no VAT added" },
  { big: "1–6", text: "changes a month, depending on your plan" },
  { big: "Yours", text: "your domain and hosting, in your name" },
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
              <Plots kick="04" />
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
          <Kick n="01">How it works</Kick>
          <h2 className="h100">
            <Lines text="One line from/brief to live." />
          </h2>
          <ul className="so-facts">
            {FACTS.map((f) => (
              <li key={f.big}>
                <strong>{f.big}</strong>
                <span>{f.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <Ln x="l" at={514} on="m" />
        <ol className="so-steps">
          {STEPS.map((s, i) => (
            <li className="so-step" key={s.title}>
              <div>
                <h3>{s.title}</h3>
                {/* One block, so the line still passes between the heading and the text. */}
                <div>
                  <p>{s.text}</p>
                  <ul className="so-tags" aria-label={`${s.title.slice(3)}: what happens`}>
                    {s.tags.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <Image src={s.src} width={960} height={600} alt="" sizes="(min-width: 760px) 34vw, 82vw" />
              <Ln x={i % 2 ? "r" : "l"} on="d" />
            </li>
          ))}
        </ol>
      </Sec>

      <Sec tone="canola" className="l so-look">
        <div className="so-look-title">
          <Kick n="02">Our work</Kick>
          <h2 className="h100">
            <Lines text="Have a look/around." />
          </h2>
        </div>
        <div className="so-cards">
          <Card href="/work/renovation-solutions" src="/so/renovation.webp" name="Renovation Solutions" kind="Client build" w={760} x={120} y={557} rot={-3.1} />
          <Card href="/work/point-break-surf" src="/so/point-break.webp" name="Point Break Surf Academy" kind="Concept build" w={540} x={821} y={69} rot={3.7} />
          <Card href="/work/b3tter-bottle" src="/so/b3tter.webp" name="B3TTER" kind="Concept build" w={480} x={835} y={509} rot={-2} />
          <Card href="/work/sunbird-early-learners" src="/so/sunbird.webp" name="Sunbird Early Learners" kind="Concept build" w={520} x={821} y={884} rot={-3.4} />
        </div>
        <Ln x="r" at={640} on="d" />
      </Sec>

      <Sec tone="ink" className="l so-do">
        <div className="so-do__head">
          <div>
            <Kick n="03">Services</Kick>
            <h2 className="h100">
              <Lines text="More than/a website." />
            </h2>
          </div>
          <p className="lead">Want more people to find you? We do that too.</p>
        </div>
        <Panels />
      </Sec>

      <Sec tone="crop" className="l so-said">
        <Quote />
      </Sec>
    </Shell>
  );
}
