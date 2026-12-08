"use client";

import Link from "next/link";
import { useState } from "react";

import { formatRand } from "@/components/gg/format";
import { localPlans, planTotal } from "@/content/pricing";

/** The card lines, shortened from `localPlans[].inclusions` (Figma 61:1141). */
const PLANS = [
  { tone: "start", kick: "Start", title: "Get online./Get found.", rows: ["Up to 5 pages", "Domain and hosting set up in your name", "Google profile set up", "1 change a month"] },
  { tone: "plus", kick: "Plus", badge: "Most popular", title: "Show up in/your town.", rows: ["Up to 10 pages, one per service", "Google profile updated monthly", "Monthly AI visibility report", "3 changes a month"] },
  { tone: "pro", kick: "Pro", title: "Everything/handled.", rows: ["Up to 15 pages, a new one each quarter", "Weekly Google posts", "AI Visibility Fix Pack included", "6 changes a month"] },
] as const;

/**
 * One set of plans, one price each. The switch only changes how that price is
 * shown: the full 12-month total, or the monthly fee. Every payment goes
 * through PayFast.
 */
export function Plans() {
  const [mode, setMode] = useState<"full" | "monthly">("full");

  return (
    <>
      <div className="v3-toggle" role="group" aria-label="Show prices">
        <button type="button" aria-pressed={mode === "full"} onClick={() => setMode("full")}>
          In full
        </button>
        <button type="button" aria-pressed={mode === "monthly"} onClick={() => setMode("monthly")}>
          Monthly
        </button>
        <span className={`knob ${mode === "monthly" ? "right" : ""}`} aria-hidden="true" />
      </div>

      <ul className="v3-cards">
        {PLANS.map((c, n) => {
          const plan = localPlans[n];
          const total = planTotal(plan.monthly);
          return (
            <li key={c.tone} className={`v3-card ${c.tone}`} style={{ "--i": n } as React.CSSProperties}>
              <p className="kick">
                {c.kick}
                {"badge" in c ? <span className="badge">{c.badge}</span> : null}
              </p>
              <h3>
                {c.title.split("/").map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </h3>
              <p className="price">
                {mode === "full" ? (
                  <>
                    <strong>{formatRand(total)}</strong> <span className="per">once off</span>
                    <span className="then">50% deposit to secure your slot</span>
                    <span className="then">or {formatRand(plan.monthly)} a month for 12 months</span>
                  </>
                ) : (
                  <>
                    <strong>{formatRand(plan.monthly)}</strong> <span className="per">a month</span>
                    <span className="then">for 12 months, or {formatRand(total)} once off</span>
                  </>
                )}
              </p>
              <ul>
                {c.rows.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <Link className="v3-btn" href={`/start-project?plan=${plan.slug}`}>
                Choose {c.kick}
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="v3-note">
        Same total either way. Once off, a 50% deposit secures your slot. Monthly, one month’s fee starts your build. Payments go through PayFast. No VAT added.
      </p>
      <p className="v3-note small">
        Need more than 15 pages or something custom? <Link href="/pricing#custom">Ask for a quote</Link>.
      </p>
    </>
  );
}
