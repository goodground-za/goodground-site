"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type HTMLInputTypeAttribute } from "react";

import { postEnquiry, sourceParams } from "@/components/gg/enquiry";
import { Turnstile, turnstileEnabled } from "@/components/gg/Turnstile";
import { useLiveCounters } from "@/components/gg/useLiveCounters";
import { gardenRouteTowns, site } from "@/content/site";
import { funnelEvents } from "@/lib/analytics";
import { EMAIL_RE, LIMITS, WEBSITE_RE } from "@/lib/enquiryShared";

/**
 * The free AI visibility check. It is a request: the team runs the check by
 * hand. Posts to /api/enquiry (formType ai-check), which applies the 30-day
 * rule and the monthly cap and answers booked, repeat or waitlist. With
 * JavaScript off it still posts, and lands on /thanks.
 */
const FIELDS = ["businessName", "town", "mainService", "websiteUrl", "email", "phone", "consent"] as const;
type Key = (typeof FIELDS)[number];
type Wrong = Partial<Record<Key, string>>;

export function AiCheck({ full: typedFull, nextRun: typedNextRun }: { full: boolean; nextRun: string }) {
  // The page is static: the live monthly count replaces the typed one after load.
  const live = useLiveCounters()?.freeCheck;
  const full = live ? live.full : typedFull;
  const nextRun = live ? live.nextRun : typedNextRun;
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const [done, setDone] = useState<{ title: string; text: string } | null>(null);
  const [wrong, setWrong] = useState<Wrong>({});
  const [token, setToken] = useState("");
  const [tokenReset, setTokenReset] = useState(0);
  const [tries, setTries] = useState(0);
  const [spam, setSpam] = useState<"" | "wait" | "blocked">("");
  const loadedAt = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    loadedAt.current = Date.now();
  }, []);
  useEffect(() => {
    if (done) heading.current?.focus();
  }, [done]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const show = (bad: Wrong) => {
      setWrong(bad);
      const first = FIELDS.find((k) => bad[k]);
      if (first) (form.elements.namedItem(first) as HTMLElement).focus();
    };

    const bad: Wrong = {};
    for (const k of ["businessName", "town", "mainService", "email", "consent"] as const) if (!get(k)) bad[k] = "Required";
    if (!bad.email && !EMAIL_RE.test(get("email"))) bad.email = "Please check this";
    if (get("websiteUrl") && !WEBSITE_RE.test(get("websiteUrl"))) bad.websiteUrl = "Please check this";
    show(bad);
    if (Object.keys(bad).length) return;
    if (turnstileEnabled && !token) return setSpam((s) => s || "wait");

    setState("sending");
    const source = sourceParams("ai-visibility");
    const result = await postEnquiry({
      formType: "ai-check",
      businessName: get("businessName"),
      town: get("town"),
      mainService: get("mainService"),
      websiteUrl: get("websiteUrl"),
      email: get("email"),
      phone: get("phone"),
      consent: "yes",
      marketingOptIn: get("marketingOptIn") || undefined,
      "cf-turnstile-response": token,
      pageUrl: window.location.pathname,
      loadedAt: String(loadedAt.current),
      website: get("website"),
      ...source,
    });

    if (result.status === "success") {
      if (result.result === "repeat") {
        setDone({
          title: "We’ve checked this one.",
          text: result.message ?? `We’ve sent your report to ${get("email")} again.`,
        });
      } else if (result.result === "waitlist") {
        funnelEvents.aiCheckWaitlistJoin({ ref: source.ref });
        setDone({ title: "You’re on the list.", text: result.message ?? `This month is full. We’ll run yours on ${nextRun}.` });
      } else {
        // Only a town from our own list goes to analytics.
        const town = gardenRouteTowns.find((t) => t.toLowerCase() === get("town").toLowerCase()) ?? "other";
        funnelEvents.aiCheckRequestSent({ ref: source.ref, town });
        setDone({ title: "Your check is booked.", text: "We run it, read it ourselves, and email you the report within 2 business days." });
      }
      return;
    }

    // A spam-check token works once.
    setToken("");
    setTokenReset((n) => n + 1);
    if (result.status === "invalid") {
      const e = result.errors as Record<string, string | undefined>;
      const back: Wrong = {};
      for (const k of FIELDS) if (e[k === "mainService" ? "mainServices" : k]) back[k] = "Please check this";
      if (e.turnstile) setSpam("wait");
      if (Object.keys(back).length || e.turnstile) {
        setState("idle");
        return show(back);
      }
    }
    setState("failed");
  }

  if (done)
    return (
      <div className="step" role="status">
        <h3 ref={heading} tabIndex={-1}>
          {done.title}
        </h3>
        <p className="lead under">{done.text}</p>
      </div>
    );

  const field = (k: Key, text: string, o: { max: number; auto?: string; type?: HTMLInputTypeAttribute; optional?: boolean; hint?: string; list?: string; full?: boolean }) => (
    <div className={o.full ? "full" : undefined}>
      <label htmlFor={`ai-${k}`}>
        <span>
          {text} {o.optional ? <small>(optional)</small> : null}
        </span>
        {wrong[k] ? <em id={`ai-${k}-e`}>{wrong[k]}</em> : null}
      </label>
      <input
        id={`ai-${k}`}
        name={k}
        type={o.type ?? "text"}
        autoComplete={o.auto}
        list={o.list}
        placeholder={o.hint}
        maxLength={o.max}
        required={!o.optional}
        aria-invalid={wrong[k] ? true : undefined}
        aria-describedby={wrong[k] ? `ai-${k}-e` : undefined}
        onChange={() => setWrong((w) => ({ ...w, [k]: undefined }))}
      />
    </div>
  );

  return (
    <form action="/api/enquiry" method="post" onSubmit={submit} noValidate aria-labelledby="ai-book">
      <input type="hidden" name="formType" value="ai-check" />
      <input type="hidden" name="pageUrl" value="/services/ai-visibility" />
      <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {full ? <p className="notice full">This month is full. Leave your details and we’ll run yours on {nextRun}.</p> : null}
      {field("businessName", "Business name", { auto: "organization", max: LIMITS.business, full: true })}
      {field("town", "Town", { auto: "address-level2", list: "ai-towns", max: LIMITS.town })}
      {field("mainService", "What do you do?", { hint: "Plumber", max: LIMITS.services })}
      <datalist id="ai-towns">
        {gardenRouteTowns.map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
      {field("email", "Email", { auto: "email", type: "email", max: LIMITS.email })}
      {field("phone", "Phone", { auto: "tel", type: "tel", optional: true, max: LIMITS.phone })}
      {field("websiteUrl", "Website", { auto: "url", optional: true, hint: "yourbusiness.co.za", max: LIMITS.website, full: true })}
      <div className="full tick-row">
        <input id="ai-consent" type="checkbox" name="consent" value="yes" required aria-invalid={wrong.consent ? true : undefined} onChange={() => setWrong((w) => ({ ...w, consent: undefined }))} />
        <label htmlFor="ai-consent">
          <span>Use these details to run my check and contact me about it.</span>
          {wrong.consent ? <em>{wrong.consent}</em> : null}
        </label>
      </div>
      <div className="full tick-row">
        <input id="ai-tips" type="checkbox" name="marketingOptIn" value="yes" />
        <label htmlFor="ai-tips">
          <span>
            Send me tips on getting found online. <small>(optional)</small>
          </span>
        </label>
      </div>
      {turnstileEnabled ? (
        <div className="full">
          <Turnstile key={tries} onToken={setToken} onStatus={(s) => setSpam(s === "blocked" ? "blocked" : "")} resetKey={tokenReset} hidden={spam === "blocked"} />
        </div>
      ) : null}
      <div className="full" role="status">
        {spam === "blocked" ? (
          <p className="bad">
            The spam check didn’t load.{" "}
            <button
              type="button"
              className="so-link"
              onClick={() => {
                setSpam("");
                setToken("");
                setTries((n) => n + 1);
              }}
            >
              Try it again
            </button>
            , or email <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        ) : spam ? (
          <p className="bad">Please wait for the spam check to finish, then send again.</p>
        ) : state === "failed" ? (
          <p className="bad">
            We couldn’t send that just now. Try again, or email <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        ) : null}
      </div>
      <button type="submit" className="so-btn blue full" aria-disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : state === "failed" ? "Try again" : full ? "Join the list" : "Get my free check"}
      </button>
      <p className="full alt">
        <Link href="/legal#privacy">Privacy policy</Link>
      </p>
    </form>
  );
}
