import Link from "next/link";
import type { ReactNode } from "react";

import { BeforeAfter } from "./BeforeAfter";
import { Btn, Close, Lines, Ln, Photo, Sec, Shell, vars, type Tone } from "./ui";

type Pic = { src: string; w: number; h: number; alt: string };
type Story = {
  tones: [Tone, Tone, Tone, Tone];
  name: string;
  size: number;
  text: string;
  hero: Pic;
  a: { title: string; text: string; pic: Pic };
  num: ReactNode;
  b: { title: string; text: string; pic: Pic; width: number };
  next: { href: string; label: string };
};

const STORIES: Record<string, Story> = {
  "b3tter-bottle": {
    tones: ["ink", "canola", "blue", "crop"],
    name: "B3TTER",
    size: 240,
    text: "A product page for an insulated bottle.",
    hero: { src: "/so/b3-couch.webp", w: 1200, h: 938, alt: "The B3TTER page open on a laptop" },
    a: { title: "Six colours.", text: "Seen side by side, so choosing is easy.", pic: { src: "/so/b3-finishes.webp", w: 1440, h: 900, alt: "The colour picker on the B3TTER page" } },
    num: (
      <div className="so-weigh">
        <p className="n">56 MB</p>
        <p>of photos to start with.</p>
        <Ln x="r" />
        <p className="n small">
          <i className="bit" aria-hidden="true" />
          1.5 MB
        </p>
        <p>on the finished page.</p>
      </div>
    ),
    b: { title: "100 for/accessibility.", text: "It scored 100 for best practices too.", pic: { src: "/so/b3-phone.webp", w: 900, h: 960, alt: "The B3TTER page on a phone" }, width: 600 },
    next: { href: "/work/point-break-surf", label: "Next: Point Break" },
  },
  "point-break-surf": {
    tones: ["canola", "crop", "blue", "canola"],
    name: "Point Break",
    size: 190,
    text: "A website for a surf school in Jeffreys Bay.",
    hero: { src: "/so/point-break.webp", w: 1424, h: 890, alt: "The Point Break homepage" },
    a: { title: "Know the price.", text: "It updates as you choose your lessons.", pic: { src: "/so/pb-builder.webp", w: 1440, h: 900, alt: "The lesson price calculator" } },
    num: (
      <div className="so-big">
        <div
          className="so-icon wide"
          data-ln="path"
          data-w="1316"
          data-join="r"
          data-d="M0 0 L0 160 C0 300 178 300 258 160 C338 20 438 20 518 160 C598 300 698 300 778 160 C858 20 958 20 1038 160 C1118 300 1316 220 1316 400"
        />
        <p className="n">331 ms</p>
        <p>That’s how fast the main content appeared when we tested it.</p>
      </div>
    ),
    b: { title: "All on/one page.", text: "Lessons, camps, coaches and an instant quote.", pic: { src: "/so/pb-mobile.webp", w: 390, h: 844, alt: "Point Break on a phone" }, width: 360 },
    next: { href: "/work/sunbird-early-learners", label: "Next: Sunbird" },
  },
  "sunbird-early-learners": {
    tones: ["crop", "blue", "canola", "crop"],
    name: "Sunbird",
    size: 240,
    text: "A website for a preschool in Somerset West.",
    hero: { src: "/so/sb-programmes.webp", w: 1440, h: 900, alt: "The Sunbird programmes section" },
    a: { title: "Book a visit.", text: "Tap an age group. The form opens with it already chosen.", pic: { src: "/so/sb-visit.webp", w: 1440, h: 900, alt: "The Sunbird visit form" } },
    num: (
      <div className="so-big">
        <div
          className="so-icon wide"
          data-ln="path"
          data-w="1316"
          data-join="r"
          data-d="M0 0 L0 120 C0 300 338 380 578 260 C798 150 778 10 638 10 C498 10 498 230 718 290 C938 350 1316 220 1316 420"
        />
        <p className="n">5 files</p>
        <p>That’s the whole website.</p>
      </div>
    ),
    b: { title: "Zero errors.", text: "The browser found none when we tested it.", pic: { src: "/so/sb-trusted.webp", w: 1440, h: 900, alt: "Sunbird’s section for parents" }, width: 720 },
    next: { href: "/work/renovation-solutions", label: "Next: Renovation Solutions" },
  },
};

export const hasStory = (slug: string) => slug === "renovation-solutions" || slug in STORIES;

const close = (next?: { href: string; label: string }) => (
  <Close
    title="Yours could/be next."
    extra={
      next ? (
        <Link href={next.href} className="so-link">
          {next.label}
        </Link>
      ) : null
    }
  />
);

export function Case({ slug, live, schema }: { slug: string; live?: string; schema: ReactNode }) {
  if (slug === "renovation-solutions") return <Renovation live={live} schema={schema} />;
  const s = STORIES[slug];
  return (
    <Shell tone={s.tones[0]} here="/work" close={close(s.next)}>
      {schema}
      <Sec tone={s.tones[0]} className="so-case-hero">
        <h1 style={vars({ "--fs": s.size })}>{s.name}</h1>
        <div className="so-case-hero__row">
          <div>
            <p className="lead">{s.text}</p>
            <p className="kind">Concept build</p>
            {live ? (
              <Btn href={live} tone={s.tones[0] === "canola" ? "blue" : "white"}>
                Visit the site
              </Btn>
            ) : null}
          </div>
          <Photo src={s.hero.src} w={s.hero.w} h={s.hero.h} alt={s.hero.alt} width={760} rot={3} priority />
          <Ln t="start" x={950} at={300} on="d" />
          <Ln x="r" at={300} on="d" />
        </div>
      </Sec>

      <Sec tone={s.tones[1]} className="so-case-a">
        <Ln t="start" x="l" at={10} on="m" />
        <Photo src={s.a.pic.src} w={s.a.pic.w} h={s.a.pic.h} alt={s.a.pic.alt} width={780} rot={-3} />
        <div>
          <h2>{s.a.title}</h2>
          <Ln x="l" on="d" />
          <p className="lead">{s.a.text}</p>
        </div>
      </Sec>

      <Sec tone={s.tones[2]} className="so-case-n">
        {s.num}
        <Ln x="l" on="m" />
      </Sec>

      <Sec tone={s.tones[3]} className="so-case-b">
        <div>
          <h2>
            <Lines text={s.b.title} />
          </h2>
          <p className="lead">{s.b.text}</p>
        </div>
        <Photo src={s.b.pic.src} w={s.b.pic.w} h={s.b.pic.h} alt={s.b.pic.alt} width={s.b.width} rot={3} />
      </Sec>
    </Shell>
  );
}

function Renovation({ live, schema }: { live?: string; schema: ReactNode }) {
  return (
    <Shell tone="canola" here="/work" close={close({ href: "/work/point-break-surf", label: "Next: Point Break Surf Academy" })}>
      {schema}
      <Sec tone="canola" className="so-reno-hero">
        <div className="so-split">
          <h1>
            <Lines text="Renovation/Solutions" />
          </h1>
          <div>
            <p className="lead">A contractor in Brackenfell. The job was to turn homeowners comparing contractors into quote requests.</p>
            {live ? (
              <Btn href={live} tone="blue">
                Visit the live site
              </Btn>
            ) : null}
          </div>
        </div>
        <Photo src="/so/renovation.webp" w={1440} h={900} width={1180} rot={-2} alt="The Renovation Solutions homepage" priority className="bare" />
      </Sec>
      <Sec tone="ink" className="so-reno-drag">
        <Ln t="start" x={720} at={10} on="d" />
        <Ln t="start" x={195} at={10} on="m" />
        <div className="so-split">
          <h2 className="h64">
            <Lines text="Drag the old/house away." />
          </h2>
          <p className="lead">Sliders show each job before and after.</p>
        </div>
        <BeforeAfter />
        <Ln x="l" on="m" />
      </Sec>
      <Sec tone="blue" className="so-reno-jobs">
        <Photo src="/so/reno-projects.webp" w={1440} h={900} width={820} rot={-2} alt="The projects page" className="bare one" />
        <div className="one-t">
          <h2>
            <Lines text="Five jobs,/shown in full." />
          </h2>
          <p className="lead">Each gallery holds 20 to 67 photos, from the first day on site to handover.</p>
        </div>
        <Ln x={130} at={780} on="d" />
        <Photo src="/so/reno-mobile.webp" w={700} h={1515} width={318} rot={4} alt="The quote form on a phone" className="bare two" />
        <div className="two-t">
          <h2 className="h64">
            <Lines text="Asking for/a quote is easy." />
          </h2>
          <p className="lead">A short form, with Call and WhatsApp next to it.</p>
        </div>
      </Sec>
      <Sec tone="crop" className="so-reno-score">
        <div className="score" data-ln="loop">
          <strong>100</strong>
        </div>
        <Ln x="l" on="m" />
        <div>
          <h2>out of 100 for accessibility, best practices and SEO.</h2>
          <p>Scored by Google Lighthouse. The site went live on 27 November 2026, so it is too early to quote enquiry numbers.</p>
        </div>
        <Ln x="r" on="d" />
      </Sec>
    </Shell>
  );
}

