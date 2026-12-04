import Image from "next/image";
import Link from "next/link";

import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import { FAQSchema } from "@/components/Schema";
import { industryPages } from "@/content/industryPages";
import { site } from "@/content/site";
import { Btn, Close, Faq, Lines, Ln, Photo, Quote, Sec, Shell, type Tone } from "./ui";

type Data = { tones: [Tone, Tone, Tone, Tone]; h1: string; lead: string; points: [string, string][]; faqTitle: string; faq: [string, string][]; close: string; icon?: string };

const PAY: [string, string] = ["Can I pay monthly?", "Yes. Plans start at R950 a month and run for 12 months."];

const DATA: Record<string, Data> = {
  "trades-and-home-services": {
    tones: ["soil", "blue", "canola", "crop"],
    h1: "They look you up/before they call.",
    lead: "Websites for electricians, plumbers and builders.",
    points: [
      ["Found in every town you cover.", "A page for each service and each area you work in."],
      ["Made for one thumb.", "Fast on a phone, with your number always in reach."],
      ["Reviews up front.", "Your Google reviews, right on the page."],
    ],
    faqTitle: "Trades/ask us.",
    faq: [
      ["Can you show my whole service area?", "Yes. We build the site around every town you cover."],
      ["Can people ask for a callout on the site?", "Yes, with a short form and a number they can tap."],
      PAY,
    ],
    close: "Look like the/pro you are.",
  },
  "health-and-wellness": {
    tones: ["blue", "canola", "crop", "blue"],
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
    tones: ["canola", "blue", "crop", "canola"],
    h1: "They decide/before they see/the place.",
    lead: "Websites for restaurants, cafés, guesthouses and B&Bs.",
    points: [
      ["Book direct.", "A booking or enquiry form, built in."],
      ["Menus that stay current.", "Your menu, hours and rates, easy to read on a phone."],
      ["Photos that do it justice.", "Big pictures that still load fast."],
    ],
    faqTitle: "Hosts/ask us.",
    faq: [
      ["Can you connect our booking system?", "Yes. We link it, or add a simple enquiry form."],
      ["Can we show live availability?", "Usually, if your booking system has a public calendar."],
      ["Do you work outside the Garden Route?", "Yes, across South Africa."],
    ],
    close: "Show them/the real thing.",
    icon: "M170 140 C130 105 210 70 170 30|M290 140 C250 105 330 70 290 30|M60 200 L400 200 L400 320 C400 410 340 460 270 460 L190 460 C120 460 60 410 60 320 L60 199|M400 240 C515 230 515 380 388 375|M0 540 L430 540 C500 540 540 580 540 650",
  },
  "professional-and-consulting": {
    tones: ["crop", "blue", "canola", "crop"],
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
    tones: ["soil", "blue", "canola", "crop"],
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

export function Industry({ slug }: { slug: string }) {
  const p = DATA[slug];
  const entry = industryPages.find((e) => e.slug === slug)!;
  const trades = !p.icon;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${site.url}/services/${slug}#service`,
    name: entry.title,
    description: entry.metaDescription,
    provider: { "@id": `${site.url}/#organization` },
    areaServed: { "@type": "Country", name: "South Africa" },
    url: `${site.url}/services/${slug}`,
  };
  return (
    <Shell tone={p.tones[0]} close={<Close title={p.close} />}>
      <BreadcrumbSchema trail={[{ name: entry.title, path: `/services/${slug}` }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <FAQSchema items={p.faq.map(([question, answer]) => ({ question, answer }))} id={`${slug}-faq`} />

      <section className={`${p.tones[0]} so-ind-hero ${trades ? "trades" : ""}`}>
        {trades ? (
          <div className="so-aerial">
            <Image src="/so/trades.webp" width={1536} height={1024} alt="" priority sizes="(min-width: 760px) 100vw, 180vw" />
            <div aria-hidden="true">
              <b>
                Your
                <br />
                Trade Co.
              </b>
              <span>Plumbers in George</span>
              <span className="call">Call now</span>
              <span className="wa">WhatsApp</span>
            </div>
            <Ln t="start" x={1150} at={800} on="d" />
            <Ln t="start" x={251} at={384} on="m" />
          </div>
        ) : null}
        <div className="in">
          <div className="copy">
            <h1>
              <Lines text={p.h1} />
            </h1>
            <p className="lead">{p.lead}</p>
            <Btn href="/start-project" tone={p.tones[0] === "canola" ? "blue" : "white"}>
              Start my website
            </Btn>
            <p className="from">From R950 a month, on a 12-month plan.</p>
          </div>
          {p.icon ? <div className="so-icon" data-ln="path" data-w="540" data-join="r" data-d={p.icon} /> : null}
        </div>
      </section>

      <Sec tone={p.tones[1]} className="l so-points">
        <Ln x="l" at={150} on="d" />
        <Ln x="l" at={48} on="m" />
        {p.points.map(([title, text]) => (
          <div className="so-split beside" key={title}>
            <h2 className="h56">{title}</h2>
            <p className="lead">{text}</p>
          </div>
        ))}
      </Sec>

      {trades ? (
        <Sec tone="canola" className="l so-built">
          <div className="beside">
            <h2 className="h80">
              <Lines text="Built for a/Brackenfell contractor." />
            </h2>
            <Link href="/work/renovation-solutions" className="so-link">
              See how we built it
            </Link>
          </div>
          <Photo src="/so/renovation.webp" w={1440} h={900} width={1000} rot={-2.5} alt="The Renovation Solutions homepage" />
          <Ln x="r" at={660} on="d" />
        </Sec>
      ) : (
        <Sec tone={p.tones[2]} className="l so-said84">
          <div className="beside">
            <Quote short />
          </div>
          <Ln x="r" at={500} on="d" />
        </Sec>
      )}

      <Sec tone={p.tones[3]} className="l so-ask">
        <Faq title={p.faqTitle} items={p.faq} />
      </Sec>
    </Shell>
  );
}
