import { Special_Gothic, Special_Gothic_Expanded_One } from "next/font/google";

/** Self-hosted at build time, so nothing is requested from Google in the browser. */
const display = Special_Gothic_Expanded_One({ weight: "400", subsets: ["latin"], variable: "--so-display", display: "swap" });
const body = Special_Gothic({ subsets: ["latin"], variable: "--so-body", display: "swap" });

export const soFonts = `${display.variable} ${body.variable}`;
