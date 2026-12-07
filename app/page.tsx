import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { FAQSchema, HomeSchema, ServicesSchema } from "@/components/Schema";
import { CookieLink } from "@/components/so/CookieLink";
import { Finder } from "@/components/v3/Finder";
import { v3Fonts } from "@/components/v3/fonts";
import { Motion } from "@/components/v3/Motion";
import { Logo, Nav } from "@/components/v3/Nav";
import { Plans } from "@/components/v3/Plans";
import { type Step, Steps } from "@/components/v3/Steps";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { testimonials } from "@/content/testimonials";

import "@/components/v3/v3.css";

export const metadata: Metadata = {
  title: "Website Development in South Africa | GoodGround",
  description:
    "An AI-assisted web design agency in South Africa. One team plans, builds, launches and looks after your website, from R950 a month on a 12-month plan.",
  alternates: { canonical: "/" },
};

const TICKER = ["Domain in your name", "Hosting set up", "Google Business Profile", "Monthly changes", "AI visibility", "POPIA notices", "Built in 10 to 15 days"];

const STEPS: Step[] = [
  { n: "01", name: "Brief", title: "Tell us about your business.", text: "We collect everything the site needs, and you get dates for every stage before we start.", tags: ["Short form", "A call with us", "Dates for every stage"], src: "/v3/step-brief.webp", alt: "A café owner and a GoodGround designer making notes over coffee" },
  { n: "02", name: "Plan", title: "See it before we build it.", text: "You see the page layout and design direction in Figma, and tell us what to change.", tags: ["Page layout", "Design direction", "Your comments"], src: "/v3/step-plan.webp", alt: "A guesthouse owner pointing at a website layout on a large screen" },
  { n: "03", name: "Set up", title: "Your name on everything.", text: "Your domain, hosting and email go in, registered in your own name.", tags: ["Domain in your name", "Hosting", "Business email"], src: "/v3/step-setup.webp", alt: "A surf school owner on a laptop outside her surfboard shed by the sea" },
  { n: "04", name: "Build and test", title: "Built on a private test site.", text: "We build your site and check every page on phones and desktops before you see it.", tags: ["Private test site", "Phones and desktops", "Your changes"], src: "/v3/step-build.webp", alt: "A website being built on a laptop, with the phone version beside it" },
  { n: "05", name: "Launch", title: "You say yes, we go live.", text: "Your site goes live and you get a full handoff pack. Then we keep looking after it.", tags: ["Your yes", "Go live", "Handoff pack"], src: "/v3/step-launch.webp", alt: "A salon owner smiling at her new website on her phone" },
];

const FACTS = [
  { tone: "lav", title: "Fast", big: "10–15", text: "working days to build your site, once we have your deposit and your brief.", src: "/v3/fact-contractor.webp", alt: "A building contractor showing a couple their plans on a tablet, with mountains behind" },
  { tone: "peach", title: "Yours", big: ".co.za", text: "Your domain and hosting are in your own name. If you ever leave, they stay with you.", src: "/v3/fact-cafe.webp", alt: "Two café owners laughing at something on their laptop" },
  { tone: "mint", title: "Looked after", big: "1–6", text: "changes a month, depending on your plan. New prices, photos or opening hours, done for you.", src: "/v3/fact-florist.webp", alt: "A florist making a protea bouquet beside her laptop" },
  { tone: "butter", title: "Found", big: "Google", text: "Your Business Profile set up and verified, so people nearby find you, call you and visit.", src: "/v3/fact-mechanic.webp", alt: "Two mechanics in their workshop looking at a phone" },
];

const INDUSTRIES = ["Trades", "Health", "Hospitality", "Professionals", "Non-profits", "Salons", "Builders", "Cafés"];

const FAQ: [string, string][] = [
  ["What’s included?", "Your website, your Google Business Profile and changes every month."],
  ["Is hosting included?", "No. Your hosting is in your own name and you pay the hosting company directly, usually about R100 a month. We set it all up for you."],
  ["What do I pay to start?", "One month’s fee as a deposit. No VAT is added."],
  ["How long does it take?", "10 to 15 working days, once we have your deposit and your brief."],
  ["What if I cancel early?", "Plans run for 12 months. Cancel before then and you pay what is left of the website’s full price. Your hosting and domain are already in your name, so they stay with you."],
];

/** Each line of a heading rises out of its own mask. */
function Lines({ text, as: H = "h2", className = "" }: { text: string; as?: "h1" | "h2" | "h3" | "p"; className?: string }) {
  const lines = text.split("/");
  return (
    <H className={`v3-lines ${className}`}>
      {lines.map((l, i) => (
        <span key={l} className="m">
          <span style={{ "--i": i } as React.CSSProperties}>{l}</span>
          {i < lines.length - 1 ? " " : null}
        </span>
      ))}
    </H>
  );
}

/** The loose "g" stroke from the logo, drawn as you scroll past. */
function Swirl({ className }: { className: string }) {
  return (
    <svg className={`v3-swirl ${className}`} viewBox="0 0 600 900" aria-hidden="true" focusable="false">
      <path pathLength={1} d="M520 40 C 380 -20 140 40 120 220 C 100 400 330 430 400 300 C 470 170 300 120 220 230 C 120 370 160 600 330 640 C 520 690 560 860 360 880 C 200 895 80 800 40 720" />
    </svg>
  );
}

export default function HomePage() {
  const review = testimonials[0];
  return (
    <div className={`v3 ${v3Fonts}`}>
      <a className="v3-skip" href="#main">
        Skip to content
      </a>
      <HomeSchema />
      <ServicesSchema services={services} />
      <FAQSchema items={FAQ.map(([question, answer]) => ({ question, answer }))} id="home-faq" />
      <Motion />
      <Nav />

      <main id="main">
        {/* Hero */}
        <section className="v3-hero" data-scrub>
          <div className="photo">
            <Image src="/v3/hero-bakery.webp" alt="A baker showing a customer her new website on her phone, across the counter of her bakery" fill priority sizes="100vw" />
          </div>
          <svg className="arch" viewBox="0 0 1440 520" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M0 520V190C120 70 330 40 470 120c90 50 140 130 230 140 140 15 200-110 340-120 140-10 260 120 400 190v190Z" />
          </svg>
          <div className="in">
            <Lines as="h1" text="Web design,/start to finish*" />
            <p className="foot" data-reveal style={{ "--d": "450ms" } as React.CSSProperties}>
              *AI-assisted. One team plans it, builds it, launches it and looks after it.
            </p>
            <div className="go" data-reveal style={{ "--d": "600ms" } as React.CSSProperties}>
              <Link className="v3-btn lime lg" href="/start-project">
                Start my website
              </Link>
              <a className="v3-link lime" href="#plans">
                See the plans
              </a>
            </div>
            <p className="from" data-reveal style={{ "--d": "700ms" } as React.CSSProperties}>
              From R950 a month on a 12-month plan.
            </p>
          </div>
        </section>

        {/* Ticker */}
        <div className="v3-ticker" aria-label="What every plan includes">
          <ul className="track">
            {[0, 1].map((copy) =>
              TICKER.map((t) => (
                <li key={`${copy}-${t}`} aria-hidden={copy ? true : undefined}>
                  {t}
                  <span aria-hidden="true">*</span>
                </li>
              )),
            )}
          </ul>
        </div>

        {/* Made simple */}
        <section className="v3-simple" data-scrub>
          <Swirl className="forest" />
          <div className="in">
            <Lines text="Your website./Made simple." />
            <p className="lead" data-reveal>
              GoodGround plans, builds, launches and looks after your website. For one monthly fee (just that).
            </p>
            <div data-reveal>
              <a className="v3-btn lime" href="#how">
                See how it works
              </a>
            </div>
            <aside className="price-card" aria-label="Price">
              <Image src="/v3/card-plumber-sm.webp" alt="A plumber checking his phone in the back of his van" width={820} height={1093} sizes="340px" />
              <p className="big">
                From R950
                <br />a month*
              </p>
              <p className="small">*12-month plan. No VAT added.</p>
            </aside>
          </div>
          <div className="words">
            <p data-reveal>Everything a local business needs to be found.</p>
            <ul>
              {["Website", "Google profile", "AI visibility", "Monthly changes"].map((w, i) => (
                <li key={w} data-reveal style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
                  {w}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section className="v3-how" id="how" data-scrub>
          <Swirl className="lav" />
          <div className="in">
            <Lines text="How do we get you/online, smoothly?" />
            <Steps steps={STEPS} />
          </div>
        </section>

        {/* Plans */}
        <section className="v3-plans" id="plans">
          <div className="in">
            <Lines text="A website that’s/easy to start." />
            <Plans />
          </div>
        </section>

        {/* Facts: each card stacks over the last */}
        <section className="v3-facts" aria-label="Why GoodGround">
          {FACTS.map((f, i) => (
            <div className={`fact ${f.tone}`} key={f.title} data-scrub style={{ "--i": i } as React.CSSProperties}>
              <Image src={f.src} alt={f.alt} fill sizes="100vw" />
              <div className="card">
                <h2>{f.title}</h2>
                <p>
                  <strong>{f.big}</strong>
                  <span>{f.text}</span>
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* Our work */}
        <section className="v3-work" data-scrub>
          <div className="in">
            <div className="panel">
              <div className="copy">
                <Lines text="Have a look/around." />
                <p data-reveal>
                  Renovation Solutions is a renovation contractor. We built their website around their real jobs, with before and after photos for every project.
                </p>
                <div className="go" data-reveal>
                  <Link className="v3-btn peach" href="/work/renovation-solutions">
                    See the case study
                  </Link>
                  <Link className="v3-link peach" href="/work">
                    All our work
                  </Link>
                </div>
              </div>
              <div className="screens">
                <Image className="desk" src="/so/reno-projects.webp" alt="The Renovation Solutions projects page on a desktop" width={1440} height={900} sizes="(min-width: 1024px) 42vw, 90vw" />
                <Image className="phone" src="/so/reno-mobile.webp" alt="The Renovation Solutions quote page on a phone" width={700} height={1515} sizes="160px" />
              </div>
              <span className="g" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* Industries */}
        <section className="v3-trades" aria-labelledby="v3-trades-h">
          <p id="v3-trades-h">We build for local businesses of every kind</p>
          <div className="v3-marquee">
            <ul className="track">
              {[0, 1].map((copy) =>
                INDUSTRIES.map((t) => (
                  <li key={`${copy}-${t}`} aria-hidden={copy ? true : undefined}>
                    {t}
                  </li>
                )),
              )}
            </ul>
          </div>
        </section>

        {/* Plan finder */}
        <section className="v3-fit">
          <div className="in">
            <Lines text="Which plan fits?" />
            <p className="lead" data-reveal>
              Move the sliders. We’ll show you the plan and what it costs.
            </p>
            <div data-reveal>
              <Finder />
            </div>
          </div>
        </section>

        {/* AI check */}
        <section className="v3-ai">
          <div className="in">
            <div className="panel" data-reveal>
              <div className="copy">
                <p className="kick">Free AI visibility check</p>
                <Lines text="When someone asks/AI for your trade,/are you in the answer?" />
                <p>We ask the AI tools what your customers ask, read the answers ourselves and email you a short report.</p>
                <Link className="v3-btn lime" href="/services/ai-visibility#book">
                  Book my free check
                </Link>
              </div>
              <div className="photo">
                <Image src="/v3/ai-check.webp" alt="Someone holding a phone showing local businesses on a map" fill sizes="(min-width: 1024px) 34vw, 90vw" />
              </div>
            </div>
          </div>
        </section>

        {/* Review */}
        <section className="v3-said">
          <div className="in">
            <figure className="panel" data-reveal>
              <p className="stars" role="img" aria-label="Five stars">
                {[0, 1, 2, 3, 4].map((s) => (
                  <span key={s} aria-hidden="true" style={{ "--i": s } as React.CSSProperties}>
                    ★
                  </span>
                ))}
              </p>
              <div>
                <p className="h">What clients say</p>
                <blockquote>
                  <p>“{review.pullQuote}”</p>
                </blockquote>
                <figcaption>
                  <span className="av" aria-hidden="true">
                    RL
                  </span>
                  <span>
                    <strong>{review.author}</strong>
                    <a href={review.sourceUrl} target="_blank" rel="noopener noreferrer">
                      Google review<span className="sr"> (opens in a new tab)</span>
                    </a>
                  </span>
                </figcaption>
              </div>
            </figure>
          </div>
        </section>

        {/* Closing */}
        <section className="v3-close" data-scrub>
          <div className="in">
            <div className="panel">
              <div className="copy">
                <Lines text="Let’s grow/yours." />
                <p data-reveal>Tell us about your business. We’ll reply within 1 to 2 business days with what we’d build and what it costs.</p>
                <div data-reveal>
                  <Link className="v3-btn forest" href="/start-project">
                    Start my website
                  </Link>
                </div>
              </div>
              <svg className="ribbon" viewBox="0 0 700 520" aria-hidden="true" focusable="false">
                <path pathLength={1} d="M20 120 C 160 20 300 40 420 70 C 560 105 640 60 690 30 M690 300 C 600 420 520 500 380 500" />
              </svg>
              <div className="photo">
                <Image src="/v3/cta-electrician.webp" alt="An electrician walking to his next job with his tool bag" fill sizes="(min-width: 1024px) 26vw, 70vw" />
              </div>
              <span className="g" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="v3-faq">
          <div className="in">
            <Lines text="Got questions?" />
            <div className="list">
              {FAQ.map(([q, a], i) => (
                <details key={q} open={i === 0} name="v3-faq">
                  <summary>
                    {q}
                    <i aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
              <Link className="v3-link forest" href="/faq">
                All questions
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="v3-footer">
        <div className="in">
          <div className="brand">
            <Logo className="lime" />
            <p>
              AI-assisted web design,
              <br />
              start to finish.
            </p>
          </div>
          <nav aria-label="Footer">
            <div>
              <p className="h">Navigation</p>
              <ul>
                <li>
                  <Link className="hi" href="/pricing">
                    Plans
                  </Link>
                </li>
                <li>
                  <Link href="/pricing">Website plans</Link>
                </li>
                <li>
                  <Link href="/pricing">Custom builds</Link>
                </li>
                <li>
                  <Link href="/services/ai-visibility">AI visibility</Link>
                </li>
                <li>
                  <Link className="hi" href="/services">
                    Services
                  </Link>
                </li>
                <li>
                  <Link href="/work">Work</Link>
                </li>
                <li>
                  <Link href="/process">Process</Link>
                </li>
                <li>
                  <Link href="/about">About</Link>
                </li>
                <li>
                  <Link href="/insights">Articles</Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="h">Legal</p>
              <ul>
                <li>
                  <Link href="/legal#terms">Terms</Link>
                </li>
                <li>
                  <Link href="/legal#privacy">Privacy</Link>
                </li>
                <li>
                  <CookieLink />
                </li>
              </ul>
              <p className="h">Get in touch</p>
              <div className="btns">
                <Link className="v3-btn lime sm" href="/start-project">
                  Start my website
                </Link>
                <Link className="v3-btn forest sm" href="/services/ai-visibility#book">
                  Free AI check
                </Link>
              </div>
            </div>
            <div>
              <p className="h">Contact</p>
              <ul>
                <li>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </li>
                <li>George, Western Cape</li>
                <li>
                  <Link href="/contact">Contact page</Link>
                </li>
                <li>
                  <Link href="/faq">FAQ</Link>
                </li>
              </ul>
            </div>
          </nav>
          <div className="base">
            <p>© {new Date().getFullYear()} GoodGround</p>
            <a href="#main">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
