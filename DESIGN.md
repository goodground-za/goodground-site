---
name: GoodGround
description: Website studio in George, South Africa. Plain, grounded, quietly confident. White page, deep forest ink, colour-blocked sections in a dozen tones, lime for focus and highlight.
colors:
  white: "#FFFFFF"
  ink: "#0C1E18"
  forest: "#005236"
  forest-2: "#0B6B47"
  lime: "#E6FF55"
  mint: "#D4F5E0"
  purple: "#4B1A9A"
  lav: "#F1ECFB"
  lav-2: "#DDD0F4"
  navy: "#12397A"
  sky: "#CFE6FA"
  peach: "#F7C9BA"
  orange: "#C23C0E"
  brown: "#372411"
  butter: "#FCEE98"
  cream: "#F4EFE4"
  muted: "#5D6B65"
  grey: "#8B9590"
typography:
  display:
    fontFamily: "Parkinsans, system-ui, sans-serif"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  hero:
    fontFamily: "Parkinsans, system-ui, sans-serif"
    fontSize: "clamp(56px, 8.6vw, 136px)"
    fontWeight: 700
  page-title:
    fontFamily: "Parkinsans, system-ui, sans-serif"
    fontSize: "clamp(52px, 7.4vw, 112px)"
    fontWeight: 700
  body:
    fontFamily: "Instrument Sans, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.55
  button:
    fontFamily: "Parkinsans, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
rounded:
  button: "12px"
  card: "28px"
  pill: "999px"
spacing:
  gutter: "clamp(20px, 4vw, 64px)"
  max: "1312px"
components:
  button:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
  focus-ring:
    outline: "3px solid {colors.lime}"
    shadow: "0 0 0 6px {colors.ink}"
---

# Design System: GoodGround (V3)

Live sitewide since 8 December 2026. Source of truth for the look: `components/v3/v3.css` (every token is scoped under `.v3`), the fonts in `components/v3/fonts.ts`, and the shared building blocks in `components/v3/ui.tsx`. Designed in Figma (homepage 60:1106 desktop, 66:1128 mobile; motion notes 72:1150).

This replaces the October 2026 "setting out" system (warm canvas, plum and coral, Oswald and IBM Plex Sans, `components/gg/gg.css`). That system is retired as a look. `gg.css` still ships only for a few internal or shared pieces (`/brand-guide`, `/_styleguide`, article body blocks, the cookie settings link and the bottom sheet). Do not design anything new in it.

## Overview

A white page and near-black forest ink, broken into full-width colour-blocked sections. Each section picks one tone, and the tone sets its background, text, heading and muted colours together. Lime is the signature: the focus ring, highlights on dark sections and the one spark of colour. Headlines are big, heavy, rounded Parkinsans with tight tracking. Everything meant to be read is Instrument Sans at 18px. It should feel bright, friendly and confident, made by people who build things by hand. The site is also the portfolio, so it must never look templated.

## Colour

Tones are the system. Use a section tone class rather than picking colours one by one. Each class sets `--bg`, `--fg`, `--hd` (headings) and `--mut` (secondary text):

| Tone | Background | Text | Headings | Contrast (text on bg) |
|---|---|---|---|---|
| `t-white` | white | ink | ink | 17.3:1 |
| `t-cream` | cream | ink | forest | muted on cream 4.9:1 |
| `t-lav` | lav | purple | purple | 9.5:1 |
| `t-mint` | mint | forest | forest | 7.9:1 |
| `t-peach` | peach | brown | forest | 9.9:1 (forest 6.2:1) |
| `t-butter` | butter | brown | brown | 12.5:1 |
| `t-forest` | forest | mint | lime | 7.9:1 (lime 8.3:1) |
| `t-ink` | ink | white | lime | 17.3:1 (lime 15.5:1) |
| `t-navy` | navy | white | white | 11.1:1 (sky 8.6:1) |
| `t-purple` | purple | white | peach | peach 7.3:1 |
| `t-brown` | brown | butter | butter | 12.5:1 |
| `t-orange` | orange | white | white | 5.3:1 |

- `muted` (#5D6B65) is for secondary text on white (5.6:1) and cream (4.9:1). Nowhere else.
- `grey` (#8B9590) is 3.1:1 on white: borders, dividers and decoration only, never text.
- Lime is never text on a light background. It works on ink, forest and as a fill behind ink text.
- Neighbouring sections use different tones, so the page reads as a sequence of blocks without needing borders.

## Typography

Two faces from Google Fonts through `next/font` (`--v3-display`, `--v3-body`).

- **Parkinsans** 500, 600 and 700: every heading (700, line-height 1.02, tracking -0.025em, `text-wrap: balance`), buttons (600), big numbers and prices. Hero H1 `clamp(56px, 8.6vw, 136px)`; inner page H1 `clamp(52px, 7.4vw, 112px)`.
- **Instrument Sans** 400, 500 and 600: body copy at 18px / 1.55, forms, labels, notes.
- Headings often break onto two lines on purpose. Content data writes them as `"Line one./Line two."` and the `Lines` component splits on the slash.

## Layout and spacing

Content width `--max` 1312px, gutter `clamp(20px, 4vw, 64px)`, wrapped in `.in`. Sections are full-bleed (`Sec`, `.v3-sec`), content sits inside. Common layouts: `.v3-split` (pitch left, content right), `.v3-tiles`, `.v3-rows`, `.v3-cards`, `.v3-table`, `.v3-stages`. Every page is checked at 1440, 820 and 390 wide.

## Shape and elevation

Cards and panels use `--r` 28px. Buttons 12px. Chips, toggles and badges are pills. Separation comes from tone changes first. Shadows are rare and only appear on hover (button lift: `0 10px 24px -12px` ink at 55%).

## Components

All in `components/v3/`:

- `ui.tsx`: `Page` (wraps every page with Nav, Footer and Motion), `Hero`, `TopKick`, `Sec`, `Lines`, `Close` (the closing call to action), `Faq`, `Review` (the Roam Local quote), `Kick`.
- `Nav.tsx`, `Footer.tsx`, `Motion.tsx`.
- `Plans.tsx`: the three plan cards with the In full / Monthly price toggle. Prices come from `content/pricing.ts`, never typed.
- `StartJourney.tsx` (`/start-project`) and `ContactJourney.tsx` (`/contact`): multi-step forms with a progress bar, Back, answers kept in sessionStorage, focus moved to each step's heading, and an email fallback when sending fails. They share `.v3-form` (`.step`, `.bar`, `.picks`, `.notice`, `.bad`, `.alt`, `.trap`).
- `Finder.tsx` (plan finder), `Steps.tsx`, `Service.tsx`, `Case.tsx`.
- `onboarding/` (the client brief) and `card/` (the digital business cards at `/<name>-business-card`), each with their own CSS.
- Buttons: `.v3-btn` (ink pill-ish, sizes `sm` and `lg`) and `.v3-link`.

## Motion

One helper, `components/v3/Motion.tsx`. `[data-reveal]`, `[data-stagger]` and `.v3-lines` fade and rise in once. `[data-scrub]` elements get `--p` (0 to 1 progress through the viewport), which CSS turns into the hero parallax, the self-drawing swirl, the tilting price card and the stacked fact cards. Ease `cubic-bezier(0.22, 1, 0.36, 1)`. Nothing is hidden unless `html.js` is set. Reduced motion, or the stored "Pause motion" choice (`html[data-motion="off"]`), shows everything at its end state, and pages work without JavaScript.

## Accessibility

- Focus: 3px lime outline with a 6px ink halo, visible on every tone.
- A skip link (`.v3-skip`) on every page.
- Touch targets at least 44px. Buttons are 52px by default.
- Targets for every page: Lighthouse mobile Accessibility 100, SEO 100, CLS 0.

## Do and don't

- Do give each section one tone class, and change tone between neighbouring sections.
- Do keep prices in `content/pricing.ts` and read them through `formatRand`.
- Do not put text in `grey`, or lime text on a light background.
- Do not add a third typeface or reach back into `gg.css` tokens (plum, coral, Oswald) for new work.
- Do not invent statistics, quotes, clients or case studies.
- Do not write em dashes in user-facing copy.
