import { Instrument_Sans, Parkinsans } from "next/font/google";

/** Self-hosted at build time, so nothing is requested from Google in the browser. */
const display = Parkinsans({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--v3-display", display: "swap" });
const body = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--v3-body", display: "swap" });

export const v3Fonts = `${display.variable} ${body.variable}`;
