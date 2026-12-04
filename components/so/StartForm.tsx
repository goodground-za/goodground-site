"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { site } from "@/content/site";
import { Btn } from "./Btn";

const PLANS = [
  { key: "start", name: "Start", price: "R950" },
  { key: "plus", name: "Plus", price: "R1 750" },
  { key: "pro", name: "Pro", price: "R2 750" },
  { key: "unsure", name: "Not sure", price: "Help me pick" },
];

/** An email address, or a phone number: the same test as the server. */
const REACHABLE = /^([^\s@]+@[^\s@]+\.[^\s@]{2,}|[+()\d\s.-]{9,20})$/;

type Field = "business" | "name" | "contact";
type State = "idle" | "sending" | "failed" | "sent";

/** The start page: heading, form inside the line's frame, and its three outcomes. */
export function StartForm() {
  const [asked, setAsked] = useState({ plan: "", ref: "" });
  const [plan, setPlan] = useState<string | null>(null);
  const chosen = plan ?? (PLANS.some((p) => p.key === asked.plan) ? asked.plan : "unsure");
  const [state, setState] = useState<State>("idle");
  const [wrong, setWrong] = useState<Partial<Record<Field, string>>>({});
  const loadedAt = useRef(0);
  const result = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    loadedAt.current = Date.now();
    // Read after load, not with useSearchParams, so the form is in the static HTML.
    const q = new URLSearchParams(window.location.search);
    const frame = requestAnimationFrame(() => setAsked({ plan: (q.get("plan") ?? "").replace("local-", ""), ref: q.get("ref") ?? "" }));
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (state === "sent") result.current?.focus();
  }, [state]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const found: Partial<Record<Field, string>> = {};
    for (const k of ["business", "name", "contact"] as Field[]) if (!data[k]?.trim()) found[k] = "Required";
    if (!found.contact && !REACHABLE.test(data.contact.trim())) found.contact = "Please check this";
    setWrong(found);
    const first = Object.keys(found)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, loadedAt: loadedAt.current, ref: asked.ref }),
      });
      setState(res.ok ? "sent" : "failed");
    } catch {
      setState("failed");
    }
  }

  const label = (k: Field, text: string) => (
    <label htmlFor={`so-${k}`}>
      {text}
      {wrong[k] ? <em id={`so-${k}-e`}>{wrong[k]}</em> : null}
    </label>
  );
  const field = (k: Field, auto: string) => (
    <input
      id={`so-${k}`}
      name={k}
      autoComplete={auto}
      maxLength={120}
      aria-invalid={wrong[k] ? true : undefined}
      aria-describedby={wrong[k] ? `so-${k}-e` : undefined}
      onInput={() => setWrong((w) => ({ ...w, [k]: undefined }))}
    />
  );

  return (
    <section className="canola so-start">
      <div className="in">
        {state === "sent" ? (
          <div className="pitch">
            <h1 ref={result} tabIndex={-1}>
              Thanks. <br className="d" />
              We’ve got it.
            </h1>
            <p className="lead">We reply within 1 to 2 business days.</p>
            <p className="lead">While you wait, see what we’ve built.</p>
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
            <p className="lead">
              It takes about a minute. <br className="d" />
              No obligation.
            </p>
            <figure className="d">
              <blockquote className="lead">“Communication was excellent, everything was clearly explained, and we always knew where the project stood.”</blockquote>
              <figcaption>Roam Local, Google review</figcaption>
            </figure>
          </div>
        )}
        <div className="frame" data-ln="box" data-x="r">
          {state === "sent" ? (
            <svg viewBox="0 0 300 220" className="tick" role="img" aria-label="Sent">
              <path pathLength={1} d="M20 120 L110 200 L280 20" />
            </svg>
          ) : (
            <form onSubmit={send} noValidate>
              <div className="full">
                {label("business", "Business name")}
                {field("business", "organization")}
              </div>
              <fieldset className="full">
                <legend>Which plan?</legend>
                {PLANS.map((p) => (
                  <label key={p.key}>
                    <input type="radio" name="plan" value={p.key} checked={chosen === p.key} onChange={() => setPlan(p.key)} />
                    <span>
                      <b>{p.name}</b>
                      {p.price}
                    </span>
                  </label>
                ))}
              </fieldset>
              <div>
                {label("name", "Your name")}
                {field("name", "name")}
              </div>
              <div>
                {label("contact", "Phone or email")}
                {field("contact", "email")}
              </div>
              <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <div className="full" role="status">
                {state === "failed" ? (
                  <p className="bad">
                    We couldn’t send that just now. Your details are still here. Try again, or <a href={site.whatsapp.link}>WhatsApp us</a>.
                  </p>
                ) : null}
              </div>
              <button type="submit" className="so-btn blue full" disabled={state === "sending"}>
                {state === "sending" ? "Sending…" : state === "failed" ? "Try again" : "Start my website"}
              </button>
              <p className="full alt">
                Rather talk? <a href={site.whatsapp.link}>WhatsApp us</a>, or email <a href={`mailto:${site.email}`}>{site.email}</a>
              </p>
              <p className="full alt">
                We only use this to reply. <Link href="/legal#privacy">Privacy policy</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
