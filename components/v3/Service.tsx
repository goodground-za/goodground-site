import Image from "next/image";
import Link from "next/link";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { FAQSchema } from "@/components/Schema";
import { articles } from "@/content/articles";
import { industryPages } from "@/content/industryPages";
import { servicePages } from "@/content/servicePages";
import { site } from "@/content/site";
import { Close, Faq, Lines, TopKick, Page, Review, Sec, vars, type Tone } from "./ui";

type Action = { label: string; href: string };
type Pic = { src: string; alt: string; w?: number; h?: number };

const ads = (name: string): Action => ({ label: "Ask about ads", href: `mailto:${site.email}?subject=${encodeURIComponent(name)}` });
const OWN: [string, string] = ["Who owns the ad account?", "You do, always."];
const PAY: [string, string] = ["Can I pay monthly?", "Yes. Plans start at R950 a month and run for 12 months."];

/** A line drawing that draws itself in, from the "setting out" icons. "|" separates strokes. */
export function Draw({ d }: { d: string }) {
  return (
    <svg className="v3-draw" viewBox="-10 -10 560 700" aria-hidden="true" focusable="false" data-reveal>
      {d.split("|").map((p, i) => (
        <path key={i} d={p} pathLength={1} style={vars({ "--i": i })} />
      ))}
    </svg>
  );
}

/** The top of a service or industry page: kick, promise, lead, action, and a drawing or a photo. */
export function ServiceTop({
  tone,
  kick,
  h1,
  lead,
  go,
  from,
  icon,
  photo,
}: {
  tone: Tone;
  kick: string;
  h1: string;
  lead: string;
  go: Action;
  from?: string;
  icon?: string;
  photo?: Pic;
}) {
  return (
    <section className={`v3-top v3-svc-top t-${tone} ${photo ? "has-photo" : "has-draw"}`}>
      <div className="in">
        <div className="copy">
          <Lines as="h1" text={h1} pre={<TopKick text={kick} />} />
          <div className="lead" data-reveal style={vars({ "--d": "300ms" })}>
            <p>{lead}</p>
          </div>
          <div className="go" data-reveal style={vars({ "--d": "420ms" })}>
            <Link className="v3-btn on-tone" href={go.href}>
              {go.label}
            </Link>
            {from ? <p className="from">{from}</p> : null}
          </div>
        </div>
        {photo ? (
          <div className="photo">
            <Image src={photo.src} alt={photo.alt} width={photo.w ?? 1536} height={photo.h ?? 2048} priority sizes="(min-width: 1024px) 38vw, 92vw" />
          </div>
        ) : icon ? (
          <Draw d={icon} />
        ) : null}
      </div>
    </section>
  );
}

/** Three promises, numbered, beside a short heading. */
export function Points({ tone = "white", title = "What you/get.", items, id }: { tone?: Tone; title?: string; items: [string, string][]; id?: string }) {
  return (
    <Sec tone={tone} id={id} label={title.replace("/", " ")}>
      <div className="v3-split">
        <Lines text={title} className="h-l" />
        <ol className="v3-points" data-stagger>
          {items.map(([t, text], n) => (
            <li key={t} style={vars({ "--i": n })}>
              <span className="n" aria-hidden="true">
                0{n + 1}
              </span>
              <strong>{t}</strong>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </Sec>
  );
}

function Deal({ tone, title, text, go }: { tone: Tone; title: string; text: string; go: Action }) {
  return (
    <Sec tone="white" className="tight" label={title.replace("/", " ")}>
      <div className={`v3-panel t-${tone} v3-offer`} data-reveal>
        <Lines text={title} className="h-l" />
        <div>
          <p className="lead-txt">{text}</p>
          <div className="go">
            <Link className="v3-btn on-tone" href={go.href}>
              {go.label}
            </Link>
          </div>
        </div>
      </div>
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

type Link2 = { label: string; href: string };

/**
 * The longer explanation under the headline sections: what goes wrong, what's
 * included and how we work. Same words as the earlier service pages
 * (content/servicePages.ts, content/industryPages.ts), so the page has enough
 * substance for search engines and for people who want the detail.
 */
function Detail({
  title,
  intro,
  pains,
  included,
  more,
  links,
}: {
  title: string;
  intro: string;
  pains: { title: string; body: string }[];
  included?: string[];
  more: string;
  links: Link2[];
}) {
  return (
    <Sec tone="cream" className="v3-detail" label="In detail">
      <div className="v3-detail-head" data-reveal>
        <p className="v3-kick">In detail</p>
        <h2>{title}</h2>
        <p className="intro">{intro}</p>
      </div>
      <h3 className="v3-detail-sub">Where it usually goes wrong</h3>
      <ul className="v3-detail-pains" data-stagger>
        {pains.map((x, n) => (
          <li key={x.title} style={vars({ "--i": n })}>
            <h4>{x.title}</h4>
            <p>{x.body}</p>
          </li>
        ))}
      </ul>
      {included?.length ? (
        <>
          <h3 className="v3-detail-sub">What’s included</h3>
          <ul className="v3-detail-list">
            {included.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </>
      ) : null}
      <div className="v3-detail-more">
        <h3 className="v3-detail-sub">How we work</h3>
        <p>{more}</p>
        {links.length ? (
          <ul className="v3-detail-links" aria-label="Related pages">
            {links.map((l) => (
              <li key={l.href}>
                <Link className="v3-link" href={l.href}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Sec>
  );
}

const articleLinks = (slugs: string[] = []): Link2[] =>
  slugs.flatMap((slug) => {
    const a = articles.find((x) => x.slug === slug);
    return a ? [{ label: `Read: ${a.title}`, href: `/insights/${a.slug}` }] : [];
  });

/** content/services.ts slugs, as the pages that now cover them. */
const SERVICE_LINKS: Record<string, Link2> = {
  "website-development": { label: "Website plans and prices", href: "/pricing" },
  "seo-foundations": { label: "SEO services", href: "/services/seo" },
  "google-ads": { label: "Google Ads management", href: "/services/google-ads" },
  "meta-ads": { label: "Facebook and Instagram ads", href: "/services/meta-ads" },
  "ux-design": { label: "UX and UI design", href: "/services/ux-design" },
};

type ServiceDef = {
  kick: string;
  tone: Tone;
  deal: Tone;
  h1: string;
  lead: string;
  go: Action;
  points: [string, string][];
  offer: { title: string; text: string; go: Action };
  faq: [string, string][];
  close: string;
  icon: string;
};

/** The same words as the "setting out" service pages, restyled. */
const SERVICES: Record<string, ServiceDef> = {
  seo: {
    kick: "SEO services for small businesses",
    tone: "lav",
    deal: "butter",
    h1: "Be the one/they find.",
    lead: "SEO for small businesses in South Africa.",
    go: { label: "Check my site", href: "/start-project?intent=seo-audit&service=not-sure&ref=service-seo" },
    points: [
      ["Built in from day one.", "Every website we build has the basics done properly."],
      ["Found in your town.", "Pages for what you do and where you do it."],
      ["Quick and clear.", "Easy for people to use, and for Google to read."],
    ],
    offer: {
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
    kick: "Google Ads management",
    tone: "navy",
    deal: "mint",
    h1: "They’re/searching/right now.",
    lead: "Google Ads, run by the team that builds websites.",
    go: ads("Google Ads"),
    points: [
      ["The right searches.", "People ready to call, not people just looking."],
      ["A page that fits the ad.", "So the click you paid for isn’t wasted."],
      ["One plain report.", "What you spent, and the enquiries it brought."],
    ],
    offer: { title: "No long/contract.", text: "Month to month, with 30 days’ notice. You set the ad budget.", go: ads("Google Ads") },
    faq: [
      ["How much should I spend?", "Start with what you’re comfortable with. Spend more only when it pays off."],
      ["Do I need a new website first?", "Not always. If yours needs work, we tell you before you spend."],
      OWN,
    ],
    close: "Be there when/they search.",
    icon: "M60 420 L200 270 L300 360 L480 120|M345 110 L490 110 L490 255|M0 530 L430 530 C500 530 540 570 540 640",
  },
  "meta-ads": {
    kick: "Facebook and Instagram ads",
    tone: "peach",
    deal: "lav",
    h1: "Boosting/posts isn’t/a plan.",
    lead: "Facebook and Instagram ads that lead somewhere.",
    go: ads("Meta Ads"),
    points: [
      ["The right people.", "Your area, and your kind of customer."],
      ["Made for the feed.", "We write and design the ads for you."],
      ["A second chance.", "We follow up with people who looked but didn’t enquire."],
    ],
    offer: { title: "No long/contract.", text: "Month to month, with 30 days’ notice. You set the ad budget.", go: ads("Meta Ads") },
    faq: [
      ["Google or Meta?", "Google reaches people who are searching. Meta reaches them before they search."],
      ["Do I need lots of followers?", "No. Ads reach people who don’t follow you yet."],
      OWN,
    ],
    close: "Get into/their feed.",
    icon: "M170 30 L370 30 C403 30 430 57 430 90 L430 510 C430 543 403 570 370 570 L170 570 C137 570 110 543 110 510 L110 90 C110 57 137 30 170 30|M270 390 C195 330 165 290 165 245 C165 208 190 188 218 188 C243 188 260 203 270 223 C280 203 297 188 322 188 C350 188 375 208 375 245 C375 290 345 330 270 390|M430 460 C505 460 540 500 540 580",
  },
  "website-redesign": {
    kick: "Website redesign",
    tone: "ink",
    deal: "peach",
    h1: "You’ve/outgrown/your website.",
    lead: "We keep what works and rebuild the rest.",
    go: { label: "Get a fixed quote", href: "/start-project?intent=quote&service=redesign&ref=service-website-redesign" },
    points: [
      ["We check it first.", "So nothing useful gets thrown away."],
      ["Your links keep working.", "Old pages lead to the right new ones."],
      ["Your words come along.", "We move your content across for you."],
    ],
    offer: {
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
    kick: "UX and UI design",
    tone: "mint",
    deal: "lav",
    h1: "One clear/next step.",
    lead: "Design that shows people where to go.",
    go: { label: "Start my website", href: "/start-project" },
    points: [
      ["Planned before it’s drawn.", "We start with what your customer came to do."],
      ["Phone first.", "If it works on a small screen, it works anywhere."],
      ["Easy for everyone.", "Readable text, simple forms and no guessing."],
    ],
    offer: { title: "It’s in/every site.", text: "Design comes with every website we build.", go: { label: "See the plans", href: "/pricing" } },
    faq: [
      ["Will I see the design first?", "Yes. You see the skeleton and design direction in Figma."],
      ["Can I buy design on its own?", "Tell us what you need and we’ll quote for it."],
      ["Can you improve the site I have?", "Sometimes. If a rebuild makes more sense, we’ll say so."],
    ],
    close: "Make it/obvious.",
    icon: "M0 260 C40 60 200 60 200 240 C200 420 40 430 60 290 C80 130 310 100 310 270 C310 420 160 430 190 310 C220 190 370 190 385 290 C395 360 425 390 455 400 C515 420 540 450 540 540",
  },
};

export function Service({ slug }: { slug: string }) {
  const p = SERVICES[slug];
  const entry = servicePages.find((e) => e.slug === slug)!;
  return (
    <Page close={<Close title={p.close} action={p.go} />}>
      <ServiceData name={entry.title} description={entry.metaDescription} path={`/services/${slug}`} faq={p.faq} />
      <ServiceTop tone={p.tone} kick={p.kick} h1={p.h1} lead={p.lead} go={p.go} icon={p.icon} />
      <Points items={p.points} />
      <Deal tone={p.deal} title={p.offer.title} text={p.offer.text} go={p.offer.go} />
      <Detail
        title={entry.h1}
        intro={entry.heroIntro}
        pains={entry.painPoints}
        included={entry.included}
        more={entry.localProof}
        links={[...articleLinks(entry.relatedArticleSlugs), { label: "Website plans and prices", href: "/pricing" }]}
      />
      <Faq title="People/ask us." items={p.faq} />
    </Page>
  );
}

type IndustryDef = {
  kick: string;
  tone: Tone;
  h1: string;
  lead: string;
  points: [string, string][];
  faqTitle: string;
  faq: [string, string][];
  close: string;
  icon?: string;
  photo?: Pic;
};

const INDUSTRIES: Record<string, IndustryDef> = {
  "trades-and-home-services": {
    kick: "Websites for renovators and home trades",
    tone: "ink",
    h1: "Show the work./Get the call.",
    lead: "Websites for renovators, builders, electricians and plumbers.",
    photo: { src: "/v3/card-plumber.webp", alt: "A plumber checking his phone in the back of his van" },
    points: [
      ["Your finished jobs.", "Before and after, so people see your work before they call."],
      ["Made for one thumb.", "Fast on a phone, with your number always in reach."],
      ["Add your latest job.", "Send us the photos. That is one of your monthly changes."],
    ],
    faqTitle: "Trades/ask us.",
    faq: [
      ["Can you show my whole service area?", "Yes. We list every town you work in. A separate page for each service comes with the Plus plan."],
      ["Can people ask for a callout on the site?", "Yes, with a short form and a number they can tap."],
      PAY,
    ],
    close: "Look like the/pro you are.",
  },
  "health-and-wellness": {
    kick: "Websites for health and wellness practices",
    tone: "mint",
    h1: "They check/you out before/they book.",
    lead: "Websites for clinics, dentists and physiotherapists.",
    points: [
      ["A page for each treatment.", "So patients see you treat what they need."],
      ["Booking in seconds.", "Online, by phone or on WhatsApp."],
      ["Trust up front.", "Your team, qualifications and real reviews."],
    ],
    faqTitle: "Clinics/ask us.",
    faq: [
      ["Can patients book on the site?", "Yes. We link your booking system, or add a short form."],
      ["Can you show several practitioners?", "Yes, each with their own profile."],
      PAY,
    ],
    close: "Look as good/as your care.",
    icon: "M0 300 L130 300 L185 215 L245 445 L325 60 L390 380 L425 300 C500 300 540 345 540 415",
  },
  "hospitality-and-food": {
    kick: "Websites for restaurants, cafés and guesthouses",
    tone: "peach",
    h1: "They decide/before they see/the place.",
    lead: "Websites for restaurants, cafés, guesthouses and B&Bs.",
    photo: { src: "/v3/fact-cafe.webp", alt: "Two café owners laughing at something on their laptop", w: 2400, h: 1357 },
    points: [
      ["Book direct.", "A booking or enquiry form, built in."],
      ["Menus that stay current.", "Your menu, hours and rates, easy to read on a phone."],
      ["Photos that do it justice.", "Big pictures that still load fast."],
    ],
    faqTitle: "Hosts/ask us.",
    faq: [
      ["Can you connect our booking system?", "Yes. We link it, or add a simple enquiry form."],
      ["Can we show live availability?", "Usually, if your booking system has a public calendar."],
      ["Do you work outside George?", "Yes. We build websites for businesses all over South Africa, and the whole process runs online."],
    ],
    close: "Show them/the real thing.",
  },
  "professional-and-consulting": {
    kick: "Websites for accountants, lawyers and consultants",
    tone: "navy",
    h1: "Your website/is the first/proof.",
    lead: "Websites for accountants, law firms and consultants.",
    points: [
      ["What you do, in plain words.", "So people know you can help."],
      ["The right person, first time.", "A clear contact for each kind of question."],
      ["Credentials up front.", "Qualifications and memberships, easy to find."],
    ],
    faqTitle: "Firms/ask us.",
    faq: [
      ["Can each partner have a profile?", "Yes, with their own contact details."],
      ["Can people ask for a consultation?", "Yes. Every website we build has a form."],
      ["Do you work anywhere in South Africa?", "Yes, in every province."],
    ],
    close: "Look like/the expert.",
    icon: "M0 330 L540 330|M170 170 L170 110 C170 80 190 60 220 60 L320 60 C350 60 370 80 370 110 L370 170|M540 500 L60 500 C27 500 0 473 0 440 L0 230 C0 197 27 170 60 170 L480 170 C513 170 540 197 540 230 L540 600",
  },
  "non-profits-and-community": {
    kick: "Websites for non-profits",
    tone: "butter",
    h1: "Supporters/decide in/moments.",
    lead: "Websites for non-profits and community organisations.",
    points: [
      ["One step to help.", "Donate, volunteer or get in touch from every page."],
      ["Your story, your way.", "Your own words and photos, not a template."],
      ["A price you can plan for.", "The same amount every month."],
    ],
    faqTitle: "Non-profits/ask us.",
    faq: [
      ["Can you add a donate button?", "Yes. It links to the platform you already use."],
      ["Do you have lower prices for non-profits?", "Talk to us about your budget."],
      ["Do we need professional photos?", "They help, but you can start without them."],
    ],
    close: "Make it easy/to help.",
    icon: "M270 520 C120 400 30 310 30 200 C30 110 95 60 160 60 C215 60 250 95 270 145 C290 95 325 60 380 60 C445 60 510 110 510 200 C510 310 420 400 270 520 C205 568 225 600 300 600 L440 600 C505 600 540 625 540 665",
  },
};

/** The Renovation Solutions build, shown on the trades page. */
function Built() {
  return (
    <Sec tone="purple" className="v3-built" label="A build for a contractor">
      <div className="v3-head">
        <div>
          <p className="v3-kick">Client build</p>
          <Lines text="Built for a/Brackenfell contractor." className="h-l" />
        </div>
        <Link href="/work/renovation-solutions" className="v3-link">
          See how we built it
        </Link>
      </div>
      <div className="v3-shot" data-scrub>
        <Image src="/so/renovation.webp" width={1440} height={900} alt="The Renovation Solutions homepage" sizes="(min-width: 1312px) 1312px, 92vw" />
      </div>
    </Sec>
  );
}

export function Industry({ slug }: { slug: string }) {
  const p = INDUSTRIES[slug];
  const entry = industryPages.find((e) => e.slug === slug)!;
  const path = `/services/${slug}`;
  const go = { label: "Start my website", href: "/start-project" };
  return (
    <Page close={<Close title={p.close} />}>
      <ServiceData name={entry.title} description={entry.metaDescription} path={path} faq={p.faq} />
      <ServiceTop tone={p.tone} kick={p.kick} h1={p.h1} lead={p.lead} go={go} from="From R950 a month, on a 12-month plan, plus hosting." icon={p.icon} photo={p.photo} />
      <Points items={p.points} />
      {slug === "trades-and-home-services" ? <Built /> : <Review />}
      <Detail
        title={entry.h1}
        intro={entry.heroIntro}
        pains={entry.painPoints}
        more={entry.localProof}
        links={entry.relevantServiceSlugs.flatMap((s) => (SERVICE_LINKS[s] ? [SERVICE_LINKS[s]] : []))}
      />
      <Faq title={p.faqTitle} items={p.faq} />
    </Page>
  );
}

