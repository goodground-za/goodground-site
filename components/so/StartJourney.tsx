"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent, type HTMLInputTypeAttribute } from "react";

import { mailtoFor, postEnquiry } from "@/components/gg/enquiry";
import { packageName, parseArrival, type Answers, type Context } from "@/components/gg/start/data";
import { useLiveCounters, type LiveOffer } from "@/components/gg/useLiveCounters";
import { gardenRouteTowns, site } from "@/content/site";
import { funnelEvents, trackEvent } from "@/lib/analytics";
import { EMAIL_RE, LIMITS, WEBSITE_RE, firstName } from "@/lib/enquiryShared";
import { Btn } from "./Btn";

/**
 * /start-project: the whole enquiry, in four steps.
 *
 * Step 1 picks the route. A monthly plan goes Plan > Your business > Your
 * details (formType local-preview). Anything else goes Size > Timing > Your
 * details (formType start-project). Both post to /api/enquiry, which checks
 * every value again.
 *
 * Link parameters (?plan, ?offer, ?intent, ?package, ?service, ?ref, UTMs) are
 * whitelisted by parseArrival. Answers survive a reload in this tab, browser
 * Back moves between steps, and the painted frame is the progress bar
 * (data-gate, read by Line.tsx).
 */
type Choice = { value: string; name: string; text: string; pages?: number };
type StepKey = "service" | "size" | "timeline" | "plan" | "business" | "details";
type PickKey = Exclude<StepKey, "business" | "details">;

const CHOICES: Record<PickKey, { ask: string; text?: string; list: Choice[] }> = {
  service: {
    ask: "What do you need?",
    list: [
      { value: "local", name: "A monthly plan", text: "Your website, Google profile and AI visibility, from R950 a month." },
      { value: "new-website", name: "Custom site", text: "Built from scratch." },
      { value: "redesign", name: "Redesign", text: "We rebuild the site you have." },
      { value: "full-service", name: "Full Service", text: "Build, hosting, email, SEO and upkeep." },
      { value: "not-sure", name: "Not sure", text: "We’ll help you work it out." },
    ],
  },
  size: {
    ask: "How big is it?",
    text: "A rough idea is fine.",
    list: [
      { value: "starter", name: "Starter", text: "A few pages." },
      { value: "standard", name: "Standard", text: "An established business that needs to sell." },
      { value: "custom", name: "Custom", text: "Bookings and integrations." },
      { value: "not-sure", name: "Not sure", text: "We’ll work it out on a call." },
    ],
  },
  timeline: {
    ask: "When do we start?",
    list: [
      { value: "asap", name: "Now", text: "As soon as possible." },
      { value: "1-3-months", name: "Soon", text: "In 1 to 3 months." },
      { value: "3-6-months", name: "Later", text: "In 3 to 6 months." },
      { value: "exploring", name: "Just looking", text: "No date yet." },
    ],
  },
  plan: {
    ask: "Pick your plot.",
    text: "12-month plans. One month’s fee starts your build.",
    list: [
      { value: "local-start", name: "Start", text: "R950 a month", pages: 5 },
      { value: "local-plus", name: "Plus", text: "R1 750 a month", pages: 10 },
      { value: "local-pro", name: "Pro", text: "R2 750 a month", pages: 15 },
      { value: "local-help", name: "Help me pick", text: "We’ll suggest one." },
    ],
  },
};
const ROUTES: Record<"local" | "custom", StepKey[]> = {
  local: ["service", "plan", "business", "details"],
  custom: ["service", "size", "timeline", "details"],
};
const NEXT = {
  local: [
    ["1. We invoice", "One month’s fee, within 1 to 2 business days."],
    ["2. You brief us", "Once it’s paid, we send a short online brief."],
    ["3. We build", "Your site is live in 10 to 15 working days."],
  ],
  custom: [
    ["1. We reply", "Within 1 to 2 business days."],
    ["2. We talk", "One short call about your business."],
    ["3. You decide", "One fixed price. Pay 50/50 or over 12 months."],
  ],
};

const EMPTY = { businessName: "", town: "", mainServices: "", websiteUrl: "", gbp: "", fullName: "", email: "", phone: "", message: "" };
type Values = typeof EMPTY;
type Key = keyof Values;
type Wrong = Partial<Record<Key, string>>;
const SAVED = "gg-start";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
const routeOf = (a: Answers) => (a.service === "local" ? "local" : "custom");
const isPick = (k: StepKey): k is PickKey => k in CHOICES;

function problems(step: StepKey, v: Values, whatsapp: boolean): Wrong {
  const bad: Wrong = {};
  const need = (...keys: Key[]) =>
    keys.forEach((k) => {
      if (!v[k].trim()) bad[k] = "Required";
    });
  if (step === "business") {
    need("businessName", "town", "mainServices");
    if (v.websiteUrl.trim() && !WEBSITE_RE.test(v.websiteUrl.trim())) bad.websiteUrl = "Please check this";
  }
  if (step === "details") {
    need("fullName", "email");
    if (!bad.email && !EMAIL_RE.test(v.email.trim())) bad.email = "Please check this";
    if (whatsapp) need("phone");
  }
  return bad;
}

/** The first step still waiting for an answer: no link or Back button goes past it. */
function reach(a: Answers, v: Values) {
  const route = ROUTES[routeOf(a)];
  const i = route.findIndex((k) => (isPick(k) ? !a[k] : k === "business" ? Object.keys(problems(k, v, false)).length > 0 : true));
  return i < 0 ? route.length - 1 : i;
}

const urlFor = (step: number) => {
  const url = new URL(window.location.href);
  if (step) url.searchParams.set("step", String(step + 1));
  else url.searchParams.delete("step");
  return url;
};

export function StartJourney({ spots: typed }: { spots: LiveOffer }) {
  const spots = useLiveCounters()?.offer ?? typed;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [v, setV] = useState<Values>(EMPTY);
  const [whatsapp, setWhatsapp] = useState(false);
  const [context, setContext] = useState<Context>({ utm: {} });
  const [wrong, setWrong] = useState<Wrong>({});
  const [state, setState] = useState<"idle" | "sending" | "failed" | "sent">("idle");
  const [copy, setCopy] = useState(false);
  const [ready, setReady] = useState(false);
  const loadedAt = useRef(0);
  const timer = useRef(0);
  const moved = useRef(false);
  const frame = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const track = routeOf(answers);
  const route = ROUTES[track];
  const now = route[step];
  const sent = state === "sent";
  const offer = context.offer && (!answers.service || track === "local") ? (spots.soldOut ? "new-business-waitlist" : "new-business") : undefined;

  /* Arrival: the link first, then whatever this tab saved. Read after load, so the page itself stays static. */
  useEffect(() => {
    loadedAt.current = Date.now();
    const search = new URLSearchParams(window.location.search);
    const arrival = parseArrival(search, false);
    if (arrival.handoff) return window.location.replace(arrival.handoff);
    let a = arrival.answers;
    let values = EMPTY;
    let at = arrival.step;
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(SAVED) ?? "null");
      if (saved) {
        a = { ...saved.answers, ...arrival.answers };
        values = { ...EMPTY, ...saved.v };
        at = Math.max(at, Number(saved.step) || 0);
      }
    } catch {
      /* Storage can be blocked: start clean. */
    }
    const asked = Number(search.get("step"));
    if (asked >= 1) at = asked - 1;
    at = Math.min(Math.max(0, Math.trunc(at)), reach(a, values));
    const id = requestAnimationFrame(() => {
      setContext(arrival.context);
      setAnswers(a);
      setV(values);
      setStep(at);
      setReady(true);
      window.history.replaceState(window.history.state, "", urlFor(at));
    });
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!ready || sent) return;
    try {
      window.sessionStorage.setItem(SAVED, JSON.stringify({ answers, v, step }));
    } catch {
      /* Fine without it. */
    }
  }, [answers, v, step, ready, sent]);

  useEffect(() => {
    const back = () => {
      moved.current = true;
      setWrong({});
      const wanted = Number(new URLSearchParams(window.location.search).get("step")) || 1;
      setStep(Math.min(Math.max(0, wanted - 1), reach(answers, v)));
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [answers, v]);

  /* A new step: paint the next part of the frame, and put the reader at the new question. */
  useEffect(() => {
    window.dispatchEvent(new Event("so-step"));
    if (ready) trackEvent("step_view", { step: step + 1 });
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus({ preventScroll: true });
    const top = (sent ? heading.current : frame.current)?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight * 0.3) window.scrollBy({ top: top - 40, behavior: still() ? "auto" : "smooth" });
  }, [step, sent, ready]);

  const go = useCallback((to: number) => {
    window.clearTimeout(timer.current);
    moved.current = true;
    setWrong({});
    setState("idle");
    setStep(to);
    window.history.pushState(window.history.state, "", urlFor(to));
  }, []);

  const drop = (key: "offer" | "intent" | "pkg") => {
    setContext((c) => ({ ...c, [key]: undefined }));
    const url = new URL(window.location.href);
    url.searchParams.delete(key === "pkg" ? "package" : key);
    if (url.searchParams.get("plan")?.startsWith("launch")) url.searchParams.delete("plan");
    window.history.replaceState(window.history.state, "", url);
  };

  const choose = (key: PickKey, value: string) => {
    window.clearTimeout(timer.current);
    setAnswers((a) => ({ ...a, [key]: value }));
    // The New Business Offer is for the Start plan only.
    if (key === "plan" && value !== "local-start" && context.offer) drop("offer");
    trackEvent("step_complete", { step: step + 1, answer: value });
    if (key === "plan") funnelEvents.planCardClick({ plan: value, ref: context.ref ?? "none" });
    // A beat to see the choice land.
    timer.current = window.setTimeout(() => go(step + 1), still() ? 0 : 240);
  };

  const startOver = () => {
    const url = new URL(window.location.href);
    for (const k of ["plan", "service", "package"]) url.searchParams.delete(k);
    window.history.replaceState(window.history.state, "", url);
    setAnswers({});
    setV(EMPTY);
    setWhatsapp(false);
    go(0);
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
    const bad = problems(now, v, track === "local" && whatsapp);
    if (Object.keys(bad).length) return show(bad);
    if (now === "business") return go(step + 1);

    setState("sending");
    const common = {
      fullName: v.fullName,
      businessName: v.businessName,
      email: v.email,
      phone: v.phone,
      message: v.message,
      ref: context.ref,
      ...context.utm,
      pageUrl: window.location.pathname,
      loadedAt: String(loadedAt.current),
      website: (form.elements.namedItem("website") as HTMLInputElement).value,
    };
    const result = await postEnquiry(
      track === "local"
        ? { ...common, formType: "local-preview", plan: answers.plan, offer, town: v.town, mainServices: v.mainServices, websiteUrl: v.websiteUrl, gbp: v.gbp, whatsappOptIn: whatsapp ? "yes" : undefined }
        : { ...common, formType: "start-project", service: answers.service, size: answers.size, timeline: answers.timeline, intent: context.intent, package: context.pkg },
    );
    if (result.status === "invalid") {
      const keys = (Object.keys(result.errors) as string[]).filter((k): k is Key => k in EMPTY);
      const back: Wrong = Object.fromEntries(keys.map((k) => [k, "Please check this"]));
      if (!keys.length) return setState("failed");
      setState("idle");
      // A problem with the business step sends the visitor back to it.
      if (keys.some((k) => !form.elements.namedItem(k))) {
        go(route.indexOf("business"));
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
    // Whitelisted values only: never a name, an email or a business.
    if (track === "local") funnelEvents.previewRequestSent({ plan: answers.plan ?? "none", offer: offer ?? "none", ref: context.ref ?? "none" });
    funnelEvents.enquirySent({ track, service: track === "custom" ? answers.service : undefined, plan: answers.plan, package: context.pkg, ref: context.ref, intent: context.intent });
    moved.current = true;
    setCopy(result.copy);
    setState("sent");
  }

  const said = route.flatMap((k, i) => {
    if (isPick(k)) {
      const c = CHOICES[k].list.find((o) => o.value === answers[k]);
      return c ? [{ i, ask: CHOICES[k].ask, text: c.name, more: c.pages ? c.text : "" }] : [];
    }
    return k === "business" && v.businessName.trim() && i < step ? [{ i, ask: "Your business", text: v.businessName.trim(), more: v.town.trim() }] : [];
  });

  const notice: { text: string; key: "offer" | "intent" | "pkg" } | null =
    offer === "new-business"
      ? { key: "offer", text: `New Business Offer: your first month is free. ${spots.total} spaces a month.` }
      : offer
        ? { key: "offer", text: "This month’s New Business Offer is full. This puts you on the waitlist." }
        : context.intent === "quote"
          ? { key: "intent", text: "You’re asking for a fixed quote." }
          : context.intent === "seo-audit"
            ? { key: "intent", text: "You’re asking for an SEO audit." }
            : context.pkg
              ? { key: "pkg", text: `You’re asking about the ${packageName(context.pkg)} package.` }
              : null;

  const field = (k: Key, text: string, o: { auto?: string; type?: HTMLInputTypeAttribute; full?: boolean; optional?: boolean; hint?: string; list?: string; max: number }) => (
    <div className={o.full ? "full" : undefined}>
      <label htmlFor={`so-${k}`}>
        <span>
          {text} {o.optional ? <small>(optional)</small> : null}
        </span>
        {wrong[k] ? <em id={`so-${k}-e`}>{wrong[k]}</em> : null}
      </label>
      <input
        id={`so-${k}`}
        name={k}
        type={o.type ?? "text"}
        autoComplete={o.auto}
        list={o.list}
        placeholder={o.hint}
        maxLength={o.max}
        required={!o.optional}
        value={v[k]}
        aria-invalid={wrong[k] ? true : undefined}
        aria-describedby={wrong[k] ? `so-${k}-e` : undefined}
        onChange={(e) => {
          setV((old) => ({ ...old, [k]: e.target.value }));
          setWrong((w) => ({ ...w, [k]: undefined }));
        }}
      />
    </div>
  );

  const first = firstName(v.fullName);

  const sendLabel =
    state === "sending"
      ? "Sending…"
      : state === "failed"
        ? "Try again"
        : offer === "new-business-waitlist"
          ? "Join the waitlist"
          : track === "local"
            ? "Start my plan"
            : context.intent === "quote"
              ? "Get my fixed quote"
              : "Send my enquiry";

  const key = isPick(now) ? now : null;
  const pickList = key ? (
    <>
      <ul className={`picks ${key}`} aria-labelledby="so-ask">
        {CHOICES[key].list.map((o) => (
          <li key={o.value}>
            <button type="button" aria-pressed={answers[key] === o.value} onClick={() => choose(key, o.value)}>
              <span>
                <b>{o.name}</b> {o.text}
              </span>
              {o.pages ? (
                <span className="pages">
                  <span className="plots" aria-hidden="true">
                    {Array.from({ length: o.pages }, (_, i) => (
                      <i key={i} />
                    ))}
                  </span>
                  Up to {o.pages} pages
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
      {key === "service" ? (
        <p className="alt">
          Rather talk? <a href={site.whatsapp.link}>WhatsApp us</a>, or email <a href={`mailto:${site.email}`}>{site.email}</a>
        </p>
      ) : null}
      {key === "plan" ? (
        <p className="alt">
          <Link href="/pricing">See what’s in each plan</Link>
        </p>
      ) : null}
      {key === "size" && answers.service === "not-sure" ? (
        <p className="alt">
          Most small businesses start with a monthly plan. <Link href="/pricing">See the plans</Link>
        </p>
      ) : null}
    </>
  ) : null;

  const businessForm = (
    <form onSubmit={submit} noValidate aria-labelledby="so-ask">
      {field("businessName", "Business name", { auto: "organization", max: LIMITS.business })}
      {field("town", "Town", { auto: "address-level2", list: "so-towns", max: LIMITS.town })}
      <datalist id="so-towns">
        {gardenRouteTowns.map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
      {field("mainServices", "What do you do?", { full: true, hint: "Geyser repairs, drain cleaning", max: LIMITS.services })}
      {field("websiteUrl", "Current website", { full: true, optional: true, auto: "url", hint: "yourbusiness.co.za", max: LIMITS.website })}
      <fieldset className="full three">
        <legend>
          <span>
            Do you have a Google Business Profile? <small>(optional)</small>
          </span>
        </legend>
        {[
          ["yes", "Yes"],
          ["no", "No"],
          ["not-sure", "Not sure"],
        ].map(([value, text]) => (
          <label key={value}>
            <input type="radio" name="gbp" value={value} checked={v.gbp === value} onChange={() => setV((old) => ({ ...old, gbp: value }))} />
            <span>{text}</span>
          </label>
        ))}
      </fieldset>
      <button type="submit" className="so-btn blue full">
        Next
      </button>
    </form>
  );

  const detailsForm = (
    <form onSubmit={submit} noValidate aria-labelledby="so-ask">
      {field("fullName", "Your name", { auto: "name", max: LIMITS.name, full: track === "local" })}
      {track === "custom" ? field("businessName", "Business", { auto: "organization", optional: true, max: LIMITS.business }) : null}
      {field("email", "Email", { auto: "email", type: "email", max: LIMITS.email })}
      {field("phone", "Phone", { auto: "tel", type: "tel", optional: !(track === "local" && whatsapp), max: LIMITS.phone })}
      <div className="full">
        <label htmlFor="so-message">
          <span>
            Anything else? <small>(optional)</small>
          </span>
        </label>
        <textarea id="so-message" name="message" rows={3} maxLength={LIMITS.message} value={v.message} onChange={(e) => setV((old) => ({ ...old, message: e.target.value }))} />
      </div>
      {track === "local" ? (
        <label className="full check">
          <input type="checkbox" checked={whatsapp} onChange={(e) => setWhatsapp(e.target.checked)} />
          <span>WhatsApp me updates about my plan. I can stop at any time.</span>
        </label>
      ) : null}
      <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="full" role="status">
        {state === "failed" ? (
          <p className="bad">
            We couldn’t send that just now. Your answers are saved. Try again, or{" "}
            <a
              href={mailtoFor("Website enquiry", [
                ...said.map((s) => `${s.ask} ${s.text} ${s.more}`.trim()),
                ...(Object.keys(EMPTY) as Key[]).filter((k) => v[k].trim()).map((k) => v[k].trim()),
              ])}
            >
              email us your answers
            </a>
            .
          </p>
        ) : null}
      </div>
      <button type="submit" className="so-btn blue full" aria-disabled={state === "sending"}>
        {sendLabel}
      </button>
      <p className="full alt">
        We only use this to reply. <Link href="/legal#privacy">Privacy policy</Link>
      </p>
    </form>
  );

  return (
    <>
      <section className="canola so-start">
        <div className="in">
          {sent ? (
            <div className="pitch thanks">
              <h1 ref={heading} tabIndex={-1}>
                Thanks{first ? `, ${first}` : ""}. <br className="d" />
                We’ve got it.
              </h1>
              <p className="lead">
                {track === "custom"
                  ? "We reply within 1 to 2 business days."
                  : offer === "new-business-waitlist"
                    ? "We’ll tell you as soon as a space opens."
                    : offer
                      ? "We’ll confirm your New Business Offer space within 1 to 2 business days."
                      : "We’ll email your deposit invoice within 1 to 2 business days."}
              </p>
              {copy ? <p className="lead">We’ve sent a copy to {v.email.trim()}.</p> : null}
              <Btn href="/work" tone="blue">
                See our work
              </Btn>
            </div>
          ) : (
            <div className="pitch">
              <h1>
                Start your <br className="d" />
                website.
              </h1>
              <p className="lead">Four quick steps. No obligation.</p>
              {said.length ? (
                <div className="said">
                  <h2>Your answers</h2>
                  <ul>
                    {said.map((s) => (
                      <li key={s.i}>
                        <button type="button" onClick={() => go(s.i)}>
                          <b>{s.text}</b> {s.more} <u>Change</u>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="so-link" onClick={startOver}>
                    Start over
                  </button>
                </div>
              ) : (
                <figure className="d">
                  <blockquote className="lead">“Communication was excellent, everything was clearly explained, and we always knew where the project stood.”</blockquote>
                  <figcaption>Roam Local, Google review</figcaption>
                </figure>
              )}
            </div>
          )}

          <div className="frame" ref={frame} data-ln="box" data-x="r" data-gate={sent ? 1 : (step + 1) / 4.001}>
            {sent ? (
              <svg viewBox="0 0 300 220" className="tick" role="img" aria-label="Sent">
                <path pathLength={1} d="M20 120 L110 200 L280 20" />
              </svg>
            ) : (
              <div className="step" key={now}>
                <p className="where">
                  <span id="so-where">Step {step + 1} of 4</span>
                  {step ? (
                    <button type="button" className="so-link" onClick={() => go(step - 1)}>
                      Back
                    </button>
                  ) : null}
                </p>
                <h2 ref={heading} tabIndex={-1} id="so-ask" aria-describedby="so-where">
                  {isPick(now) ? CHOICES[now].ask : now === "business" ? "Your business." : "Your details."}
                </h2>
                {isPick(now) && CHOICES[now].text ? <p className="under">{CHOICES[now].text}</p> : null}
                {notice ? (
                  <p className="notice">
                    {notice.text}{" "}
                    <button type="button" className="so-link" onClick={() => drop(notice.key)}>
                      Remove
                    </button>
                  </p>
                ) : null}
                {pickList ?? (now === "business" ? businessForm : detailsForm)}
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

      <section className="blue l so-next" aria-label="What happens next">
        <div className="in">
          <i className="so-ln d" aria-hidden="true" data-ln="to" data-x="l" style={{ "--at": 180 } as CSSProperties} />
          <ol>
            {NEXT[answers.service ? track : "local"].map(([title, text]) => (
              <li key={title}>
                <h2>{title}</h2>
                <p className="lead">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
