"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { BottomSheet, type BottomSheetHandle } from "@/components/gg/BottomSheet";
import { Icon, type IconName } from "@/components/gg/Icon";
import { briefSections, overall, stepStats, str } from "@/components/gg/onboarding/logic";
import { savedLabel, useBrief } from "@/components/gg/onboarding/store";
import { estimateMinutes, FILES_SEND, PLAN_FROM_SLUG, trackConfig, type Step, type Track } from "@/components/gg/onboarding/steps";
import { buildTime } from "@/content/pricing";
import { site } from "@/content/site";

import { Logo } from "../Nav";
import { StepFields, type StepContext } from "./Fields";

/**
 * /onboarding: the client brief, in the V3 look. Sent by link once a client is ready to go ahead.
 *
 * Welcome, then one step at a time (a list of sections on the left on a laptop, a pill that opens
 * the same list on a phone), then Review and send. Every answer saves on this device as it is
 * typed (components/gg/onboarding/store.ts), so a client can stop and come back in the same
 * browser. Required answers never block a step: Review lists what is missing, with a link to each.
 *
 * Link parameters, all optional and whitelisted: ?name, ?email, ?business prefill the brief;
 * ?plan=local-start|local-plus|local-pro|custom ticks the plan; ?track=local is the short brief.
 */
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
const clean = (value: string | null, max: number) => (value ?? "").replace(/[\u0000-\u001F\u007F<>]/g, "").trim().slice(0, max);
const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";

function readPrefill() {
  const q = new URLSearchParams(window.location.search);
  return {
    name: clean(q.get("name"), 80),
    email: clean(q.get("email"), 120),
    business: clean(q.get("business"), 120),
    plan: PLAN_FROM_SLUG[clean(q.get("plan"), 20).toLowerCase()] ?? "",
  };
}

const READY: [IconName, string][] = [
  ["image", "Your logo, and photos of your team, premises and work"],
  ["layout", "Brand colours and fonts, if you know them"],
  ["list", "Your services, prices and the towns you serve"],
  ["star", "A few reviews or testimonials"],
  ["compass", "Where your domain and email are managed, if applicable"],
  ["shield", "Your POPIA Information Officer’s name"],
];
const READY_SHORT: [IconName, string][] = [
  ["doc", "Your business’s registered name and address"],
  ["list", "Your services and the towns you serve"],
  ["image", "Your logo and photos, if you have them"],
  ["compass", "Where your domain and email are managed, if applicable"],
];
const HOW: [string, string][] = [
  ["Answer what you can", "Rough notes are fine. Skip anything and come back to it."],
  ["Share your files", "Paste a folder link, or ask us for a Google Drive folder."],
  ["Review and send", "See what’s missing, confirm, and send it to us."],
];

type Status = "done" | "current" | "upcoming" | "attention";

function Mark({ n, state }: { n: number; state: Status }) {
  return (
    <span className={`ob-mark is-${state}`} aria-hidden="true">
      {state === "done" ? <Icon name="check" size={13} stroke={3} /> : state === "attention" ? "!" : n}
    </span>
  );
}

function Ring({ percent }: { percent: number }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <span className="ob-ring" role="img" aria-label={`${percent}% of required answers done`}>
      <svg viewBox="0 0 112 112" aria-hidden="true">
        <circle cx="56" cy="56" r={r} />
        <circle cx="56" cy="56" r={r} className="ob-ring__arc" strokeDasharray={c} strokeDashoffset={c * (1 - percent / 100)} transform="rotate(-90 56 56)" />
      </svg>
      <b aria-hidden="true">{percent}%</b>
    </span>
  );
}

export function Brief({ token, track = "full" }: { token: string; track?: Track }) {
  const cfg = useMemo(() => trackConfig(track), [track]);
  const short = track === "local";
  const steps = cfg.steps;
  const REVIEW = cfg.review;
  const { state, ready, status, update, setAnswer, flush } = useBrief(token, track);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [now, setNow] = useState(0);
  const [toast, setToast] = useState<{ message: string; undo?: () => void; on: boolean }>({ message: "", on: false });
  const [announce, setAnnounce] = useState("");
  const [consents, setConsents] = useState({ accuracy: false, rights: false, use: false });
  // null until the client edits it: the sign-off name follows the name given in step 1.
  const [typedName, setConfirmName] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [tried, setTried] = useState(false);
  const [allMissing, setAllMissing] = useState(false);
  const toastTimer = useRef(0);
  const title = useRef<HTMLHeadingElement>(null);
  const stepsSheet = useRef<BottomSheetHandle>(null);
  const laterSheet = useRef<BottomSheetHandle>(null);
  const loadedAt = useRef(0);
  const prefilled = useRef(false);

  const a = state.answers;
  const confirmName = typedName ?? str(a, "fullName");

  /* ---- prefill from the link, once, after the saved draft is read */
  useEffect(() => {
    if (!ready || prefilled.current) return;
    prefilled.current = true;
    loadedAt.current = Date.now();
    const p = readPrefill();
    const patch: Record<string, string> = {};
    if (p.name && !str(a, "fullName")) patch.fullName = p.name;
    if (p.email && !str(a, "email")) patch.email = p.email;
    if (p.business && !str(a, "businessName")) patch.businessName = p.business;
    if (p.plan && !str(a, "plan")) patch.plan = p.plan;
    if (Object.keys(patch).length) update((s) => ({ answers: { ...s.answers, ...patch } }), true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // "Saved 3 min ago" refreshes itself.
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  const showToast = useCallback((message: string, undo?: () => void) => {
    window.clearTimeout(toastTimer.current);
    setToast({ message, undo, on: true });
    toastTimer.current = window.setTimeout(() => setToast((t) => ({ ...t, on: false })), undo ? 6000 : 2500);
  }, []);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const who = firstName(str(a, "fullName"));
  const business = str(a, "tradingName") || str(a, "businessName");
  const plan = str(a, "plan");

  const summary = useMemo(() => overall(a, steps), [a, steps]);
  const view: "welcome" | "step" | "sent" = state.sent ? "sent" : state.started ? "step" : "welcome";
  const stepN = Math.min(Math.max(state.step, 1), REVIEW);
  const current = steps.find((s) => s.n === stepN);
  const stats = useMemo(() => Object.fromEntries(steps.map((s) => [s.n, stepStats(s, a)])), [a, steps]);

  const stepState = (n: number): Status => {
    if (n === stepN && view === "step") return "current";
    if (n === REVIEW) return "upcoming";
    const missing = stats[n]?.missing.length ?? 0;
    if (state.visited.includes(n) && missing > 0 && n !== stepN) return "attention";
    if (state.done.includes(n)) return "done";
    return "upcoming";
  };
  const doneCount = steps.filter((s) => state.done.includes(s.n) && (stats[s.n]?.missing.length ?? 0) === 0).length;
  const progress = Math.round((doneCount / steps.length) * 100);

  const setError = useCallback((key: string, message: string) => {
    setErrors((e) => {
      if ((e[key] ?? "") === message) return e;
      const next = { ...e };
      if (message) next[key] = message;
      else delete next[key];
      return next;
    });
  }, []);

  const ctx: StepContext = { a, set: setAnswer, toast: showToast };

  /* ---- navigation */
  const go = useCallback(
    (n: number, options: { focusId?: string; markDone?: boolean } = {}) => {
      const target = Math.min(Math.max(n, 1), REVIEW);
      update(
        (s) => ({
          step: target,
          started: true,
          visited: Array.from(new Set([...s.visited, s.step, target])),
          done: options.markDone ? Array.from(new Set([...s.done, s.step])) : s.done,
        }),
        true,
      );
      const name = steps.find((x) => x.n === target)?.name ?? "Review and send";
      setAnnounce(`Step ${target} of ${REVIEW}: ${name}`);
      window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (options.focusId) {
            const box = document.querySelector<HTMLElement>(`[data-field="ob-${options.focusId}"]`);
            const el = box?.querySelector<HTMLElement>("input, textarea, select, button") ?? document.getElementById(`ob-${options.focusId}`);
            if (el) {
              el.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" });
              el.focus({ preventScroll: true });
              return;
            }
          }
          title.current?.focus({ preventScroll: true });
        }),
      );
    },
    [update, steps, REVIEW],
  );

  const next = () => {
    const missing = stats[stepN]?.missing.length ?? 0;
    update((s) => ({ done: missing === 0 ? Array.from(new Set([...s.done, stepN])) : s.done.filter((n) => n !== stepN) }), true);
    go(stepN + 1);
  };

  const start = () => {
    const target = state.visited.length ? stepN : 1;
    setAnnounce(`Step ${target} of ${REVIEW}: ${steps.find((s) => s.n === target)?.name ?? "Review and send"}`);
    update((s) => ({ started: true, step: target, visited: Array.from(new Set([...s.visited, target])) }), true);
    window.scrollTo({ top: 0, behavior: "auto" });
    requestAnimationFrame(() => requestAnimationFrame(() => title.current?.focus({ preventScroll: true })));
  };

  /* ---- send */
  const ticked = consents.accuracy && consents.rights && consents.use;
  const named = confirmName.trim().length >= 2;

  const send = async () => {
    setTried(true);
    if (!ticked || !named) {
      document.getElementById(!ticked ? "ob-confirm" : "ob-confirmName")?.focus();
      return;
    }
    setSending(true);
    setSendError("");
    flush();
    try {
      const prefillPlan = new URLSearchParams(window.location.search).get("plan") ?? "";
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ track, plan: prefillPlan, answers: a, confirmName: confirmName.trim(), consents, token, website: "", loadedAt: loadedAt.current }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (!response.ok || !data.ok) {
        setSendError(data.message ?? "We couldn’t send that just now. Your answers are saved on this device, so you can try again.");
        setSending(false);
        return;
      }
      update({ sent: true }, true);
      window.scrollTo({ top: 0, behavior: "auto" });
      requestAnimationFrame(() => requestAnimationFrame(() => title.current?.focus({ preventScroll: true })));
    } catch {
      setSendError("We couldn’t send that just now. Check your connection and try again. Your answers are saved on this device.");
    }
    setSending(false);
  };

  const printBrief = () => window.print();
  const saveLabel = savedLabel(status, state.savedAt, now || state.savedAt);
  const allSteps = [...steps, { n: REVIEW, name: "Review & send" } as Step];

  /* ================================================================ chrome */
  const topbar = (
    <header className="ob-top">
      <Link href="/" className="ob-top__logo" aria-label="GoodGround home">
        <Logo />
      </Link>
      <p className="ob-top__title">
        <strong>Client onboarding</strong>
        {business ? <span>{business}</span> : null}
      </p>
      <p className="ob-top__save" role="status">
        <span className="ob-top__tick" aria-hidden="true">
          <Icon name="check" size={11} stroke={3.2} />
        </span>
        <span>{saveLabel}</span>
      </p>
      {view === "step" ? (
        <button
          type="button"
          className="ob-btn ob-btn--line ob-top__later"
          onClick={() => {
            flush();
            laterSheet.current?.open();
          }}
        >
          Finish later
        </button>
      ) : null}
    </header>
  );

  const stepList = (inSheet = false) => (
    <ol className="ob-list">
      {allSteps.map((s) => {
        const st = stepState(s.n);
        return (
          <li key={s.n}>
            <button
              type="button"
              className={`ob-item is-${st}`}
              aria-current={st === "current" ? "step" : undefined}
              onClick={() => {
                if (inSheet) stepsSheet.current?.close();
                go(s.n);
              }}
            >
              <Mark n={s.n} state={st} />
              <span>{s.name}</span>
              {st === "attention" ? <span className="sr"> (required answers missing)</span> : null}
            </button>
          </li>
        );
      })}
    </ol>
  );

  const rail = (
    <nav className="ob-rail" aria-label="Brief sections">
      <p className="ob-rail__count">
        <strong>{doneCount}</strong> of {steps.length} sections done
      </p>
      <span className="ob-track" aria-hidden="true">
        <i style={{ width: `${Math.max(progress, 3)}%` }} />
      </span>
      {stepList()}
    </nav>
  );

  const phoneHead = (
    <div className="ob-phonehead">
      <button type="button" className="ob-pill" onClick={() => stepsSheet.current?.open()} aria-haspopup="dialog">
        <span>
          <small>
            Step {stepN} of {REVIEW}
          </small>
          <strong>{stepN === REVIEW ? "Review & send" : current?.name}</strong>
        </span>
        <span className="ob-pill__all">
          All steps
          <Icon name="down" size={16} stroke={2.4} />
        </span>
      </button>
      <span className="ob-track" aria-hidden="true">
        <i style={{ width: `${Math.max((stepN / REVIEW) * 100, 3)}%` }} />
      </span>
    </div>
  );

  const sheets = (
    <>
      <BottomSheet ref={stepsSheet} title={`${doneCount} of ${steps.length} sections done`}>
        <div className="ob-sheet">{stepList(true)}</div>
      </BottomSheet>
      <BottomSheet ref={laterSheet} title="Saved. Come back any time.">
        <div className="ob-sheet ob-later">
          <p>Your answers are saved in this browser on this device. Open the same link again here to carry on where you left off.</p>
          <p>Need to switch to another device? Email us and we’ll help.</p>
          <div className="ob-later__actions">
            <a className="ob-btn ob-btn--line" href={`mailto:${site.email}?subject=${encodeURIComponent("My onboarding brief")}`}>
              Email us
            </a>
            <button type="button" className="ob-btn" onClick={() => laterSheet.current?.close()}>
              Got it
            </button>
          </div>
        </div>
      </BottomSheet>
    </>
  );

  /* ================================================================ WELCOME */
  const minutes = estimateMinutes(cfg);
  const welcome = (
    <div className="ob-welcome">
      <section className="ob-hero" aria-labelledby="ob-welcome-title">
        <div className="ob-hero__copy">
          <p className="ob-kick">{who ? `Welcome, ${who}` : "Welcome"}</p>
          <h1 id="ob-welcome-title" ref={view === "welcome" ? title : undefined} tabIndex={-1}>
            Let’s build your website brief.
          </h1>
          <p className="ob-lead">
            {short
              ? "A few details so we can build your website and take it live. Answer in your own words; rough notes are fine."
              : "Everything we need to design, write and build your website, in one place. Answer in your own words; rough notes are fine, and you can skip anything and come back to it."}
          </p>
          <ul className="ob-facts">
            <li>
              <Icon name="list" size={18} stroke={2} />
              {steps.length} short sections
            </li>
            <li>
              <Icon name="clock" size={18} stroke={2} />
              About {minutes} minutes in total
            </li>
            <li>
              <Icon name="check" size={18} stroke={2.4} />
              Saves as you type
            </li>
          </ul>
          <div className="ob-hero__go">
            <button type="button" className="ob-btn ob-btn--big" onClick={start}>
              {state.visited.length ? "Carry on where I left off" : "Start my brief"}
              <Icon name="arrow" size={20} stroke={2.4} />
            </button>
            {plan ? <p className="ob-hero__plan">Your plan: {plan}</p> : null}
          </div>
        </div>
        <div className="ob-hero__side">
          <section className="ob-panel" aria-labelledby="ob-ready">
            <h2 id="ob-ready">Handy to have nearby</h2>
            <p>Not essential, but it makes it quicker.</p>
            <ul className="ob-ready">
              {(short ? READY_SHORT : READY).map(([icon, text]) => (
                <li key={text}>
                  <span aria-hidden="true">
                    <Icon name={icon} size={18} stroke={2} />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>
      <section className="ob-how" aria-labelledby="ob-how">
        <h2 id="ob-how">How it works</h2>
        <ol>
          {HOW.map(([t, d], i) => (
            <li key={t}>
              <span className="ob-how__n" aria-hidden="true">
                {i + 1}
              </span>
              <p>
                <strong>{t}</strong>
                <span>{d}</span>
              </p>
            </li>
          ))}
        </ol>
        <p className="ob-nopass">
          <Icon name="lock" size={18} stroke={2} />
          Never type passwords in this form. We’ll email simple steps to add us as a user instead.
        </p>
      </section>
    </div>
  );

  /* ================================================================== STEP */
  const stepView = current ? (
    <div className="ob-main">
      <section key={current.n} className="ob-box ob-step" aria-labelledby="ob-step-title">
        <header className="ob-stephead">
          <p className="ob-meta">
            Step {current.n} of {REVIEW} · about {current.minutes} min
          </p>
          <h1 id="ob-step-title" ref={title} tabIndex={-1}>
            {current.title}
          </h1>
          <p className="ob-intro">{current.intro}</p>
          <details className="ob-why">
            <summary>
              <Icon name="bulb" size={18} stroke={2} />
              Why we ask
            </summary>
            <p>{current.why}</p>
          </details>
        </header>
        <StepFields step={current} ctx={ctx} errors={errors} setError={setError} />
        <div className="ob-foot">
          <button type="button" className="ob-btn ob-btn--line ob-back" onClick={() => go(stepN - 1)} disabled={stepN === 1}>
            <Icon name="back" size={18} stroke={2.4} />
            <span>Back</span>
          </button>
          <button type="button" className="ob-skip" onClick={() => go(stepN + 1)}>
            Skip for now
          </button>
          <button type="button" className="ob-btn" onClick={next}>
            {current.primary ?? "Save and continue"}
            <Icon name="arrow" size={18} stroke={2.4} />
          </button>
        </div>
      </section>
    </div>
  ) : null;

  /* ================================================================ REVIEW */
  const rows = steps.map((s) => ({ s, st: stats[s.n] }));
  const complete = rows.filter((r) => r.st.missing.length === 0).length;
  const review = (
    <div className="ob-main">
      <section key="review" className="ob-box ob-review" aria-labelledby="ob-step-title">
        <header className="ob-stephead">
          <p className="ob-meta">
            Step {REVIEW} of {REVIEW}
          </p>
          <h1 id="ob-step-title" ref={title} tabIndex={-1}>
            Review and send
          </h1>
          <p className="ob-intro">Check what’s missing, confirm the details below, then send. You can send with gaps; we’ll follow up on anything we need.</p>
        </header>

        <div className="ob-score">
          <Ring percent={summary.percent} />
          <p>
            <strong>{summary.missing.length === 0 ? (who ? `All set, ${who}.` : "All set.") : who ? `Nearly there, ${who}.` : "Nearly there."}</strong>
            <span>
              {complete} of {steps.length} sections complete · {summary.missing.length} required answer{summary.missing.length === 1 ? "" : "s"} missing
            </span>
          </p>
        </div>

        {summary.missing.length ? (
          <section className="ob-missing" aria-labelledby="ob-missing-title">
            <h2 id="ob-missing-title">Still needed</h2>
            <ul>
              {(allMissing ? summary.missing : summary.missing.slice(0, 6)).map((m) => (
                <li key={`${m.step}-${m.id}`}>
                  <span>
                    <small>{m.section}</small>
                    {m.label}
                  </span>
                  <button type="button" onClick={() => go(m.step, { focusId: m.id })}>
                    Answer<span className="sr"> {m.label}</span>
                    <Icon name="arrow" size={16} stroke={2.4} />
                  </button>
                </li>
              ))}
            </ul>
            {summary.missing.length > 6 && !allMissing ? (
              <button type="button" className="ob-missing__more" onClick={() => setAllMissing(true)}>
                Show all {summary.missing.length}
              </button>
            ) : null}
          </section>
        ) : null}

        <ul className="ob-sections">
          {rows.map(({ s, st }) => (
            <li key={s.n}>
              <Mark n={s.n} state={st.missing.length ? "attention" : state.visited.includes(s.n) ? "done" : "upcoming"} />
              <span className="ob-sections__name">{s.name}</span>
              <span className={st.missing.length ? "ob-sections__state is-missing" : "ob-sections__state"}>
                {st.missing.length ? `${st.missing.length} required missing` : st.optionalSkipped ? `${st.optionalSkipped} optional skipped` : "Complete"}
              </span>
              <button type="button" className="ob-sections__edit" onClick={() => go(s.n)}>
                Edit<span className="sr"> {s.name}</span>
              </button>
            </li>
          ))}
        </ul>

        {str(a, "filesMethod") === FILES_SEND ? (
          <p className="ob-note ob-note--mint">
            <Icon name="mail" size={18} stroke={2} />
            <span>
              You asked for a Google Drive folder. We’ll share it with {str(a, "driveEmail") || "you"} within one working day of getting this brief.
            </span>
          </p>
        ) : null}

        <fieldset className="ob-confirm" id="ob-confirm" tabIndex={-1} aria-describedby={tried && !ticked ? "ob-confirm-err" : undefined}>
          <legend className="ob-legend">
            <span>Please confirm</span>
          </legend>
          {(
            [
              ["accuracy", "The information in this brief is accurate to the best of my knowledge."],
              ["rights", "I have the right to use the logos, photos and text I send, or I’ve noted where I’m unsure."],
              ["use", "GoodGround may use this information to build and look after my website."],
            ] as const
          ).map(([key, text]) => (
            <label key={key} className={consents[key] ? "ob-tick is-on" : "ob-tick"}>
              <input type="checkbox" checked={consents[key]} onChange={(e) => setConsents((c) => ({ ...c, [key]: e.target.checked }))} />
              <span className="ob-tick__box" aria-hidden="true">
                <Icon name="check" size={14} stroke={3} />
              </span>
              <span>{text}</span>
            </label>
          ))}
          <Link href="/legal#privacy" target="_blank" className="ob-confirm__note">
            Read how we handle your information
            <Icon name="arrow-up-right" size={14} stroke={2.2} />
          </Link>
          {tried && !ticked ? (
            <p className="ob-err" id="ob-confirm-err">
              <Icon name="alert" size={15} stroke={2.2} />
              Please tick all three to send.
            </p>
          ) : null}
        </fieldset>

        <div className="ob-f ob-signoff">
          <label htmlFor="ob-confirmName" className="ob-label">
            <span>Your full name, to confirm</span>
          </label>
          <input
            id="ob-confirmName"
            type="text"
            autoComplete="name"
            value={confirmName}
            aria-invalid={tried && !named ? true : undefined}
            aria-describedby={tried && !named ? "ob-confirmName-err" : undefined}
            onChange={(e) => setConfirmName(e.target.value)}
            placeholder="Type your full name"
          />
          {tried && !named ? (
            <p className="ob-err" id="ob-confirmName-err">
              <Icon name="alert" size={15} stroke={2.2} />
              Please type your name.
            </p>
          ) : null}
        </div>

        {sendError ? (
          <p className="ob-senderror" role="alert">
            <Icon name="alert" size={18} stroke={2} />
            {sendError}
          </p>
        ) : null}

        <div className="ob-foot">
          <button type="button" className="ob-btn ob-btn--line ob-back" onClick={() => go(REVIEW - 1)}>
            <Icon name="back" size={18} stroke={2.4} />
            <span>Back</span>
          </button>
          <button type="button" className="ob-skip" onClick={printBrief}>
            <Icon name="download" size={16} stroke={2} />
            Save a PDF copy
          </button>
          <button type="button" className="ob-btn ob-btn--send" onClick={() => void send()} aria-disabled={sending || undefined}>
            {sending ? "Sending…" : "Send my brief"}
            {sending ? null : <Icon name="arrow" size={18} stroke={2.4} />}
          </button>
        </div>
      </section>
    </div>
  );

  /* ================================================================== SENT */
  const missingCount = summary.missing.length;
  const driveRequested = str(a, "filesMethod") === FILES_SEND;
  const onPlan = /^Local /.test(plan);
  const nextSteps: [IconName, string, string][] = [
    ["cal", "We read your brief", missingCount ? `Within one working day, and we’ll follow up on the ${missingCount} missing answer${missingCount === 1 ? "" : "s"}.` : "And confirm within one working day."],
    ...(driveRequested ? ([["upload", "We share your Drive folder", `With ${str(a, "driveEmail") || "you"}, within one working day. Drop your files in when it arrives.`]] as [IconName, string, string][]) : []),
    ["lock", "We help you give us access", "Simple steps to add us as a user on your accounts. You keep your passwords to yourself."],
    onPlan ? ["bolt", "We build your site", `In ${buildTime}, counted from when your deposit is paid and your brief is in.`] : ["users", "We book a kick-off call", "A short call to agree the plan and the timeline."],
  ];
  const sent = (
    <div className="ob-done">
      <section className="ob-done__card" aria-labelledby="ob-sent-title">
        <span className="ob-done__tick" aria-hidden="true">
          <Icon name="check" size={34} stroke={2.6} />
        </span>
        <h1 id="ob-sent-title" ref={title} tabIndex={-1}>
          {who ? `Got it. Thank you, ${who}.` : "Got it. Thank you."}
        </h1>
        <p>Your brief is with us, and we’ve emailed you a copy of your answers.</p>
      </section>
      <section className="ob-box ob-next" aria-labelledby="ob-next-title">
        <h2 id="ob-next-title">What happens next</h2>
        <ol>
          {nextSteps.map(([icon, t, d]) => (
            <li key={t}>
              <span className="ob-next__icon" aria-hidden="true">
                <Icon name={icon} size={20} stroke={2} />
              </span>
              <p>
                <strong>{t}</strong>
                <span>{d}</span>
              </p>
            </li>
          ))}
        </ol>
        <div className="ob-done__actions">
          <button type="button" className="ob-btn ob-btn--line" onClick={printBrief}>
            <Icon name="download" size={18} stroke={2} />
            Save a PDF copy
          </button>
          <button type="button" className="ob-btn ob-btn--line" onClick={() => update({ sent: false, step: 1, started: true }, true)}>
            <Icon name="pen" size={18} stroke={2} />
            Edit my answers
          </button>
        </div>
        <p className="ob-done__note">Changed something? Edit and send it again, as often as you like, until your site goes live.</p>
      </section>
    </div>
  );

  /* ============================================================ the print copy */
  const printView = (
    <div className="ob-print" aria-hidden="true">
      <p className="ob-print__title">Website brief{business ? ` · ${business}` : ""}</p>
      {plan ? <p>Plan: {plan}</p> : null}
      {briefSections(a, steps).map((section) => (
        <section key={section.n}>
          <h2>
            {String(section.n).padStart(2, "0")} {section.name}
          </h2>
          {section.items.map((item) => (
            <div key={item.label}>
              <h3>{item.label}</h3>
              {item.blank ? (
                <p>
                  <em>Not answered.</em>
                </p>
              ) : (
                item.lines.map((line, i) => <p key={i}>{line}</p>)
              )}
            </div>
          ))}
        </section>
      ))}
    </div>
  );

  if (!ready) {
    return (
      <div className="ob" data-ready="false">
        {topbar}
        <p className="ob-loading">Loading your brief…</p>
      </div>
    );
  }

  return (
    <div className="ob" data-ready="true" data-view={view}>
      <a className="v3-skip" href="#ob-content">
        Skip to the form
      </a>
      {topbar}
      {view === "step" ? phoneHead : null}
      <p className="sr" role="status" aria-live="polite">
        {announce}
      </p>
      <div className={view === "step" ? "ob-body ob-body--steps" : "ob-body"}>
        {view === "step" ? rail : null}
        <main id="ob-content" className="ob-content">
          {view === "welcome" ? welcome : view === "sent" ? sent : stepN === REVIEW ? review : stepView}
        </main>
      </div>
      {sheets}
      <div className={toast.on ? "ob-toast is-on" : "ob-toast"} role="status">
        {toast.on ? (
          <>
            <Icon name="check" size={16} stroke={2.6} />
            {toast.message}
            {toast.undo ? (
              <button
                type="button"
                onClick={() => {
                  toast.undo?.();
                  setToast((t) => ({ ...t, on: false }));
                }}
              >
                Undo
              </button>
            ) : null}
          </>
        ) : null}
      </div>
      {printView}
    </div>
  );
}
