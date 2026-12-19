# PRODUCT.md — GoodGround

register: brand

> Last verified against the live site 2026-12-09 (V3, live since 2026-12-08). The look is
> documented in `DESIGN.md`. The site sells one ladder of three website plans (one price each,
> paid once off or monthly over 12 months), custom websites by quote, a few add-ons, and a free
> AI visibility check. Full Service is retired. Care Plans exist only as the option offered when
> a plan's 12 months end. Keep this file in step with the code.

## What this is

GoodGround is a website studio in George, on the Garden Route (Western Cape), founded in 2026. This is its own marketing site, and it is also the portfolio: a studio selling hand-built websites cannot have a site that looks templated.

**Proof is real and still small.** `/work` shows actual client projects (`content/caseStudies.ts`) and there is one real client review (Roam Local, shown by the `Review` component). Everything else that agency sites lean on (client counts, logos, ratings) does not exist yet and must not be invented.

**Pricing is public.** Every plan shows its full price and its monthly price on the page. Most competitors hide their prices, so this is a genuine wedge.

## Who sees it, and where

**Lead with renovators and trades** (decided 19 December 2026); the site still serves every small business.

**The buyer.** An owner of a small South African business: a trade, a practice, a shop, a services firm. They have no site, or one that looked fine and did nothing. They have been quoted R40 to R80k upfront by an agency and flinched. They are asking two questions:

1. Can these people actually build the thing?
2. Can I afford to start this month?

Most arrive on a phone.

## What is sold

One pricing file, `content/pricing.ts` (with the offer in `content/newBusinessOffer.ts`), feeds every page, form and email. No page types a price.

- **Website plans:** Local Start, Local Plus and Local Pro (`localPlans`). Each has one price: its full 12-month price (`planTotal`), shown either "in full" or as the monthly fee. No VAT is added (not VAT registered).
  - **Paying once off:** a 50% deposit secures the slot, and the balance is due before the site goes live.
  - **Paying monthly:** a deposit of one month's fee starts the build and counts as the first of 12 payments.
  - All payments go through PayFast. The site is built in 10 to 15 working days (`buildTime`) once the deposit is paid and the onboarding brief is in.
  - Every plan runs for 12 months. Cancelling during them makes the outstanding amount of the website's full price payable, and the client takes over their hosting and domain (the "12-month plan" dialog, `components/gg/shared/PlanTermModal.tsx`, and the Terms).
  - Hosting and a .co.za domain are set up in the client's own name from the start, and they pay the hosting company directly.
- **When a plan's 12 months end:** the plan simply ends and the site is the client's. They are offered a monthly Care Plan (retainer, month to month, 30 days' notice) if they want GoodGround to keep looking after it. It is not sold or priced on the public site.
- **Custom websites:** for anything the plans don't cover (more than 15 pages, bookings, calculators). Quoted per project, and the price is fixed once accepted. Paid 50/50 (deposit, then the balance on completion before handover) or in 12 monthly instalments (first secures the booking, the other 11 start once the project is complete). The old Micro, Launch, Grow and Scale package cards are no longer shown.
- **Add-ons:** AI Visibility Fix Pack (once off), Visibility Watch (monthly) and business email (per mailbox, monthly).
- **Free:** the AI visibility check (one per business per 30 days, run by the team, never automatically).
- **New Business Offer** (`/website-launch`): Local Start with the first month free and a business mailbox free for 12 months, for businesses going online for the first time, two a month. The one-month deposit is still paid and is credited against month 2. The month and spaces taken live in `content/newBusinessOffer.ts`, overridden by the live Upstash count when it is connected.

The Terms on `/legal#terms` (`components/gg/legal/data.ts`) were rewritten for this offering on 2026-12-09.

## Forms and mail

Every public form posts to `/api/enquiry` with a formType: `start-project` (the multi-step "Start my website" journey), `local-preview` (a plan chosen), `contact` (the three-step contact form; topics are whitelisted in `lib/enquiryShared.ts`, and the free check is never accepted as a contact topic) and `ai-check`. The client onboarding brief posts to `/api/onboarding`. Mail goes out through the studio SMTP server (`lib/mailer.ts`); live delivery of both the studio email and the auto-reply was confirmed for the contact form on 2026-12-09. Spam guards: honeypot, the 3-second rule, and Turnstile on the free check once its keys are set. Clients give access to their domain, hosting, email and Google profile by adding hello@ as a user, never by sharing passwords.

## What the design must do

- **Make the price and how to pay it unmistakable.** One price per plan, shown in full or monthly, with the deposit rule right next to it. A monthly plan must never read as an open-ended subscription: it is a 12-month plan.
- **Prove craft through the build itself.** Motion, speed and detail are the case study. Targets: LCP under 2.5s, CLS 0, Lighthouse Accessibility, Best Practices and SEO 100.
- **Stay honest.** Real projects and the one real review only. Where proof doesn't exist, show nothing.
- **Work on a phone first.**

## Tone of voice

Plain, grounded, quietly confident, and a little playful in the headlines. South African English and rand. Never "solutions", "leverage", "showcase", "elevate" or "seamless". **No em dashes in user-facing copy.** No shouty caps or exclamation marks in headings.

## Anti-references

- The generic AI landing page: centred purple gradient, emoji headers, three identical feature cards, abstract blobs.
- Fabricated authority: invented review counts, client numbers or logos.
- SaaS subscription framing for what is a fixed 12-month plan.

## Hard constraints

- No CMS or page builder. Typed content files in `/content`.
- No fabricated stats, quotes, logos or case studies, including during development.
- WCAG 2.1 AA. The contrast table in `DESIGN.md` is load-bearing.
- No WhatsApp links on GoodGround's own site.

## Known gaps

- `site.phone` is `null`, so no phone number appears and `telephone` is missing from the `LocalBusiness` schema.
- Onboarding briefs are saved in the visitor's browser only until server storage is built.
- Without Upstash and Turnstile keys in Vercel, the free check's 30-day rule and monthly cap are off. Check Vercel's environment variables before relying on them.
