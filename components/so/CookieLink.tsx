"use client";

import { reopenCookieBanner } from "@/lib/consent";

export function CookieLink() {
  return (
    <button type="button" onClick={reopenCookieBanner}>
      Cookie settings
    </button>
  );
}
