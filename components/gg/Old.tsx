import localFont from "next/font/local";
import type { CSSProperties, ReactNode } from "react";

import "./gg.css";

/**
 * The brand before December 2026: Oswald and IBM Plex Sans. Only the internal
 * brand guide and style guide still show it, so only they load these fonts.
 */
const oswald = localFont({
  variable: "--font-oswald",
  display: "swap",
  preload: false,
  src: [
    { path: "../../public/fonts/oswald-500.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/oswald-600.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/oswald-700.woff2", weight: "700", style: "normal" },
  ],
});
const plex = localFont({
  variable: "--font-ibm-plex-sans",
  display: "swap",
  preload: false,
  src: [{ path: "../../public/fonts/ibm-plex-sans-400.woff2", weight: "400 600", style: "normal" }],
});

const tokens = {
  "--gg-font-display": 'var(--font-oswald), "Arial Narrow", sans-serif',
  "--gg-font-body": "var(--font-ibm-plex-sans), sans-serif",
  "--font-heading": "var(--gg-font-display)",
  "--font-body": "var(--gg-font-body)",
} as CSSProperties;

export function Old({ children }: { children: ReactNode }) {
  return (
    <div className={`${oswald.variable} ${plex.variable}`} style={tokens}>
      {children}
    </div>
  );
}
