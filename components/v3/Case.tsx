import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { BeforeAfter } from "@/components/so/BeforeAfter";
import { Close, Lines, Page, Sec, type Tone } from "./ui";

type Pic = { src: string; w: number; h: number; alt: string };
type Stat = { big: string; text: string; then?: { big: string; text: string } };
type Story = {
  tone: Tone;
  name: string;
  text: string;
  hero: Pic;
  a: { tone: Tone; title: string; text: string; pic: Pic };
  stat: Stat;
  b: { tone: Tone; title: string; text: string; pic: Pic; phone?: boolean };
  next: { href: string; label: string };
};

/** The same stories and figures as the "setting out" case studies, restyled. */
const STORIES: Record<string, Story> = {
  "b3tter-bottle": {
    tone: "ink",
    name: "B3TTER",
    text: "A product page for an insulated bottle.",
    hero: { src: "/so/b3-couch.webp", w: 1200, h: 938, alt: "The B3TTER page open on a laptop" },
    a: { tone: "butter", title: "Six colours.", text: "Seen side by side, so choosing is easy.", pic: { src: "/so/b3-finishes.webp", w: 1440, h: 900, alt: "The colour picker on the B3TTER page" } },
    stat: { big: "56 MB", text: "of photos to start with.", then: { big: "1.5 MB", text: "on the finished page." } },
    b: { tone: "lav", title: "100 for/accessibility.", text: "It scored 100 for best practices too.", pic: { src: "/so/b3-phone.webp", w: 900, h: 960, alt: "The B3TTER page on a phone" } },
    next: { href: "/work/point-break-surf", label: "Next: Point Break" },
  },
  "point-break-surf": {
    tone: "navy",
    name: "Point Break",
    text: "A website for a surf school in Jeffreys Bay.",
    hero: { src: "/so/point-break.webp", w: 1424, h: 890, alt: "The Point Break homepage" },
    a: { tone: "mint", title: "Know the price.", text: "It updates as you choose your lessons.", pic: { src: "/so/pb-builder.webp", w: 1440, h: 900, alt: "The lesson price calculator" } },
    stat: { big: "331 ms", text: "That’s how fast the main content appeared when we tested it." },
    b: { tone: "peach", title: "All on/one page.", text: "Lessons, camps, coaches and an instant quote.", pic: { src: "/so/pb-mobile.webp", w: 390, h: 844, alt: "Point Break on a phone" }, phone: true },
    next: { href: "/work/sunbird-early-learners", label: "Next: Sunbird" },
  },
  "sunbird-early-learners": {
    tone: "butter",
    name: "Sunbird",
    text: "A website for a preschool in Somerset West.",
    hero: { src: "/so/sb-programmes.webp", w: 1440, h: 900, alt: "The Sunbird programmes section" },
    a: { tone: "lav", title: "Book a visit.", text: "Tap an age group. The form opens with it already chosen.", pic: { src: "/so/sb-visit.webp", w: 1440, h: 900, alt: "The Sunbird visit form" } },
    stat: { big: "5 files", text: "That’s the whole website." },
    b: { tone: "mint", title: "Zero errors.", text: "The browser found none when we tested it.", pic: { src: "/so/sb-trusted.webp", w: 1440, h: 900, alt: "Sunbird’s section for parents" } },
    next: { href: "/work/renovation-solutions", label: "Next: Renovation Solutions" },
  },
};

export const hasStory = (slug: string) => slug === "renovation-solutions" || slug in STORIES;

const close = (next: { href: string; label: string }) => (
  <Close
    title="Yours could/be next."
    extra={
      <Link href={next.href} className="v3-link forest">
        {next.label}
      </Link>
    }
  />
);

/** A screenshot in a dark rounded frame, tilting level as it scrolls in. */
function Shot({ pic, priority, phone, sizes = "(min-width: 1024px) 60vw, 92vw" }: { pic: Pic; priority?: boolean; phone?: boolean; sizes?: string }) {
  return (
    <div className={`v3-shot ${phone ? "phone" : ""}`} data-scrub>
      <Image src={pic.src} width={pic.w} height={pic.h} alt={pic.alt} priority={priority} sizes={sizes} />
    </div>
  );
}

function CaseTop({ tone, kind, title, text, live, pic }: { tone: Tone; kind: string; title: string; text: string; live?: string; pic: Pic }) {
  return (
    <section className={`v3-top v3-case-top t-${tone}`}>
      <div className="in">
        <div className="copy">
          <p className="kick" data-reveal>
            {kind}
          </p>
          <Lines as="h1" text={title} />
          <div className="row">
            <p className="lead" data-reveal style={{ "--d": "300ms" } as React.CSSProperties}>
              {text}
            </p>
            {live ? (
              <div data-reveal style={{ "--d": "420ms" } as React.CSSProperties}>
                <a className="v3-btn on-tone" href={live} target="_blank" rel="noopener noreferrer">
                  Visit the site<span className="sr"> (opens in a new tab)</span>
                </a>
              </div>
            ) : null}
          </div>
        </div>
        <Shot pic={pic} priority sizes="(min-width: 1312px) 1312px, 92vw" />
      </div>
    </section>
  );
}

function Feature({ tone, title, text, pic, flip, phone }: { tone: Tone; title: string; text: ReactNode; pic: Pic; flip?: boolean; phone?: boolean }) {
  return (
    <Sec tone={tone} className={`v3-feature ${flip ? "flip" : ""} ${phone ? "has-phone" : ""}`}>
      <div className="txt">
        <Lines text={title} className="h-l" />
        <div className="lead-txt" data-reveal>
          {text}
        </div>
      </div>
      <Shot pic={pic} phone={phone} sizes={phone ? "320px" : "(min-width: 1024px) 55vw, 92vw"} />
    </Sec>
  );
}

export function Case({ slug, live, schema }: { slug: string; live?: string; schema: ReactNode }) {
  if (slug === "renovation-solutions") return <Renovation live={live} schema={schema} />;
  const s = STORIES[slug];
  return (
    <Page close={close(s.next)}>
      {schema}
      <CaseTop tone={s.tone} kind="Concept build" title={s.name} text={s.text} live={live} pic={s.hero} />
      <Feature tone={s.a.tone} title={s.a.title} text={<p>{s.a.text}</p>} pic={s.a.pic} />
      <Sec tone="ink" className="v3-stat" label="In numbers">
        <div className="nums" data-stagger>
          <p style={{ "--i": 0 } as React.CSSProperties}>
            <strong>{s.stat.big}</strong>
            <span>{s.stat.text}</span>
          </p>
          {s.stat.then ? (
            <>
              <i aria-hidden="true" className="arrow" />
              <p style={{ "--i": 1 } as React.CSSProperties}>
                <strong className="lime">{s.stat.then.big}</strong>
                <span>{s.stat.then.text}</span>
              </p>
            </>
          ) : null}
        </div>
      </Sec>
      <Feature tone={s.b.tone} title={s.b.title} text={<p>{s.b.text}</p>} pic={s.b.pic} flip phone={s.b.phone} />
    </Page>
  );
}

function Renovation({ live, schema }: { live?: string; schema: ReactNode }) {
  return (
    <Page close={close({ href: "/work/point-break-surf", label: "Next: Point Break Surf Academy" })}>
      {schema}
      <CaseTop
        tone="purple"
        kind="Client build"
        title="Renovation/Solutions"
        text="A contractor in Brackenfell. The job was to turn homeowners comparing contractors into quote requests."
        live={live}
        pic={{ src: "/so/renovation.webp", w: 1440, h: 900, alt: "The Renovation Solutions homepage" }}
      />
      <Sec tone="ink" className="v3-drag" label="Before and after">
        <div className="v3-head">
          <Lines text="Drag the old/house away." className="h-l" />
          <p className="lead-txt">Sliders show each job before and after.</p>
        </div>
        <div className="v3-ba" data-reveal>
          <BeforeAfter />
        </div>
      </Sec>
      <Feature tone="peach" title="Five jobs,/shown in full." text={<p>Each gallery holds 20 to 67 photos, from the first day on site to handover.</p>} pic={{ src: "/so/reno-projects.webp", w: 1440, h: 900, alt: "The projects page" }} />
      <Feature tone="lav" title="Asking for/a quote is easy." text={<p>A short form, with Call and WhatsApp next to it.</p>} pic={{ src: "/so/reno-mobile.webp", w: 700, h: 1515, alt: "The quote form on a phone" }} flip phone />
      <Sec tone="forest" className="v3-stat score" label="Lighthouse score">
        <div className="nums" data-stagger>
          <p style={{ "--i": 0 } as React.CSSProperties}>
            <strong className="lime">100</strong>
            <span>out of 100 for accessibility, best practices and SEO.</span>
          </p>
        </div>
        <p className="note">Scored by Google Lighthouse. The site went live on 27 November 2026, so it is too early to quote enquiry numbers.</p>
      </Sec>
    </Page>
  );
}
