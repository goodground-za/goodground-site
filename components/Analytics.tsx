"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { REOPEN_EVENT, setConsent, useConsent, type Consent } from "@/lib/consent";
import "@/components/so/cookie.css";

/**
 * Note on pageviews: <GoogleAnalytics> only injects the gtag snippet — it does
 * not subscribe to the router. Client-side navigations are counted by GA4's
 * Enhanced Measurement ("page changes based on browser history events"), which
 * is on by default. If that setting is ever disabled, pageviews after the first
 * hard load stop silently and this component needs an explicit page_view event.
 *
 * POPIA-shaped consent: GA4 sets cookies, so nothing loads until the visitor
 * says yes. We gate the <GoogleAnalytics> render rather than using Google's
 * Consent Mode — with the script never mounting, no cookie is written and no
 * request leaves the browser, which is a much easier promise to defend than
 * "we sent a request but flagged it as unconsented".
 *
 * The choice lives in localStorage, so the server can't know it. The server
 * snapshot is "unread" rather than "undecided" so the banner isn't baked into
 * the HTML and flashed at visitors who already answered.
 */
export function Analytics({ gaId }: { gaId?: string }) {
  const consent = useConsent();
  // Team business cards are a contact card, not a visit to the site: no banner, no measurement.
  const onCard = /-business-card(\/|$)|^\/card\//.test(usePathname() ?? "");
  // The footer's "Cookie settings" link reopens the banner even after a choice was made.
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(REOPEN_EVENT, open);
    return () => window.removeEventListener(REOPEN_EVENT, open);
  }, []);

  // A script that is already on the page cannot be unloaded; GA's own switch stops it sending.
  useEffect(() => {
    if (!gaId) return;
    (window as unknown as Record<string, boolean>)[`ga-disable-${gaId}`] = consent === "denied";
  }, [gaId, consent]);

  function choose(value: Consent) {
    setConsent(value);
    setReopened(false);
  }

  // No measurement ID means nothing can set a cookie, so asking for consent
  // would be theatre — and it would train visitors to dismiss a banner that
  // does nothing. Keeps dev and preview builds clean too.
  const showBanner = !onCard && (consent === "undecided" || (reopened && consent !== "unread")) && Boolean(gaId);

  return (
    <>
      {gaId && consent === "granted" && !onCard ? <GoogleAnalytics gaId={gaId} /> : null}

      {showBanner ? (
        // CSS-only entrance: this sits in the root layout, so a library here would ship to every page.
        <div role="region" aria-label="Cookie consent" className="so-cookie">
          <p>
            May we count visits? Nothing loads until you say yes. <Link href="/legal#sec-cookies">Cookie policy</Link>
          </p>
          {/* Equal weight, so neither choice is pushed. */}
          <div>
            <button type="button" onClick={() => choose("denied")}>
              No
            </button>
            <button type="button" onClick={() => choose("granted")}>
              Yes
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
