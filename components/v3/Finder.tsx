"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { formatRand } from "@/components/gg/format";
import { localPlans } from "@/content/pricing";

/** What each plan allows, from `localPlans[].inclusions`. */
const LIMITS = [
  { pages: 5, changes: 1, report: false, pageLine: "pages for your business" },
  { pages: 10, changes: 3, report: true, pageLine: "pages, one per service in your town" },
  { pages: 15, changes: 6, report: true, pageLine: "pages, with a new one every quarter" },
];

export function Finder() {
  const [pages, setPages] = useState(8);
  const [changes, setChanges] = useState(3);
  const [report, setReport] = useState(true);
  const id = useId();

  const n = LIMITS.findIndex((l) => pages <= l.pages && changes <= l.changes && (!report || l.report));
  const at = n === -1 ? 2 : n;
  const plan = localPlans[at];
  const lim = LIMITS[at];
  const short = plan.name.replace("Local ", "");

  return (
    <div className="v3-finder">
      <div className="inputs">
        <div className="row">
          <label htmlFor={`${id}-p`}>How many pages do you need?</label>
          <input id={`${id}-p`} type="range" min={1} max={15} value={pages} onChange={(e) => setPages(+e.target.value)} style={{ "--v": (pages - 1) / 14 } as React.CSSProperties} />
          <output htmlFor={`${id}-p`}>{pages}</output>
        </div>
        <div className="row">
          <label htmlFor={`${id}-c`}>Changes you want each month</label>
          <input id={`${id}-c`} type="range" min={1} max={6} value={changes} onChange={(e) => setChanges(+e.target.value)} style={{ "--v": (changes - 1) / 5 } as React.CSSProperties} />
          <output htmlFor={`${id}-c`}>{changes}</output>
        </div>
        <div className="row switch">
          <span id={`${id}-r`}>Monthly AI visibility report</span>
          <button type="button" role="switch" aria-checked={report} aria-labelledby={`${id}-r`} onClick={() => setReport((r) => !r)}>
            <i aria-hidden="true" />
          </button>
          <output>{report ? "Yes" : "No"}</output>
        </div>
      </div>

      <div className="result" aria-live="polite">
        <p className="kick">{short}</p>
        <p className="big" key={plan.slug}>
          {formatRand(plan.monthly)}
        </p>
        <p>a month, on a 12-month plan, plus hosting</p>
        <Link className="v3-btn lime" href={`/start-project?plan=${plan.slug}`}>
          Choose {short}
        </Link>
      </div>

      <div className="gets">
        <p className="h">That gets you:</p>
        <ul>
          <li>
            <strong>{lim.pages}</strong>
            <span>{lim.pageLine}</span>
          </li>
          <li>
            <strong>{lim.changes}</strong>
            <span>{lim.changes === 1 ? "change a month" : "changes a month"}</span>
          </li>
          <li>
            <strong>10–15</strong>
            <span>working days to go live</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
