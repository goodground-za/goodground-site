"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type HTMLInputTypeAttribute } from "react";

import { mailtoFor, postEnquiry, sourceParams } from "@/components/gg/enquiry";
import { site } from "@/content/site";
import { trackEvent } from "@/lib/analytics";
import { EMAIL_RE, LIMITS, TOPICS, firstName, type TopicKey } from "@/lib/enquiryShared";

/**
 * /contact: a message in three steps (topic, message, details), posted to
 * /api/enquiry as formType "contact". The server re-checks every value; the
 * topic list is the shared whitelist in lib/enquiryShared.ts. The free AI
 * check is not a topic here: it has its own form with its own guardrails.
 * Answers survive a reload in this tab.
 */
const PICKS: { value: Exclude<TopicKey, "ai-check">; name: string; text: string }[] = [
  { value: "project", name: "A new website", text: "Tell us what you have in mind." },
  { value: "general", name: "A question", text: "About us, our plans or how we work." },
  { value: "support", name: "My existing site", text: "Help with a site we built for you." },
  { value: "partnerships", name: "Working together", text: "Partnerships and referrals." },
  { value: "press", name: "Press", text: "Interviews and media." },
  { value: "other", name: "Something else", text: "Anything at all." },
];
const STEPS = ["topic", "message", "details"] as const;
type Step = (typeof STEPS)[number];
const ASK: Record<Step, string> = { topic: "What’s it about?", message: "Your message.", details: "Where do we reply?" };
const HINT: Partial<Record<TopicKey, string>> = {
  project: "What does your business do, and what should the website help with?",
  general: "Ask away.",
  support: "Which site is it, and what do you need?",
  partnerships: "Who are you, and what do you have in mind?",
  press: "Your publication, and what the piece is about.",
};

const EMPTY = { message: "", businessName: "", fullName: "", email: "", phone: "" };
type Values = typeof EMPTY;
type Key = keyof Values;
type Wrong = Partial<Record<Key, string>>;
const SAVED = "gg-contact";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
const isTopic = (v: unknown): v is (typeof PICKS)[number]["value"] => PICKS.some((p) => p.value === v);

function problems(step: Step, v: Values): Wrong {
  const bad: Wrong = {};
  if (step === "message" && !v.message.trim()) bad.message = "Required";
  if (step === "details") {
    if (!v.fullName.trim()) bad.fullName = "Required";
    if (!v.email.trim()) bad.email = "Required";
    else if (!EMAIL_RE.test(v.email.trim())) bad.email = "Please check this";
  }
  return bad;
}

export function ContactJourney() {
  const [step, setStep] = useState(0);
  const [topic, setTopic] = useState<TopicKey | undefined>();
  const [v, setV] = useState<Values>(EMPTY);
  const [wrong, setWrong] = useState<Wrong>({});
  const [state, setState] = useState<"idle" | "sending" | "failed" | "sent">("idle");
  const [copy, setCopy] = useState(false);
  const [ready, setReady] = useState(false);
  const loadedAt = useRef(0);
  const timer = useRef(0);
  const moved = useRef(false);
  const frame = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const now = STEPS[step];
  const sent = state === "sent";
  const picked = PICKS.find((p) => p.value === topic);

  /* Read after load, so the page itself stays static. */
  useEffect(() => {
    loadedAt.current = Date.now();
    let t: TopicKey | undefined;
    let values = EMPTY;
    let at = 0;
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(SAVED) ?? "null");
      if (saved) {
        t = isTopic(saved.topic) ? saved.topic : undefined;
        values = { ...EMPTY, ...saved.v };
        at = t ? Math.min(Number(saved.step) || 0, values.message.trim() ? 2 : 1) : 0;
      }
    } catch {
      /* Storage can be blocked: start clean. */
    }
    const id = requestAnimationFrame(() => {
      setTopic(t);
      setV(values);
      setStep(at);
      setReady(true);
    });
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!ready || sent) return;
    try {
      window.sessionStorage.setItem(SAVED, JSON.stringify({ topic, v, step }));
    } catch {
      /* Fine without it. */
    }
  }, [topic, v, step, ready, sent]);

  /* A new step: put the reader at the new question. */
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus({ preventScroll: true });
    const top = (sent ? heading.current : frame.current)?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight * 0.3) window.scrollBy({ top: top - 40, behavior: still() ? "auto" : "smooth" });
  }, [step, sent]);

  const go = (to: number) => {
    window.clearTimeout(timer.current);
    moved.current = true;
    setWrong({});
    setState("idle");
    setStep(to);
  };

  const choose = (value: TopicKey) => {
    window.clearTimeout(timer.current);
    setTopic(value);
    trackEvent("contact_topic", { topic: value });
    // A beat to see the choice land.
    timer.current = window.setTimeout(() => go(1), still() ? 0 : 240);
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const form = event.currentTarget;
    const show = (bad: Wrong) => {
      setWrong(bad);
      const first = (Object.keys(EMPTY) as Key[]).find((k) => bad[k] && form.elements.namedItem(k));
      if (first) (form.elements.namedItem(first) as HTMLElement).focus();
    };
    const bad = problems(now, v);
    if (Object.keys(bad).length) return show(bad);
    if (now === "message") return go(2);

    setState("sending");
    const result = await postEnquiry({
      formType: "contact",
      topic,
      message: v.message,
      businessName: v.businessName,
      fullName: v.fullName,
      email: v.email,
      phone: v.phone,
      ...sourceParams("contact"),
      pageUrl: window.location.pathname,
      loadedAt: String(loadedAt.current),
      website: (form.elements.namedItem("website") as HTMLInputElement).value,
    });
    if (result.status === "invalid") {
      const keys = (Object.keys(result.errors) as string[]).filter((k): k is Key => k in EMPTY);
      if (!keys.length) return setState("failed");
      setState("idle");
      const back: Wrong = Object.fromEntries(keys.map((k) => [k, "Please check this"]));
      // A problem with the message sends the visitor back to it.
      if (keys.some((k) => !form.elements.namedItem(k))) {
        go(1);
        return setWrong(back);
      }
      return show(back);
    }
    if (result.status === "error") return setState("failed");
    try {
      window.sessionStorage.removeItem(SAVED);
    } catch {
      /* Nothing to clear. */
    }
    // Whitelisted value only: never a name, an email or the message.
    trackEvent("contact_sent", { topic: topic ?? "general" });
    moved.current = true;
    setCopy(result.copy);
    setState("sent");
  }

  const field = (k: Key, text: string, o: { auto?: string; type?: HTMLInputTypeAttribute; full?: boolean; optional?: boolean; max: number }) => (
    <div className={o.full ? "full" : undefined}>
      <label htmlFor={`ct-${k}`}>
        <span>
          {text} {o.optional ? <small>(optional)</small> : null}
        </span>
        {wrong[k] ? <em id={`ct-${k}-e`}>{wrong[k]}</em> : null}
      </label>
      <input
        id={`ct-${k}`}
        name={k}
        type={o.type ?? "text"}
        autoComplete={o.auto}
        maxLength={o.max}
        required={!o.optional}
        value={v[k]}
        aria-invalid={wrong[k] ? true : undefined}
        aria-describedby={wrong[k] ? `ct-${k}-e` : undefined}
        onChange={(e) => {
          setV((old) => ({ ...old, [k]: e.target.value }));
          setWrong((w) => ({ ...w, [k]: undefined }));
        }}
      />
    </div>
  );

  const first = firstName(v.fullName);

  const topicStep = (
    <>
      <ul className="picks topics" aria-labelledby="ct-ask">
        {PICKS.map((o) => (
          <li key={o.value}>
            <button type="button" aria-pressed={topic === o.value} onClick={() => choose(o.value)}>
              <span>
                <b>{o.name}</b> {o.text}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="alt">
        Want to know if AI tools recommend you? <Link href="/services/ai-visibility#book">The free AI check has its own form</Link>.
      </p>
    </>
  );

  const messageStep = (
    <form onSubmit={submit} noValidate aria-labelledby="ct-ask">
      {topic === "project" ? (
        <p className="full notice">
          Want prices and a next step fast? <Link href="/start-project">The Start my website form</Link> takes about a minute. Or carry on here.
        </p>
      ) : null}
      <div className="full">
        <label htmlFor="ct-message">
          <span>Your message</span>
          {wrong.message ? <em id="ct-message-e">{wrong.message}</em> : null}
        </label>
        <textarea
          id="ct-message"
          name="message"
          rows={6}
          maxLength={LIMITS.message}
          required
          placeholder={(topic && HINT[topic]) || "How can we help?"}
          value={v.message}
          aria-invalid={wrong.message ? true : undefined}
          aria-describedby={wrong.message ? "ct-message-e" : "ct-message-n"}
          onChange={(e) => {
            setV((old) => ({ ...old, message: e.target.value }));
            setWrong((w) => ({ ...w, message: undefined }));
          }}
        />
        <p className="count" id="ct-message-n" aria-live="polite">
          {v.message.length > LIMITS.message * 0.8 ? `${LIMITS.message - v.message.length} characters left` : ""}
        </p>
      </div>
      {field("businessName", "Business name", { auto: "organization", optional: true, full: true, max: LIMITS.business })}
      <button type="submit" className="so-btn full">
        Next
      </button>
    </form>
  );

  const detailsStep = (
    <form onSubmit={submit} noValidate aria-labelledby="ct-ask">
      {field("fullName", "Your name", { auto: "name", full: true, max: LIMITS.name })}
      {field("email", "Email", { auto: "email", type: "email", max: LIMITS.email })}
      {field("phone", "Phone", { auto: "tel", type: "tel", optional: true, max: LIMITS.phone })}
      <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="full" role="status">
        {state === "failed" ? (
          <p className="bad">
            We couldn’t send that just now. Your message is saved. Try again, or{" "}
            <a href={mailtoFor(`Message: ${picked?.name ?? TOPICS.general}`, [v.message.trim(), "", v.fullName.trim(), v.businessName.trim(), v.phone.trim()].filter((l, i) => i < 2 || l))}>
              email it to us instead
            </a>
            .
          </p>
        ) : null}
      </div>
      <button type="submit" className="so-btn full" aria-disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : state === "failed" ? "Try again" : "Send my message"}
      </button>
      <p className="full alt">
        We only use this to reply. <Link href="/legal#privacy">Privacy policy</Link>
      </p>
    </form>
  );

  return (
    <section className="v3-top v3-start v3-contact t-lav">
      <div className="in">
        {sent ? (
          <div className="pitch thanks">
            <h1 ref={heading} tabIndex={-1}>
              Thanks{first ? `, ${first}` : ""}. We’ve got it.
            </h1>
            <p className="lead">A real person reads every message. We reply by email within 1 to 2 business days.</p>
            {copy ? <p className="lead">We’ve sent a copy to {v.email.trim()}.</p> : null}
            <div className="go">
              <Link className="v3-btn on-tone" href="/work">
                See our work
              </Link>
            </div>
          </div>
        ) : (
          <div className="pitch">
            <h1>Talk to us.</h1>
            <p className="lead">Three quick steps. We reply within 1 to 2 business days, by email, from a real person.</p>
            {picked && step > 0 ? (
              <div className="said">
                <h2>About</h2>
                <ul>
                  <li>
                    <button type="button" onClick={() => go(0)}>
                      <b>{picked.name}</b> <u>Change</u>
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <figure className="quote">
                <blockquote>“Communication was excellent, everything was clearly explained, and we always knew where the project stood.”</blockquote>
                <figcaption>Roam Local, Google review</figcaption>
              </figure>
            )}
            <p className="direct">
              Rather email? <a href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          </div>
        )}

        <div className="v3-form" ref={frame}>
          {sent ? (
            <svg viewBox="0 0 300 220" className="tick" role="img" aria-label="Sent">
              <path pathLength={1} d="M20 120 L110 200 L280 20" />
            </svg>
          ) : (
            <div className="step" key={now}>
              <div className="bar" aria-hidden="true">
                <i style={{ "--w": `${((step + 1) / STEPS.length) * 100}%` } as CSSProperties} />
              </div>
              <p className="where">
                <span id="ct-where">
                  Step {step + 1} of {STEPS.length}
                </span>
                {step ? (
                  <button type="button" className="so-link" onClick={() => go(step - 1)}>
                    Back
                  </button>
                ) : null}
              </p>
              <h2 ref={heading} tabIndex={-1} id="ct-ask" aria-describedby="ct-where">
                {ASK[now]}
              </h2>
              {now === "topic" ? topicStep : now === "message" ? messageStep : detailsStep}
              <noscript>
                <p className="bad">
                  This form needs JavaScript. You can also email <a href={`mailto:${site.email}`}>{site.email}</a>.
                </p>
              </noscript>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
