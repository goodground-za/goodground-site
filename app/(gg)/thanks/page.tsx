import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";

import { FocusOnLoad } from "@/components/gg/utility/FocusOnLoad";
import { Close, Page } from "@/components/v3/ui";
import { site } from "@/content/site";

/** The conversion URL and no-JS landing page: never indexed, never in the sitemap. */
export const metadata: Metadata = {
  title: "Thank you",
  description: "Your message reached GoodGround. Here is what happens next, and when to expect a reply.",
  robots: { index: false, follow: false },
};

type Session = { name: string; email: string; copy: boolean; business: string; date: string; next: string };

/**
 * Name and email come from a short-lived, httpOnly cookie set by the server
 * for this one request (never from the URL: no personal data in a URL). Missing
 * or unreadable, the page falls back to the nameless copy.
 */
async function readSession(): Promise<Session> {
  const empty: Session = { name: "", email: "", copy: false, business: "", date: "", next: "" };
  try {
    const raw = (await cookies()).get("gg_thanks")?.value;
    if (!raw) return empty;
    const data = JSON.parse(decodeURIComponent(raw)) as Record<string, unknown>;
    const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[^\p{L}\p{M}\p{N}' .,&()-]/gu, "").trim().slice(0, max) : "");
    const email = typeof data.email === "string" && data.email.length <= 254 && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(data.email) ? data.email : "";
    return {
      name: text(data.name, 40),
      email,
      // Only true when the server really sent the automatic copy (it sends at most one per address per 10 minutes).
      copy: data.copy === true,
      business: text(data.business, 120),
      date: text(data.date, 30),
      next: text(data.next, 20),
    };
  } catch {
    return empty;
  }
}

type Copy = { got: string; next: [string, string][]; retry: string };

const READ: [string, string] = ["We read it", "Within 1 to 2 business days."];
const BUILD: [string, string] = ["We build", "Your site is ready in 10 to 15 working days."];
const QUOTE: [string, string][] = [READ, ["We talk", "A short chat about what you need."], ["You get a price", "One fixed price, in writing."]];
const PLAN: [string, string][] = [["You get an invoice", "Within 1 to 2 business days: one month’s fee, or 50% if you pay once off."], ["You tell us more", "A short form about your business."], BUILD];
const CHECK: [string, string][] = [
  ["We run it", "We ask AI what your customers ask."],
  ["We read it", "A person checks the results."],
  ["You get a report", "By email, within 2 business days."],
];

const COPY = {
  "start-project": { got: "We’ve got it.", next: QUOTE, retry: "/start-project" },
  contact: { got: "We’ve got it.", next: [READ, ["We reply", "By email, from a real person."], ["You decide", "No pressure either way."]], retry: "/contact" },
  "pricing-quote": { got: "We’ve got it.", next: QUOTE, retry: "/pricing" },
  onboarding: { got: "We’ve got it.", next: [["We check it", "And ask for anything that’s missing."], ["We ask for access", "By adding us as a user. You keep your passwords."], ["We build", "And show you as we go."]], retry: "/start-project" },
  "local-preview": { got: "We’ve got it.", next: PLAN, retry: "/start-project" },
  "new-business-offer": { got: "Your space is held.", next: [["We confirm", "Within 1 to 2 business days, with your deposit invoice."], ["You tell us more", "A short form about your business."], BUILD], retry: "/website-launch" },
  "ai-check": { got: "Your check is booked.", next: CHECK, retry: "/services/ai-visibility#book" },
} satisfies Record<string, Copy>;

const WAIT: [string, string][] = [["A space opens", "We email you straight away."], ["You pay a deposit", "One month’s fee."], BUILD];
const AGAIN: [string, string][] = [["Check your inbox", "Your report is on its way again."], ["Ask us", "Just reply to that email."], ["Fix it", "Our monthly plans can help."]];

export default async function ThanksPage({ searchParams }: { searchParams: Promise<{ form?: string; status?: string; result?: string }> }) {
  const { form, status, result } = await searchParams;
  const key = form && Object.hasOwn(COPY, form) ? (form as keyof typeof COPY) : "start-project";
  const failed = status === "failed";
  const s = await readSession();
  let { got, next }: Copy = COPY[key];
  let line = s.copy ? `We’ve sent a copy to ${s.email || "your inbox"}.` : "We’ll reply by email.";

  if (result === "waitlist" && key === "new-business-offer") {
    got = "You’re on the list.";
    next = WAIT;
    line = "This month’s spaces are taken. We’ll tell you when one opens.";
  } else if (result === "waitlist" && key === "ai-check") {
    got = "You’re on the list.";
    line = `This month is full. We’ll run your check on ${s.next || "the 1st of next month"}.`;
  } else if (result === "repeat" && key === "ai-check") {
    got = "We’ve checked this one.";
    next = AGAIN;
    line = `We checked ${s.business || "your business"} on ${s.date || "an earlier date"}, and we’ve sent your report again.`;
  }

  return (
    <Page close={<Close />}>
      <section className="v3-top v3-start t-lav">
        <div className="in">
          <div className="pitch thanks">
            <h1 id="th-title" tabIndex={-1}>
              {failed ? "That didn’t send." : `Thanks${s.name ? `, ${s.name}` : ""}. ${got}`}
            </h1>
            <p className="lead">{failed ? "It’s our fault, not yours. Try again, or send us an email." : line}</p>
            <div className="go">
              <Link className="v3-btn on-tone" href={failed ? COPY[key].retry : "/work"}>
                {failed ? "Try again" : "See our work"}
              </Link>
              {failed ? (
                <a className="v3-link" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              ) : null}
            </div>
          </div>
          <div className="v3-form">
            <svg viewBox="0 0 300 220" className={`tick ${failed ? "bad-x" : ""}`} role="img" aria-label={failed ? "Not sent" : "Sent"}>
              <path pathLength={1} d={failed ? "M60 20 L240 200 M240 20 L60 200" : "M20 120 L110 200 L280 20"} />
            </svg>
          </div>
        </div>
      </section>
      {failed ? null : (
        <section className="v3-sec t-white" aria-label="What happens next">
          <div className="in">
            <div className="v3-split">
              <h2 className="h-l">What happens next.</h2>
              <ol className="v3-points">
                {next.map(([title, text], n) => (
                  <li key={title}>
                    <span className="n" aria-hidden="true">
                      0{n + 1}
                    </span>
                    <strong>{title}</strong>
                    <p>{text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      )}
      <FocusOnLoad targetId="th-title" />
    </Page>
  );
}
