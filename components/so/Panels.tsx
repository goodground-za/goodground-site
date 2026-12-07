import Link from "next/link";

import type { Tone } from "./ui";

const PANELS: { n: string; name: string; line: string; text: string; href: string; tone: Tone }[] = [
  { n: "01", name: "SEO", line: "Be the one they find.", text: "SEO for small businesses in South Africa.", href: "/services/seo", tone: "crop" },
  { n: "02", name: "AI visibility", line: "Does AI recommend you?", text: "People now ask ChatGPT and Google’s AI who to call.", href: "/services/ai-visibility", tone: "canola" },
  { n: "03", name: "Google Ads", line: "They’re searching right now.", text: "Google Ads, run by the team that builds websites.", href: "/services/google-ads", tone: "blue" },
  { n: "04", name: "Meta Ads", line: "Boosting posts isn’t a plan.", text: "Facebook and Instagram ads that lead somewhere.", href: "/services/meta-ads", tone: "soil" },
  { n: "05", name: "Redesigns", line: "You’ve outgrown your website.", text: "We keep what works and rebuild the rest.", href: "/services/website-redesign", tone: "white" },
];

/**
 * The other services, as panels. On desktop one is open and the rest are
 * narrow strips; pointing at or tabbing to a strip opens it. CSS only (:has),
 * so nothing ships to the browser for it. On phones they simply stack.
 */
export function Panels() {
  return (
    <ul className="so-panels">
      {PANELS.map((p) => (
        <li key={p.n} className={`p-${p.tone}`}>
          <Link href={p.href}>
            <span className="n">{p.n}</span>
            <span className="side" aria-hidden="true">
              {p.name}
            </span>
            <span className="body">
              <span className="name">{p.name}</span>
              <strong>{p.line}</strong>
              <span className="text">{p.text}</span>
              <span className="go">See {p.name}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
