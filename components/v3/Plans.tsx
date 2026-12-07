"use client";

import Link from "next/link";
import { useState } from "react";

import { formatRand } from "@/components/gg/format";
import { localPlans, packages } from "@/content/pricing";

/** The card lines, shortened from `localPlans[].inclusions` (Figma 61:1141). */
const MONTHLY = [
  { tone: "start", kick: "Start", title: "Get online./Get found.", rows: ["Up to 5 pages", "Domain and hosting set up in your name", "Google profile set up", "1 change a month"] },
  { tone: "plus", kick: "Plus", badge: "Most popular", title: "Show up in/your town.", rows: ["Up to 10 pages, one per service", "Google profile updated monthly", "Monthly AI visibility report", "3 changes a month"] },
  { tone: "pro", kick: "Pro", title: "Everything/handled.", rows: ["Up to 15 pages, a new one each quarter", "Weekly Google posts", "AI Visibility Fix Pack included", "6 changes a month"] },
] as const;

const TONES = ["start", "plus", "pro", "scale"] as const;

export function Plans() {
  const [mode, setMode] = useState<"monthly" | "custom">("monthly");

  return (
    <>
      <div className="v3-toggle" role="group" aria-label="Kind of plan">
        <button type="button" aria-pressed={mode === "monthly"} onClick={() => setMode("monthly")}>
          Monthly plans
        </button>
        <button type="button" aria-pressed={mode === "custom"} onClick={() => setMode("custom")}>
          Custom builds
        </button>
        <span className={`knob ${mode}`} aria-hidden="true" />
      </div>

      {mode === "monthly" ? (
        <>
          <ul className="v3-cards" key="m">
            {MONTHLY.map((c, n) => {
              const plan = localPlans[n];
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
                    <strong>{formatRand(plan.monthly)}</strong> a month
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
          <p className="v3-note">12-month plans. One month’s fee starts your build. No VAT added.</p>
        </>
      ) : (
        <>
          <ul className="v3-cards four" key="c">
            {packages.map((p, n) => (
              <li key={p.slug} className={`v3-card ${TONES[n]}`} style={{ "--i": n } as React.CSSProperties}>
                <p className="kick">{p.name}</p>
                <p className="pitch">{p.pitch}</p>
                <p className="price">
                  <span>From</span> <strong>{formatRand(p.total)}</strong>
                </p>
                <ul>
                  <li>{p.features[0]}</li>
                  <li>{p.timeline.replace("~", "About ")}</li>
                </ul>
                <Link className="v3-btn" href="/pricing#custom">
                  See {p.name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="v3-note">One fixed price, from your quote. Pay half to start and half when it’s done, or spread it over 12 months.</p>
        </>
      )}
    </>
  );
}
