/**
 * Client onboarding brief: every question, as plain data. No React, so the browser form
 * (components/v3/onboarding) and the server route (app/api/onboarding) read the same list.
 *
 * Key: `req` required · `show` shown only when every condition holds · `span` is a column in a
 * 6-column row (6 full, 3 half, 2 third); fields with spans that add up to 6 share a row.
 *
 * Rewritten 2026-12-08 for the V3 site: the monthly plans (Local Start, Plus, Pro) and custom
 * quotes, no online shops (GoodGround does not take e-commerce work), and a "Your files" step
 * where the client either pastes a folder link or asks us to share a Google Drive folder.
 */
import type { IconName } from "../Icon";

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type Cond = { id: string; eq?: string; ne?: string; in?: string[]; includes?: string; includesAny?: string[]; filled?: boolean };
export type Opt = { v: string; title: string; desc?: string };

type Base = { id: string; label: string; req?: boolean; span?: 2 | 3 | 6; hint?: string; ph?: string; show?: Cond[] };

export type Field =
  | (Base & { kind: "text" | "email" | "tel" | "url" | "date" })
  | (Base & { kind: "textarea" })
  | (Base & { kind: "select"; options: string[] })
  | (Base & { kind: "radio"; options: Opt[]; cols?: 2 | 3 })
  | (Base & { kind: "checks"; options: string[]; max?: number; helper?: string })
  | {
      kind: "repeat";
      id: string;
      label: string;
      hint?: string;
      item: string;
      add: string;
      req?: boolean;
      max?: number;
      show?: Cond[];
      fields: DistributiveOmit<Field, "show">[];
    }
  | { kind: "colors"; id: string; label: string; hint?: string; show?: Cond[] }
  | { kind: "group"; id: string; label: string; hint?: string; show?: Cond[] }
  | { kind: "note"; id: string; tone: "mint" | "blush"; icon: IconName; text: string; show?: Cond[] };

export type Step = {
  n: number;
  key: string;
  name: string;
  title: string;
  intro: string;
  minutes: number;
  why: string;
  fields: Field[];
  /** The primary button on the last step before Review reads "Save and review". */
  primary?: string;
};

const o = (...titles: string[]): Opt[] => titles.map((title) => ({ v: title, title }));
const od = (...pairs: [string, string?][]): Opt[] => pairs.map(([title, desc]) => ({ v: title, title, desc }));

/* ---------------------------------------------------------------- shared values */

export const PLAN_OPTIONS = ["Local Start", "Local Plus", "Local Pro", "A custom website", "Not decided yet"] as const;
/** ?plan= slugs from the link we send, mapped to the plan answer. */
export const PLAN_FROM_SLUG: Record<string, (typeof PLAN_OPTIONS)[number]> = {
  "local-start": "Local Start",
  "local-plus": "Local Plus",
  "local-pro": "Local Pro",
  custom: "A custom website",
};
/** Pages included in each plan: the pages question shows the allowance. */
export const PLAN_PAGES: Record<string, number> = { "Local Start": 5, "Local Plus": 10, "Local Pro": 15 };

export const FILES_READY = "I have a folder ready";
export const FILES_SEND = "Please send me a Google Drive folder";

const NEW_OR_REFRESH = ["New brand", "Brand refresh"];

/* ---------------------------------------------------------------------- the steps */

const you: Step = {
  n: 0,
  key: "you",
  name: "You & your team",
  title: "You and your team",
  intro: "Who we’ll be working with, and who signs off the work.",
  minutes: 3,
  why: "Knowing who approves the work avoids delays at the end. Drafts go to everyone you list; sign-off comes from the final approver only.",
  fields: [
    { kind: "group", id: "g-you", label: "About you" },
    { kind: "text", id: "fullName", label: "Your full name", req: true, span: 3, ph: "Your full name" },
    { kind: "text", id: "role", label: "Your role in the business", span: 3, ph: "e.g. Owner" },
    { kind: "email", id: "email", label: "Email address", req: true, span: 3, ph: "you@business.co.za" },
    { kind: "tel", id: "mobile", label: "Mobile number", req: true, span: 3, ph: "082 000 0000", hint: "We’ll only use it about your project." },
    { kind: "radio", id: "reach", label: "Best way to reach you", cols: 2, options: od(["Email", "Written updates"], ["Phone call", "For anything detailed"]) },
    { kind: "text", id: "reachTimes", label: "Best days and times to reach you", ph: "e.g. weekdays after 2pm" },
    { kind: "group", id: "g-approval", label: "Final approval", hint: "The person who says “yes, go live”." },
    {
      kind: "radio",
      id: "approver",
      label: "Are you the person who gives final approval?",
      req: true,
      cols: 2,
      options: od(["Yes, that’s me", "I approve the final work"], ["No, someone else", "Add their details below"]),
    },
    { kind: "text", id: "approverName", label: "Final approver’s name", req: true, span: 3, show: [{ id: "approver", eq: "No, someone else" }] },
    { kind: "text", id: "approverRole", label: "Their role", span: 3, show: [{ id: "approver", eq: "No, someone else" }] },
    { kind: "email", id: "approverEmail", label: "Their email", req: true, show: [{ id: "approver", eq: "No, someone else" }] },
    {
      kind: "repeat",
      id: "feedback",
      label: "Who else should see drafts?",
      hint: "Optional. Add anyone whose opinion counts.",
      item: "Person",
      add: "Add another person",
      fields: [
        { kind: "text", id: "name", label: "Name", span: 2, ph: "Name" },
        { kind: "text", id: "role", label: "Role", span: 2, ph: "Role" },
        { kind: "email", id: "email", label: "Email", span: 2, ph: "name@business.co.za" },
      ],
    },
    { kind: "textarea", id: "unavailable", label: "Any dates you or your approver will be away during the project?", ph: "e.g. away 12 to 20 January" },
  ],
};

const project: Step = {
  n: 0,
  key: "project",
  name: "Plan & goals",
  title: "Your plan and goals",
  intro: "What we’re building together, and what it has to achieve.",
  minutes: 5,
  why: "Your goals become the yardstick for the whole project. When we propose a layout or a feature, we’ll show you how it serves them.",
  fields: [
    {
      kind: "radio",
      id: "plan",
      label: "Which plan are you on?",
      req: true,
      cols: 3,
      hint: "It’s on your invoice or quote. Not sure? Choose “Not decided yet”.",
      options: od(
        ["Local Start", "Up to 5 pages · R950 a month"],
        ["Local Plus", "Up to 10 pages · R1 750 a month"],
        ["Local Pro", "Up to 15 pages · R2 750 a month"],
        ["A custom website", "Quoted for your project"],
        ["Not decided yet", "We’ll help you choose"],
      ),
    },
    {
      kind: "checks",
      id: "workingOn",
      label: "What are you working with us on?",
      req: true,
      helper: "Tick everything you’re getting, or thinking about.",
      options: [
        "A new website",
        "A redesign of our current website",
        "Google Business Profile",
        "SEO",
        "AI Visibility Fix Pack",
        "Google Ads",
        "Meta (Facebook and Instagram) Ads",
        "A logo or brand",
        "Business email",
        "Not sure yet",
      ],
    },
    {
      kind: "checks",
      id: "achieve",
      label: "What must the website achieve?",
      req: true,
      helper: "Tick all that apply.",
      options: [
        "Get more enquiries",
        "Get bookings or appointments",
        "Show up on Google and Maps",
        "Get recommended by AI tools like ChatGPT",
        "Build credibility and trust",
        "Show our work",
        "Inform and educate",
        "Recruit staff",
        "Support existing customers",
      ],
    },
    {
      kind: "radio",
      id: "oneAction",
      label: "The ONE thing you most want a visitor to do",
      req: true,
      hint: "Everything on the site will lead here.",
      cols: 2,
      options: od(
        ["Call us", "Tap to call on a phone"],
        ["WhatsApp us", "Start a chat"],
        ["Fill in a contact form", "Send an enquiry"],
        ["Request a quote", "Describe the job"],
        ["Book online", "Choose a time"],
        ["Visit our premises", "Get directions"],
      ),
    },
    {
      kind: "checks",
      id: "otherActions",
      label: "Other actions that also matter",
      options: ["Call us", "WhatsApp us", "Fill in a contact form", "Request a quote", "Book online", "Visit our premises", "Follow us on social media", "Leave a Google review"],
    },
    { kind: "textarea", id: "success", label: "In 12 months, how will you know the website is working?", ph: "e.g. 10 quote requests a month, fewer calls asking our prices" },
    { kind: "text", id: "currentLeads", label: "Roughly how many enquiries come from the internet each month now?", ph: "A rough guess is fine", hint: "This is the starting point we measure against." },
    {
      kind: "checks",
      id: "findYou",
      label: "How do customers find you today?",
      options: ["Google search", "Google Maps", "Word of mouth and referrals", "Facebook", "Instagram", "TikTok", "LinkedIn", "Online directories", "Signage and walk-ins", "Advertising"],
    },
    { kind: "group", id: "g-timing", label: "Timing" },
    {
      kind: "note",
      id: "n-buildtime",
      tone: "mint",
      icon: "info",
      text: "On a monthly plan we build your site in 10 to 15 working days, counted from when your deposit is paid and this brief is in.",
    },
    { kind: "date", id: "launchDate", label: "Ideal launch date", span: 3 },
    {
      kind: "radio",
      id: "launchFixed",
      label: "How fixed is that date?",
      cols: 3,
      options: od(["Fixed", "There’s an event or launch"], ["Preferred", "A target we’d like to hit"], ["Flexible", "Whenever it’s ready"]),
    },
    { kind: "text", id: "launchWhy", label: "What’s happening on that date?", show: [{ id: "launchFixed", eq: "Fixed" }] },
  ],
};

const business: Step = {
  n: 0,
  key: "business",
  name: "Business details",
  title: "Your business details",
  intro: "The official details for your contact page, footer, legal pages and Google profile.",
  minutes: 6,
  why: "These details appear on your contact and legal pages, and help Google show the right business information in search and on Maps. They must match your Google Business Profile exactly.",
  fields: [
    { kind: "group", id: "g-reg", label: "Registered details" },
    { kind: "text", id: "businessName", label: "Registered business name", req: true, span: 3 },
    { kind: "text", id: "tradingName", label: "Trading name, if different", span: 3, hint: "The name customers know you by." },
    {
      kind: "select",
      id: "businessType",
      label: "Type of business",
      req: true,
      options: ["Private company (Pty) Ltd", "Sole proprietor", "Close corporation (CC)", "Partnership", "Non-profit company (NPC) or NPO", "Trust", "Other"],
    },
    {
      kind: "text",
      id: "regNumber",
      label: "Registration number",
      span: 3,
      ph: "e.g. 2019/123456/07",
      show: [{ id: "businessType", ne: "Sole proprietor" }, { id: "businessType", ne: "Partnership" }, { id: "businessType", filled: true }],
    },
    { kind: "text", id: "vatNumber", label: "VAT number, if VAT registered", span: 3, ph: "e.g. 4123456789" },
    {
      kind: "textarea",
      id: "directors",
      label: "Directors or office bearers (full names)",
      show: [{ id: "businessType", in: ["Private company (Pty) Ltd", "Close corporation (CC)", "Non-profit company (NPC) or NPO", "Trust"] }],
    },
    { kind: "group", id: "g-address", label: "Address" },
    { kind: "textarea", id: "physicalAddress", label: "Physical business address", req: true, span: 3 },
    { kind: "textarea", id: "postalAddress", label: "Postal address, if different", span: 3, ph: "PO Box…" },
    {
      kind: "radio",
      id: "addressDisplay",
      label: "Where should your address appear on the website?",
      cols: 3,
      options: od(["Everywhere", "Contact page and footer"], ["Suburb and town only", "Full address on the legal page only"], ["Home-based or mobile", "Legal page only, never public"]),
    },
    { kind: "group", id: "g-contact", label: "Contact details for the website" },
    { kind: "tel", id: "bizPhone", label: "Business phone", span: 2, ph: "044 000 0000" },
    { kind: "tel", id: "bizWhatsApp", label: "WhatsApp number", span: 2, ph: "082 000 0000" },
    { kind: "email", id: "bizEmail", label: "Email to show on the site", span: 2, ph: "info@business.co.za" },
    { kind: "textarea", id: "hours", label: "Trading hours", span: 3, ph: "e.g. Mon to Fri 8:00 to 17:00, Sat 8:00 to 12:00" },
    { kind: "textarea", id: "areas", label: "Areas you serve", span: 3, ph: "e.g. George, Wilderness, Mossel Bay" },
    { kind: "text", id: "yearStarted", label: "Year the business started", span: 3, ph: "e.g. 2019" },
    { kind: "text", id: "people", label: "How many people work in the business?", span: 3, ph: "e.g. 8" },
    { kind: "textarea", id: "accreditations", label: "Industry bodies, associations or accreditations", ph: "e.g. PIRB registered, member of the Master Builders Association" },
    { kind: "group", id: "g-profiles", label: "Online profiles", hint: "Paste the full link to each one you have. Skip the rest." },
    { kind: "url", id: "pGoogle", label: "Google Business Profile", span: 3, ph: "https://g.page/…" },
    { kind: "url", id: "pFacebook", label: "Facebook page", span: 3, ph: "https://facebook.com/…" },
    { kind: "url", id: "pInstagram", label: "Instagram", span: 3, ph: "https://instagram.com/…" },
    { kind: "url", id: "pLinkedIn", label: "LinkedIn", span: 3, ph: "https://linkedin.com/company/…" },
    { kind: "url", id: "pTikTok", label: "TikTok", span: 3, ph: "https://tiktok.com/@…" },
    { kind: "url", id: "pYouTube", label: "YouTube", span: 3, ph: "https://youtube.com/@…" },
    { kind: "textarea", id: "pOther", label: "Other profiles or directory listings", ph: "e.g. Snupit, Yellow Pages, Hello Peter" },
  ],
};

const offer: Step = {
  n: 0,
  key: "offer",
  name: "What you do",
  title: "What you do",
  intro: "Your services in your own words. This becomes the backbone of your homepage and service pages.",
  minutes: 10,
  why: "We write and structure your pages from these answers. Each service you list can get its own page, which is what Google and AI tools look for when someone searches for that service in your town.",
  fields: [
    { kind: "textarea", id: "whatYouDo", label: "In one or two sentences, what do you do and for whom?", req: true, ph: "e.g. We install and repair geysers and solar water heating for homes in George and Mossel Bay." },
    { kind: "textarea", id: "story", label: "Your story: how and why did the business start?", ph: "A few lines is plenty" },
    { kind: "textarea", id: "different", label: "Why do customers choose you over the alternatives?", req: true, ph: "e.g. we answer the phone, we quote within a day, 15 years on the tools" },
    {
      kind: "repeat",
      id: "services",
      label: "Your services or products",
      hint: "Add each one you want on the website, most important first.",
      item: "Service",
      add: "Add another service",
      req: true,
      fields: [
        { kind: "text", id: "name", label: "Name", req: true, span: 3, ph: "e.g. Geyser replacement" },
        { kind: "text", id: "price", label: "Price or “from” price, if you show one", span: 3, ph: "e.g. from R8 500" },
        { kind: "textarea", id: "what", label: "What it is and what’s included", ph: "A sentence or two is enough" },
        { kind: "text", id: "who", label: "Who it’s for", span: 3 },
        { kind: "select", id: "importance", label: "How important is it to your business?", span: 3, options: ["Most important", "Important", "Less important"] },
      ],
    },
    { kind: "textarea", id: "threeThings", label: "If visitors remember only three things about you, what should they be?" },
    {
      kind: "repeat",
      id: "awards",
      label: "Awards, certifications and qualifications",
      hint: "Optional.",
      item: "Award",
      add: "Add another award or certification",
      fields: [
        { kind: "text", id: "what", label: "What it is", span: 3 },
        { kind: "text", id: "year", label: "Year", span: 3 },
        { kind: "radio", id: "show", label: "OK to show it?", cols: 2, options: o("Show on the website", "Keep it private") },
      ],
    },
    { kind: "textarea", id: "numbers", label: "Numbers you’re proud of, that you can back up", hint: "Only numbers you could prove if asked.", ph: "e.g. 1 200 geysers installed since 2015" },
    { kind: "textarea", id: "guarantees", label: "Guarantees, warranties or promises", span: 3 },
    { kind: "textarea", id: "clients", label: "Well-known clients or partners we may name", span: 3, ph: "Only with their permission" },
  ],
};

const customers: Step = {
  n: 0,
  key: "customers",
  name: "Your customers",
  title: "Your customers",
  intro: "Who you serve, and what they need to hear before they choose you.",
  minutes: 6,
  why: "Pages that speak to a specific customer turn more visitors into enquiries than pages written for everyone. Your FAQs also become answers Google and AI tools can quote.",
  fields: [
    {
      kind: "repeat",
      id: "customerTypes",
      label: "Your main types of customer",
      hint: "Add up to four. Think of the people who bring in most of your work.",
      item: "Customer type",
      add: "Add another customer type",
      req: true,
      max: 4,
      fields: [
        { kind: "text", id: "who", label: "Who are they?", req: true, ph: "e.g. homeowners in their 40s and 50s" },
        { kind: "textarea", id: "needs", label: "What do they need from you?", span: 3 },
        { kind: "textarea", id: "worries", label: "What worries them or makes them hesitate?", span: 3 },
        { kind: "text", id: "decide", label: "What makes them decide to buy?", span: 3 },
        { kind: "text", id: "where", label: "Where are they? (area, age, online habits)", span: 3 },
      ],
    },
    { kind: "checks", id: "languages", label: "Languages your customers speak", options: ["English", "Afrikaans", "isiXhosa", "isiZulu", "Sesotho", "Setswana", "Other"] },
    {
      kind: "radio",
      id: "multilingual",
      label: "Should the website be in more than one language?",
      cols: 3,
      options: od(["English only"], ["English plus another language", "We’ll quote for the extra language"], ["Not sure", "We’ll advise"]),
    },
    {
      kind: "repeat",
      id: "faqs",
      label: "Questions customers always ask, with your answers",
      hint: "These become your FAQ section.",
      item: "Question",
      add: "Add another question",
      fields: [
        { kind: "text", id: "q", label: "Question", ph: "e.g. Do you charge a call-out fee?" },
        { kind: "textarea", id: "a", label: "Your answer" },
      ],
    },
  ],
};

const inspiration: Step = {
  n: 0,
  key: "inspiration",
  name: "Competitors & style",
  title: "Competitors and style",
  intro: "Who you’re up against, and the kind of websites you like (and don’t).",
  minutes: 6,
  why: "Seeing what you like and dislike saves whole rounds of design changes. Competitors show us where your site can stand out.",
  fields: [
    {
      kind: "repeat",
      id: "competitors",
      label: "Your main competitors",
      item: "Competitor",
      add: "Add another competitor",
      fields: [
        { kind: "text", id: "name", label: "Name", span: 3 },
        { kind: "url", id: "site", label: "Website", span: 3, ph: "https://…" },
        { kind: "textarea", id: "good", label: "What do they do well online?", span: 3 },
        { kind: "textarea", id: "weak", label: "Where are they weak?", span: 3 },
      ],
    },
    {
      kind: "repeat",
      id: "liked",
      label: "Websites you like",
      hint: "Any industry. Tell us exactly what you like.",
      item: "Website",
      add: "Add another website you like",
      fields: [
        { kind: "url", id: "site", label: "Website", ph: "https://…" },
        { kind: "textarea", id: "why", label: "What exactly do you like about it?", ph: "e.g. the big photos, how easy it is to book" },
      ],
    },
    {
      kind: "repeat",
      id: "disliked",
      label: "Websites you don’t like",
      item: "Website",
      add: "Add another",
      fields: [
        { kind: "url", id: "site", label: "Website", ph: "https://…" },
        { kind: "textarea", id: "why", label: "What don’t you like?", ph: "e.g. too busy, pop-ups everywhere" },
      ],
    },
    {
      kind: "checks",
      id: "feel",
      label: "How should your website feel?",
      helper: "Pick up to five.",
      max: 5,
      options: ["Professional", "Friendly", "Bold", "Calm", "Premium", "Playful", "Modern", "Classic", "Warm", "Minimal", "Energetic", "Trustworthy", "Natural and earthy", "Technical and expert"],
    },
    { kind: "textarea", id: "notFeel", label: "How should it definitely NOT feel?", ph: "e.g. corporate, cheap, cluttered" },
  ],
};

const brand: Step = {
  n: 0,
  key: "brand",
  name: "Your brand",
  title: "Your brand",
  intro: "Logo, colours and fonts, so the site looks unmistakably like you.",
  minutes: 6,
  why: "We match your existing brand exactly. If anything is missing, we’ll pick colours and fonts that suit your logo and show you before we use them.",
  fields: [
    {
      kind: "radio",
      id: "brandState",
      label: "Where is your brand at?",
      req: true,
      cols: 2,
      options: od(
        ["Complete brand", "Logo, colours, fonts and guidelines"],
        ["Logo only", "No full brand guide"],
        ["New brand", "We need a logo and identity"],
        ["Brand refresh", "Update our existing look"],
      ),
    },
    { kind: "colors", id: "colors", label: "Your brand colours", hint: "Paste a hex code, or pick a colour from your logo. Not sure? Skip it; we’ll take them from your logo." },
    { kind: "text", id: "headingFont", label: "Font used for headings", span: 3, ph: "e.g. Montserrat", hint: "Not sure? Leave it blank." },
    { kind: "text", id: "bodyFont", label: "Font used for body text", span: 3, ph: "e.g. Open Sans" },
    { kind: "radio", id: "fontSource", label: "Where do your fonts come from?", cols: 2, options: o("Google Fonts (free)", "Adobe Fonts", "We bought a licence", "Don’t know") },
    { kind: "text", id: "tagline", label: "Tagline or slogan, if you have one" },
    { kind: "textarea", id: "brandRules", label: "Brand rules we must follow, or things never to do", ph: "e.g. never stretch the logo; never use red" },
    { kind: "group", id: "g-newbrand", label: "Your new look", hint: "Only for a new brand or a refresh.", show: [{ id: "brandState", in: NEW_OR_REFRESH }] },
    { kind: "radio", id: "nameFinal", label: "Is your business name final?", cols: 2, options: o("Yes", "No, we’d like help with naming"), show: [{ id: "brandState", eq: "New brand" }] },
    { kind: "textarea", id: "nameStory", label: "Story or meaning behind the name", span: 3, show: [{ id: "brandState", in: NEW_OR_REFRESH }] },
    { kind: "textarea", id: "logoIdeas", label: "Ideas or symbols for the logo", span: 3, show: [{ id: "brandState", in: NEW_OR_REFRESH }] },
    { kind: "text", id: "loveColours", label: "Colours you love", span: 3, show: [{ id: "brandState", in: NEW_OR_REFRESH }] },
    { kind: "text", id: "avoidColours", label: "Colours to avoid", span: 3, show: [{ id: "brandState", in: NEW_OR_REFRESH }] },
    {
      kind: "repeat",
      id: "admired",
      label: "Logos or brands you admire",
      item: "Brand",
      add: "Add another brand",
      show: [{ id: "brandState", in: NEW_OR_REFRESH }],
      fields: [
        { kind: "text", id: "brand", label: "Brand name or link", span: 3 },
        { kind: "text", id: "like", label: "What you like", span: 3 },
      ],
    },
    {
      kind: "checks",
      id: "logoUses",
      label: "Where must your logo work?",
      options: ["Website", "Social profile picture", "Signage", "Vehicle branding", "Uniforms and embroidery", "Packaging and labels", "Business cards and stationery", "Merchandise"],
      show: [{ id: "brandState", in: NEW_OR_REFRESH }],
    },
  ],
};

const content: Step = {
  n: 0,
  key: "content",
  name: "Pages & content",
  title: "Pages and content",
  intro: "The pages, words and proof that go on your site.",
  minutes: 10,
  why: "Content is the most common reason websites launch late. Telling us early what exists, and who writes the rest, keeps your launch date on track.",
  fields: [
    { kind: "url", id: "currentSite", label: "Your current website, if you have one", ph: "https://…" },
    { kind: "textarea", id: "keep", label: "What should we keep from your current website?", span: 3, show: [{ id: "currentSite", filled: true }] },
    { kind: "textarea", id: "change", label: "What should we change or remove?", span: 3, show: [{ id: "currentSite", filled: true }] },
    {
      kind: "checks",
      id: "pages",
      label: "Which pages do you think you need?",
      helper: "__PAGES__",
      options: ["Home", "About us", "Services (one page)", "Services (a page each)", "Areas we serve (a page each)", "Portfolio or gallery", "Reviews", "Team", "Pricing", "FAQ", "Blog or news", "Contact", "Bookings", "Careers", "Menu or price list"],
    },
    { kind: "textarea", id: "pageNotes", label: "Anything specific about any page?", ph: "e.g. the gallery should be sorted by job type" },
    {
      kind: "radio",
      id: "writer",
      label: "Who will write the website text?",
      req: true,
      cols: 3,
      options: od(["GoodGround writes it", "From this brief, in your voice"], ["I’ll supply the text", "We’ll edit it for the web"], ["A mix", "I’ll supply some, you write the rest"]),
    },
    {
      kind: "radio",
      id: "photos",
      label: "Photos for the website",
      req: true,
      cols: 3,
      hint: "Real photos of your work and team almost always beat stock photos.",
      options: od(["Professional photos", "We have them"], ["Some photos", "Phone or amateur"], ["We need photos", "Stock or a photographer"], ["Not sure", "We’ll advise"]),
    },
    { kind: "textarea", id: "videoLinks", label: "Video links to feature", ph: "YouTube or Vimeo links" },
    {
      kind: "repeat",
      id: "testimonials",
      label: "Testimonials",
      hint: "Copy in a few of your best reviews, or skip this and paste your reviews link below.",
      item: "Testimonial",
      add: "Add another testimonial",
      fields: [
        { kind: "textarea", id: "said", label: "What they said" },
        { kind: "text", id: "name", label: "Their name", span: 3 },
        { kind: "text", id: "role", label: "Role, company or town", span: 3 },
        { kind: "radio", id: "agreed", label: "Agreed to be quoted?", cols: 2, options: od(["Yes, they agreed"], ["Not yet", "We’ll ask before launch"]) },
      ],
    },
    { kind: "url", id: "reviewsLink", label: "Link to your Google or other reviews", ph: "https://…" },
    {
      kind: "repeat",
      id: "projects",
      label: "Projects or jobs to feature",
      hint: "Optional. Great for a gallery or portfolio page.",
      item: "Project",
      add: "Add another project",
      fields: [
        { kind: "text", id: "name", label: "Project name", span: 3 },
        { kind: "text", id: "client", label: "Client (if they agreed to be named)", span: 3, ph: "Leave blank to keep private" },
        { kind: "textarea", id: "result", label: "What you did, and the result" },
      ],
    },
    {
      kind: "repeat",
      id: "team",
      label: "Team members to show on the website",
      hint: "Optional. Their photos go in your files folder.",
      item: "Team member",
      add: "Add another team member",
      fields: [
        { kind: "text", id: "name", label: "Name", span: 3 },
        { kind: "text", id: "role", label: "Role", span: 3 },
        { kind: "textarea", id: "bio", label: "Short bio", ph: "One or two sentences" },
      ],
    },
  ],
};

const files: Step = {
  n: 0,
  key: "files",
  name: "Your files",
  title: "Your files",
  intro: "Logos, photos and documents. Share a folder you already have, or ask us for one.",
  minutes: 4,
  why: "Files are never uploaded to this form or kept on our servers. They stay in a Google Drive, Dropbox or OneDrive folder you can see, and you can keep adding to it after you send this brief.",
  fields: [
    {
      kind: "radio",
      id: "filesMethod",
      label: "How will you send us your files?",
      req: true,
      cols: 2,
      options: od([FILES_READY, "Paste a Google Drive, Dropbox or OneDrive link"], [FILES_SEND, "We’ll share one with you to upload into"]),
    },
    { kind: "url", id: "filesLink", label: "Link to your shared folder", req: true, ph: "https://drive.google.com/…", show: [{ id: "filesMethod", eq: FILES_READY }] },
    {
      kind: "note",
      id: "n-sharing",
      tone: "mint",
      icon: "link",
      text: "How to share it: in Google Drive, right-click the folder, choose Share, set General access to “Anyone with the link” (Viewer), then Copy link. Dropbox and OneDrive work the same way.",
      show: [{ id: "filesMethod", eq: FILES_READY }],
    },
    {
      kind: "email",
      id: "driveEmail",
      label: "Which email should we share the folder with?",
      req: true,
      ph: "you@gmail.com",
      hint: "A Gmail or Google Workspace address is easiest. Any other email works too; Google may ask you to sign in with it.",
      show: [{ id: "filesMethod", eq: FILES_SEND }],
    },
    {
      kind: "note",
      id: "n-drive",
      tone: "mint",
      icon: "mail",
      text: "We’ll share a Google Drive folder with that address within one working day of getting this brief. You don’t need to wait: send the brief now and add your files when the folder arrives.",
      show: [{ id: "filesMethod", eq: FILES_SEND }],
    },
    {
      kind: "checks",
      id: "filesList",
      label: "What will you put in the folder?",
      helper: "Tick what you have. It tells us what to look for.",
      options: [
        "Logo files",
        "Brand guide",
        "Font files",
        "Photos of our team",
        "Photos of our premises",
        "Photos of our work or products",
        "Videos",
        "Text to reuse (profile, brochure, menu)",
        "Price lists or downloads for visitors",
        "Certificates and awards",
        "Screenshots of reviews",
        "Privacy policy or terms we already have",
      ],
    },
    {
      kind: "radio",
      id: "logoFormat",
      label: "What format is your logo in?",
      cols: 3,
      hint: "A vector file (SVG, AI, EPS or PDF) stays sharp at any size. Your designer or printer usually has one.",
      options: od(["Vector file", "SVG, AI, EPS or PDF"], ["Image only", "PNG or JPG"], ["Don’t know", "Send what you have"]),
      show: [{ id: "brandState", ne: "New brand" }],
    },
    {
      kind: "note",
      id: "n-folders",
      tone: "mint",
      icon: "list",
      text: "Tip: a sub-folder each for Logo, Photos, Text and Downloads makes everything easy to find. File names like “team-thandi.jpg” help too.",
    },
    {
      kind: "radio",
      id: "filesWhen",
      label: "When will your files be in the folder?",
      cols: 3,
      options: od(["Already there", "Or there today"], ["Within a few days", "We’re gathering them"], ["Over a week", "We still need to take photos"]),
    },
    { kind: "textarea", id: "filesMissing", label: "Anything you still need to find, take or create?", ph: "e.g. new team photo, our old logo file from the printer" },
  ],
};

const features: Step = {
  n: 0,
  key: "features",
  name: "Features & search",
  title: "Features and search",
  intro: "What the site needs to do, the tools it connects to, and how people search for you.",
  minutes: 6,
  why: "Features shape the build. If you tick something your plan doesn’t include, we’ll tell you before we start, never after.",
  fields: [
    { kind: "text", id: "enquiryEmails", label: "Which email address(es) should website enquiries go to?", req: true, hint: "Separate several addresses with commas." },
    {
      kind: "checks",
      id: "features",
      label: "Which of these do you need?",
      options: [
        "Contact form",
        "Quote request form",
        "Click-to-call button",
        "WhatsApp button",
        "Google Map",
        "Show our Google reviews",
        "Online booking",
        "Payment link (Yoco, PayFast or similar)",
        "Newsletter sign-up",
        "Instagram or social feed",
        "Blog or news",
        "Job applications",
        "Downloads (price list, brochure, menu)",
        "Multiple languages",
      ],
    },
    { kind: "note", id: "n-features", tone: "mint", icon: "info", text: "Anything you tick that your plan doesn’t include, we’ll flag and talk through before we start." },
    { kind: "text", id: "bookingSystem", label: "Which booking system do you use or prefer?", ph: "e.g. Calendly, Fresha, SimplyBook, none yet", show: [{ id: "features", includes: "Online booking" }] },
    { kind: "text", id: "paymentProvider", label: "Which payment provider do you use?", ph: "e.g. Yoco, PayFast, SnapScan", show: [{ id: "features", includes: "Payment link (Yoco, PayFast or similar)" }] },
    { kind: "text", id: "newsletterTool", label: "Which newsletter tool do you use?", ph: "e.g. Mailchimp, Brevo, none yet", show: [{ id: "features", includes: "Newsletter sign-up" }] },
    { kind: "text", id: "crm", label: "Do you keep customer details anywhere?", ph: "e.g. HubSpot, a spreadsheet, none" },
    { kind: "group", id: "g-search", label: "How people find you" },
    { kind: "textarea", id: "searchTerms", label: "What would someone type into Google to find a business like yours?", ph: "e.g. plumber George, geyser repair Mossel Bay, burst pipe emergency" },
    { kind: "textarea", id: "targetTowns", label: "Which towns, suburbs or regions matter most?", span: 3 },
    { kind: "textarea", id: "notWanted", label: "Work you DON’T want enquiries for", span: 3, ph: "e.g. small repairs, jobs outside the Garden Route" },
    { kind: "checks", id: "setUp", label: "Do you already have any of these set up?", options: ["Google Business Profile", "Google Analytics", "Google Search Console", "Google Tag Manager", "Meta (Facebook) Pixel", "Don’t know"] },
    { kind: "textarea", id: "mustDo", label: "Anything else the website must do?", ph: "Anything we haven’t asked" },
  ],
};

const access: Step = {
  n: 0,
  key: "access",
  name: "Domain, email & access",
  title: "Domain, email and access",
  intro: "Your web address, your email, and who can log in to what.",
  minutes: 6,
  why: "Your domain is registered in your name, always. Knowing where things live now lets us move them without your email going down. We only ask who has access here. Giving us access comes later, step by step, and you keep your passwords.",
  fields: [
    { kind: "note", id: "n-passwords", tone: "blush", icon: "lock", text: "Never type passwords in this form. After you send it, we’ll email simple steps to add us as a user on each account, so your passwords stay with you." },
    { kind: "group", id: "g-domain", label: "Your domain (web address)" },
    {
      kind: "radio",
      id: "hasDomain",
      label: "Do you already have a domain name?",
      req: true,
      cols: 2,
      options: od(["Yes, we have one", "e.g. yourbusiness.co.za"], ["No, register one for us", "We set it up in your name"]),
    },
    { kind: "text", id: "domains", label: "Your domain name(s)", req: true, hint: "Add every domain you own, separated by commas.", ph: "e.g. yourbusiness.co.za", show: [{ id: "hasDomain", eq: "Yes, we have one" }] },
    { kind: "text", id: "wantedDomain", label: "Domain names you’d like, in order of preference", req: true, ph: "e.g. smithplumbing.co.za, smithplumbinggeorge.co.za", hint: "We’ll check they’re free and confirm with you before registering.", show: [{ id: "hasDomain", eq: "No, register one for us" }] },
    {
      kind: "select",
      id: "domainRegistrar",
      label: "Where is your domain registered?",
      span: 3,
      options: ["Domains.co.za", "Afrihost", "Xneelo", "Hetzner", "HostAfrica", "GoDaddy", "Hostinger", "1-grid", "Register Domain SA", "Cloudflare", "Wix or Squarespace", "Other", "Don’t know"],
      show: [{ id: "hasDomain", eq: "Yes, we have one" }],
    },
    {
      kind: "select",
      id: "currentHost",
      label: "Where is your current website hosted?",
      span: 3,
      options: ["Xneelo", "Afrihost", "Hetzner", "HostAfrica", "Domains.co.za", "Hostinger", "GoDaddy", "SiteGround", "Wix, Squarespace or Shopify", "Other", "No website yet", "Don’t know"],
      show: [{ id: "hasDomain", eq: "Yes, we have one" }],
    },
    {
      kind: "radio",
      id: "domainLogin",
      label: "Who can log in to manage your domain?",
      req: true,
      cols: 2,
      options: od(["Me or someone in my business"], ["Our previous web developer"], ["Our IT company"], ["I don’t know", "We’ll help you find out"]),
      show: [{ id: "hasDomain", eq: "Yes, we have one" }],
    },
    { kind: "select", id: "builtWith", label: "What is your current website built with?", span: 3, options: ["WordPress", "Wix", "Squarespace", "Shopify", "Webflow", "Custom-built", "No website yet", "Don’t know"], show: [{ id: "hasDomain", eq: "Yes, we have one" }] },
    { kind: "textarea", id: "prevDeveloper", label: "Previous developer’s name and contact details, if we need a handover", span: 3, show: [{ id: "hasDomain", eq: "Yes, we have one" }] },
    { kind: "group", id: "g-email", label: "Email" },
    {
      kind: "select",
      id: "emailProvider",
      label: "Where does your business email live now?",
      req: true,
      options: ["Google Workspace (Gmail with our domain)", "Microsoft 365 (Outlook with our domain)", "Email from our web host", "A personal Gmail, Outlook or other address", "Other", "Don’t know"],
    },
    {
      kind: "radio",
      id: "mailboxes",
      label: "Do you need business email addresses, like info@yourbusiness.co.za?",
      cols: 3,
      options: od(["No, we’re sorted"], ["Yes, please set them up", "R49 a month per mailbox"], ["Not sure", "We’ll advise"]),
    },
    { kind: "textarea", id: "mailboxList", label: "Which addresses do you need?", ph: "e.g. info@, thandi@, accounts@", hint: "Forwarding to an inbox you already have is free.", show: [{ id: "mailboxes", eq: "Yes, please set them up" }] },
    { kind: "group", id: "g-gbp", label: "Google Business Profile", hint: "How customers find you on Google Search and Maps." },
    {
      kind: "radio",
      id: "gbpAccess",
      label: "How should we get into your Google Business Profile?",
      req: true,
      cols: 2,
      options: od(["Please set one up", "You don’t have one yet, or can’t get into it"], ["I’ll add you as a manager", "You already have one"]),
    },
    {
      kind: "note",
      id: "n-gbp-setup",
      tone: "mint",
      icon: "info",
      text: "We’ll set up your profile. Google may ask you to confirm the business is yours, by video or a code, and we’ll walk you through it.",
      show: [{ id: "gbpAccess", eq: "Please set one up" }],
    },
    {
      kind: "note",
      id: "n-gbp-manager",
      tone: "mint",
      icon: "info",
      text: "Open your profile on Google, choose Business Profile settings, then People and access, then Add. We’ll email you the address to add. Choose the Manager role; you stay the owner.",
      show: [{ id: "gbpAccess", eq: "I’ll add you as a manager" }],
    },
    { kind: "group", id: "g-after", label: "After launch" },
    {
      kind: "radio",
      id: "updater",
      label: "Who will make changes to the website after launch?",
      req: true,
      cols: 2,
      options: od(["GoodGround", "Using the changes in my plan"], ["Me or my team", "We’d like to edit it ourselves"], ["It will rarely change"]),
    },
    {
      kind: "checks",
      id: "accessCan",
      label: "Which of these can you give us access to?",
      helper: "We’ll send step-by-step instructions for each.",
      options: ["Domain / DNS", "Hosting account", "Current website admin", "Google Business Profile", "Google Search Console", "Google Analytics", "Facebook and Instagram business accounts", "I’ll need help with all of this"],
    },
  ],
};

const legal: Step = {
  n: 0,
  key: "legal",
  name: "Legal & privacy",
  title: "Legal and privacy",
  intro: "What your site needs to stay on the right side of POPIA and your industry’s rules.",
  minutes: 5,
  why: "South African law (POPIA) requires a named Information Officer and a privacy policy for any site that collects personal information, and every contact form does. We write the privacy notice for you from these answers.",
  fields: [
    { kind: "text", id: "infoOfficer", label: "Your Information Officer under POPIA: name and email", req: true, ph: "e.g. Thandi Mokoena, thandi@business.co.za", hint: "Usually the owner or managing director." },
    { kind: "radio", id: "regulator", label: "Is your Information Officer registered with the Information Regulator?", cols: 3, options: od(["Yes"], ["No", "We’ll point you to how"], ["Don’t know"]) },
    { kind: "url", id: "policyLink", label: "Link to a privacy policy or terms you already have", ph: "https://…", hint: "Or put them in your files folder." },
    { kind: "textarea", id: "personalInfo", label: "What will your website forms ask people for?", ph: "e.g. name, phone, address for a quote, photos of the problem" },
    { kind: "radio", id: "payOnline", label: "Will customers pay through the website (a payment link)?", cols: 3, options: o("Yes", "No", "Maybe later") },
    { kind: "textarea", id: "refunds", label: "Your refund and cancellation policy", show: [{ id: "payOnline", eq: "Yes" }] },
    { kind: "textarea", id: "bookingPolicy", label: "Your booking cancellation policy", hint: "Shown because you ticked Online booking.", show: [{ id: "features", includes: "Online booking" }] },
    {
      kind: "checks",
      id: "regulated",
      label: "Is your industry regulated?",
      options: ["Financial services (FSCA / FAIS)", "Health (HPCSA or another council)", "Legal (LPC)", "Property (PPRA)", "Alcohol or gambling", "Education", "No, or not sure"],
    },
    {
      kind: "textarea",
      id: "disclaimers",
      label: "Disclaimers or registration numbers your regulator requires on the site",
      show: [{ id: "regulated", includesAny: ["Financial services (FSCA / FAIS)", "Health (HPCSA or another council)", "Legal (LPC)", "Property (PPRA)", "Alcohol or gambling", "Education"] }],
    },
    { kind: "radio", id: "children", label: "Is the website aimed at children (under 18)?", cols: 2, options: o("No", "Yes") },
    { kind: "radio", id: "marketing", label: "Do you send marketing emails or SMSes?", cols: 3, options: o("Yes, only to people who opted in", "Yes", "Not yet") },
  ],
};

const last: Step = {
  n: 0,
  key: "else",
  name: "Anything else",
  title: "Anything else",
  intro: "The last few things that help the project run smoothly.",
  minutes: 3,
  why: "This is where the useful surprises come out: a busy season, a past bad experience, a file you forgot. Nothing is too small.",
  primary: "Save and review",
  fields: [
    { kind: "textarea", id: "dates", label: "Busy seasons or important dates during the project" },
    { kind: "textarea", id: "worries", label: "Anything you’re worried about with this project?" },
    { kind: "textarea", id: "past", label: "What went well or badly with past websites or web people?" },
    {
      kind: "select",
      id: "heardFrom",
      label: "How did you hear about GoodGround?",
      options: ["Google search", "Google Maps", "ChatGPT or another AI tool", "Facebook", "Instagram", "LinkedIn", "A friend or another business", "We saw a site we built", "Other"],
    },
    { kind: "textarea", id: "anything", label: "Anything else we should know?", ph: "Anything at all" },
    { kind: "note", id: "n-next", tone: "mint", icon: "info", text: "Next: check what’s missing, confirm, and send. You can still send with gaps; we’ll follow up." },
  ],
};

const number = (list: Step[]) => list.map((s, i) => ({ ...s, n: i + 1 }));

export const steps: Step[] = number([you, project, business, offer, customers, inspiration, brand, content, files, features, access, legal, last]);

export const REVIEW_STEP = steps.length + 1;
export const TOTAL_STEPS = REVIEW_STEP;

/* ---------------------------------------------------------------------- tracks */

/**
 * `?track=local` is the short brief: the business, services, brand, files and access steps
 * from the full brief (built from the same objects, so a question is only ever defined once),
 * plus Review. It suits a client who has already told us the rest on a call. The full brief is
 * the default and the one to send.
 */
export type Track = "full" | "local";

export const LOCAL_PLAN_SLUGS = ["local-start", "local-plus", "local-pro"] as const;
export type LocalPlanSlug = (typeof LOCAL_PLAN_SLUGS)[number];

/** Whitelists: anything else (a typo, a made-up value) is ignored. */
export const parseTrack = (v: unknown): Track => (v === "local" ? "local" : "full");
export const parsePlan = (v: unknown): LocalPlanSlug | "" => (typeof v === "string" && (LOCAL_PLAN_SLUGS as readonly string[]).includes(v) ? (v as LocalPlanSlug) : "");

/** The short brief asks for contact details in its first step, since it skips "You & your team". */
function withContact(step: Step): Step {
  return {
    ...step,
    fields: [
      { kind: "group", id: "g-you-short", label: "Your contact details", hint: "So we can send you a copy and reach you about your site." },
      { kind: "text", id: "fullName", label: "Your full name", req: true, ph: "Your full name" },
      { kind: "email", id: "email", label: "Email address", req: true, span: 3, ph: "you@business.co.za" },
      { kind: "tel", id: "mobile", label: "Mobile number", req: true, span: 3, ph: "082 000 0000" },
      ...step.fields,
    ],
  };
}

const localSteps: Step[] = number([withContact(business), offer, brand, files, { ...access, primary: "Save and review" }]);

export type TrackConfig = {
  track: Track;
  steps: Step[];
  /** The Review step's number, which is also the step total ("Step n of total"). */
  review: number;
  /** Per-step minutes round to this when added up for the Welcome line. */
  roundTo: number;
};

const configs: Record<Track, TrackConfig> = {
  full: { track: "full", steps, review: REVIEW_STEP, roundTo: 5 },
  local: { track: "local", steps: localSteps, review: localSteps.length + 1, roundTo: 5 },
};

export const trackConfig = (track: Track): TrackConfig => configs[track];

/** "About 70 minutes": the per-step minutes added up and rounded, never an exact-looking figure. */
export const estimateMinutes = (cfg: TrackConfig) => Math.round(cfg.steps.reduce((sum, s) => sum + s.minutes, 0) / cfg.roundTo) * cfg.roundTo;
