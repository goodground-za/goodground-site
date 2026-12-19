import { formatRand } from "@/components/gg/format";
import { newBusinessOffer } from "@/content/newBusinessOffer";
import { addOns, buildTime, customExtras, localPlans, planTotal } from "@/content/pricing";
import { site } from "@/content/site";

import type { IconName } from "../Icon";

/**
 * /legal (Figma 69:151 Privacy, 71:163 Terms draft, 72:190 mobile).
 *
 * The Legal notice wording is the live text (app/(site)/legal, before this rebuild). The Privacy
 * policy wording is the Figma text, which is the live policy lightly shortened with the meaning
 * unchanged. The Terms were rewritten on 9 Dec 2026 for the V3 offering (one pricing ladder of
 * 12-month plans; Full Service retired; Care Plan now only offered when a plan ends) from the
 * owner's decisions that day: once-off balance due before go-live, plan simply ends after 12
 * months with a Care Plan option, custom work keeps 50/50 or 12 instalments, client owns the
 * site once fully paid. Prices are read from content/pricing.ts, never typed here. Section ids
 * changed with that rewrite; nothing links to a single Terms section (only /legal#terms).
 */
export const termsLive = true;

/** "Last updated": changed only when the wording changes (README: from the CMS). */
export const lastUpdated = { notice: "27 OCT 2026", privacy: "7 DEC 2026", terms: "9 DEC 2026" } as const;
export const lastUpdatedShort = "9 DEC 2026";

export type DocKey = "notice" | "privacy" | "terms";

export const docs: { key: DocKey; label: string; short: string }[] = [
  { key: "notice", label: "Legal notice", short: "Notice" },
  { key: "privacy", label: "Privacy policy", short: "Privacy" },
  ...(termsLive ? [{ key: "terms" as const, label: "Terms & conditions", short: "Terms" }] : []),
];

export const company = {
  rows: [
    { label: "REGISTERED COMPANY NAME", value: site.legalName },
    { label: "TRADING AS", value: site.name },
    { label: "REGISTRATION NUMBER", value: site.registrationNumber, copy: true },
    { label: "FOUNDED", value: site.foundingDate },
    {
      label: "REGISTERED LOCATION",
      value: `${site.address.locality}, ${site.address.area}, ${site.address.region}, South Africa`,
    },
    {
      label: "VAT STATUS",
      value: site.vatRegistered ? "VAT registered" : "Not VAT registered, so no VAT is added to our prices",
    },
  ],
  /** POPIA expects the Information Officer's name and contact details. Shown in coral until supplied. */
  informationOfficer: { name: "Xander Saayman", email: "xander@goodground.co.za" } as null | { name: string; email: string },
};

export type Block =
  | { t: "p"; text: string }
  | { t: "note"; text: string }
  | { t: "banner"; text: string }
  | { t: "chips"; lead: string; items: string[] }
  | { t: "callout"; text: string }
  | { t: "providers" }
  | { t: "rights" }
  | { t: "cookies" };

export type Section = {
  /** Anchor id. Live ids (sec-collection, sec-rights, sec-cookies …) keep working. */
  id: string;
  n: string;
  title: string;
  /** Contents-list label when shorter than the title. */
  label?: string;
  blocks: Block[];
};

/* ---- Legal notice ------------------------------------------------------------------------ */
export const noticeSections: Section[] = [
  {
    id: "sec-notice",
    n: "01",
    title: "Legal notice",
    blocks: [
      {
        t: "p",
        text: `${site.legalName}, trading as ${site.name}, is a website design and development studio committed to transparency, data protection, and responsible use of information.`,
      },
      {
        t: "banner",
        text: "By accessing or using this website, you confirm that you have read, understood, and accepted this legal notice and privacy policy. If you do not agree with these terms, you must stop using the website immediately.",
      },
      {
        t: "p",
        text: "GoodGround reserves the right to update or modify this legal notice at any time without prior notice. Updates become effective immediately upon publication.",
      },
      { t: "p", text: "Continued use of the website after updates confirms your acceptance of the revised terms." },
    ],
  },
];

/* ---- Privacy policy ---------------------------------------------------------------------- */
export const shortVersion: { icon: IconName; title: string; copy: string }[] = [
  { icon: "ban", title: "We never sell your data", copy: "Not to anyone, ever." },
  { icon: "cookie", title: "Analytics only if you say yes", copy: "Nothing loads until you accept." },
  { icon: "spark", title: "AI helps; people decide", copy: "Every AI-assisted output is reviewed by our team." },
  { icon: "user", title: "Your data, your rights", copy: "Ask to see, fix or delete it any time." },
];

export const privacySections: Section[] = [
  {
    id: "sec-privacy",
    n: "02",
    title: "Privacy policy",
    blocks: [
      {
        t: "p",
        text: "We take your privacy seriously. This section explains how we collect, use, store and protect your personal information in line with applicable laws, including the Protection of Personal Information Act (POPIA).",
      },
    ],
  },
  {
    id: "sec-collection",
    n: "03",
    title: "Data collection",
    blocks: [
      { t: "p", text: "We only collect personal data that is necessary to deliver our services and improve your experience." },
      {
        t: "chips",
        lead: "You may provide information when you:",
        items: [
          "Submit a contact or project form",
          "Request a quote or proposal",
          "Request a free AI visibility check",
          "Subscribe to updates",
          "Apply for a job",
          "Communicate with us directly",
        ],
      },
      {
        t: "chips",
        lead: "Personal data collected may include:",
        items: [
          "Full name",
          "Email address",
          "Phone number",
          "Company or business name",
          "Project details and requirements",
          "Anything else you choose to share",
        ],
      },
      {
        t: "note",
        text: "Providing this information is voluntary. If required information is not provided, we may not be able to deliver certain services.",
      },
    ],
  },
  {
    id: "sec-use",
    n: "04",
    title: "How we use your data",
    blocks: [
      {
        t: "chips",
        lead: "We use your data to:",
        items: [
          "Respond to enquiries",
          "Deliver services and manage projects",
          "Improve our website and services",
          "Analyse site performance",
          "Send updates or marketing, with your consent",
        ],
      },
      {
        t: "note",
        text: "We process your data based on legitimate business interests, contractual necessity, or your explicit consent.",
      },
    ],
  },
  {
    id: "sec-ai",
    n: "05",
    title: "Artificial intelligence (AI)",
    label: "Artificial intelligence (AI)",
    blocks: [
      {
        t: "p",
        text: "GoodGround uses AI tools to support how we deliver our services. AI is a productivity tool, not a replacement for human expertise or decision-making.",
      },
      {
        t: "chips",
        lead: "AI may assist with:",
        items: [
          "Content and copywriting",
          "Design concepts",
          "Website development",
          "Research and brainstorming",
          "Workflow automation",
          "Administrative support",
        ],
      },
      {
        t: "callout",
        text: "All AI-assisted work is reviewed, edited and approved by a member of the GoodGround team before it’s delivered or published. We don’t intentionally use confidential client information to train public AI models.",
      },
      {
        t: "p",
        text: "Free AI visibility check: if you request one, we process the public details of your business together with the contact details you give us. The AI providers we use to run the check process the business details. We keep the results of a check for 30 days, so a repeat request within that time gets the same report.",
      },
    ],
  },
  {
    id: "sec-nonpersonal",
    n: "06",
    title: "Non-personal data collection",
    label: "Non-personal data",
    blocks: [
      {
        t: "p",
        text: "We may automatically collect non-identifiable data to improve performance and find technical issues. It does not personally identify you.",
      },
      {
        t: "chips",
        lead: "This may include:",
        items: ["IP address", "Browser type and device", "Pages visited and time spent", "Referral sources"],
      },
    ],
  },
  {
    id: "sec-recruitment",
    n: "07",
    title: "Recruitment and candidate data",
    label: "Recruitment",
    blocks: [
      {
        t: "p",
        text: "If you apply for a role, we use your data to review your application, assess your experience, manage hiring and consider you for future roles. We keep it for up to 24 months unless you ask us to delete it sooner, and you can request access, correction or deletion at any time.",
      },
    ],
  },
  {
    id: "sec-sharing",
    n: "08",
    title: "Data sharing and third parties",
    label: "Data sharing",
    blocks: [
      {
        t: "p",
        text: "We do not sell, rent or trade your personal information. We share data only with trusted providers we need to run the business, and where the law requires it or to prevent fraud or security threats.",
      },
      { t: "providers" },
    ],
  },
  {
    id: "sec-international",
    n: "09",
    title: "International data transfers",
    label: "International transfers",
    blocks: [
      {
        t: "p",
        text: "As we work with global tools, your data may be processed outside South Africa. When it is, we make sure appropriate safeguards are in place and that it’s handled in line with applicable data protection laws.",
      },
    ],
  },
  {
    id: "sec-rights",
    n: "10",
    title: "Your rights under POPIA",
    label: "Your rights (POPIA)",
    blocks: [
      {
        t: "p",
        text: "You can exercise any of these rights by emailing us. We’ll respond within a reasonable time, and you can also complain to the Information Regulator of South Africa.",
      },
      { t: "rights" },
    ],
  },
  {
    id: "sec-retention",
    n: "11",
    title: "Data retention",
    blocks: [
      {
        t: "p",
        text: "We keep personal data only as long as we need it, depending on why it was collected, legal and regulatory requirements, and business needs. When it’s no longer needed, it’s securely deleted or anonymised.",
      },
    ],
  },
  {
    id: "sec-security",
    n: "12",
    title: "Data security",
    blocks: [
      {
        t: "p",
        text: "We take reasonable technical and organisational steps to protect your data: secure hosting, restricted access, encrypted connections and regular monitoring. No online system is completely secure, so you share information at your own risk.",
      },
    ],
  },
  {
    id: "sec-cookies",
    n: "13",
    title: "Cookies and tracking technologies",
    label: "Cookies",
    blocks: [
      {
        t: "p",
        text: "We use Google Analytics 4 to understand which pages visitors find useful. Its cookies only load if you accept them. Decline, and the analytics script is never loaded. The rest of the site works exactly the same either way. We don’t use advertising or cross-site tracking cookies.",
      },
      { t: "cookies" },
    ],
  },
  {
    id: "sec-links",
    n: "14",
    title: "Third-party links",
    blocks: [
      {
        t: "p",
        text: "Our website may link to other websites. We don’t control them and aren’t responsible for their content or policies, so please read their privacy policies before sharing personal data.",
      },
    ],
  },
  {
    id: "sec-minors",
    n: "15",
    title: "Minors",
    blocks: [
      {
        t: "p",
        text: "Our services aren’t intended for anyone under 16. We don’t knowingly collect personal data from minors without a parent’s or guardian’s consent, and we remove it promptly if we find any.",
      },
    ],
  },
  {
    id: "sec-updates",
    n: "16",
    title: "Updates to this policy",
    label: "Updates",
    blocks: [
      {
        t: "p",
        text: "We may update this legal notice and privacy policy from time to time. Changes are published on this page with a new “Last updated” date.",
      },
    ],
  },
  {
    id: "sec-contact",
    n: "17",
    title: "Contact",
    blocks: [],
  },
];

export const providers: { name: string; purpose: string; when: string; todo?: boolean }[] = [
  { name: "Google (Analytics 4)", purpose: "Analytics and performance", when: "Only after you accept cookies" },
  { name: "Afrihost", purpose: "Our email server: receiving and replying to enquiries sent through the forms", when: "When you contact us" },
  { name: "Vercel", purpose: "Hosting and running this website", when: "Every visit" },
  { name: "OpenAI (ChatGPT)", purpose: "Answering the questions we ask for the free AI check, using the public details of your business", when: "Only if you request a free check" },
  { name: "Google (Gemini and Google AI)", purpose: "Answering the questions we ask for the free AI check, using the public details of your business", when: "Only if you request a free check" },
  { name: "Anthropic (Claude)", purpose: "Answering the questions we ask for the free AI check, using the public details of your business", when: "Only if you request a free check" },
];

export const rights: { key: string; icon: IconName; title: string; copy: string }[] = [
  { key: "Access", icon: "eye", title: "Access", copy: "See the personal data we hold about you" },
  { key: "Correct", icon: "pen", title: "Correct", copy: "Fix or update inaccurate data" },
  { key: "Delete", icon: "trash", title: "Delete", copy: "Ask us to delete your data" },
  { key: "Object or restrict", icon: "pause", title: "Object or restrict", copy: "Limit how we process it" },
  { key: "Withdraw consent", icon: "undo", title: "Withdraw consent", copy: "At any time, for anything you consented to" },
  { key: "Transfer", icon: "download", title: "Transfer", copy: "Get your data in a usable format" },
];

/* ---- Terms & conditions (design draft; shown only when termsLive) ------------------------- */
export type TermsSection = {
  id: string;
  n: string;
  title: string;
  summary: string;
  /** Full legal wording, when a section carries more than its plain-language summary. */
  wording?: string[];
  /** The subjects the section deals with, shown as a plain list under the summary. */
  topics?: string[];
};

const planList = localPlans.map(
  (p) => `${p.name} (${formatRand(planTotal(p.monthly))}, or ${formatRand(p.monthly)} a month for 12 months)`,
);

const allTermsSections: TermsSection[] = [
  {
    id: "terms-about",
    n: "01",
    title: "About these terms",
    summary:
      "These terms apply to every website plan, custom website and monthly service GoodGround provides. If you also sign a quote or contract with us, it sits alongside these terms, and where the two disagree, your signed quote or contract wins.",
    wording: [
      `“We”, “us” and “GoodGround” mean ${site.legalName}, trading as ${site.name}. “You” means the business or person who accepts a quote, chooses a plan or pays a deposit.`,
      "You accept these terms when you pay a deposit, accept a quote or sign up for a plan. Nothing in them limits rights you have under the Consumer Protection Act or any other South African law that cannot be excluded.",
    ],
  },
  {
    id: "terms-plans",
    n: "02",
    title: "Website plans and prices",
    summary: `We sell three website plans: ${planList.slice(0, -1).join(", ")} and ${planList[planList.length - 1]}. What each plan includes is listed on our Plans page.`,
    wording: [
      "The price of a plan is its full 12-month price. You can pay it once off or monthly, and the total is the same either way.",
      "We are not VAT registered, so no VAT is added to our prices.",
      "We may change our prices for new clients. A price change never applies to a plan you have already started.",
    ],
  },
  {
    id: "terms-paying",
    n: "03",
    title: "Paying for a plan",
    summary:
      "Paying once off: a 50% deposit secures your slot, and the other 50% is due before your website goes live. Paying monthly: a deposit of one month’s fee starts your build and counts as your first payment, followed by 11 monthly payments.",
    wording: [
      "Every payment goes through PayFast. We start building only once your deposit is paid.",
      "If you pay once off, we invoice the remaining 50% when your website is built and you have approved it. Your website goes live once that payment is in.",
      "If you pay monthly, your monthly payments continue until all 12 have been paid, as set out in “Your 12-month plan and cancelling”.",
    ],
  },
  {
    id: "terms-build",
    n: "04",
    title: "The build",
    summary: `We build your website in ${buildTime}. The clock starts once your deposit is paid and your onboarding brief is in.`,
    wording: [
      "Delays in content, feedback, approvals or access you need to give us move the timeline. They do not change the price.",
      "Before your website goes live, we show it to you so you can ask for corrections. Once you approve it, it goes live and later changes are handled as monthly change requests.",
    ],
  },
  {
    id: "terms-changes",
    n: "05",
    title: "Monthly change requests",
    summary:
      "Each plan includes a number of change requests a month: Local Start 1, Local Plus 3 and Local Pro 6. A change request is an update to your existing website, such as new prices, photos, opening hours or wording.",
    wording: [
      "Unused change requests do not carry over to the next month.",
      "New pages beyond your plan’s page limit, new features and redesigns are not change requests. We quote them separately before doing any of the work.",
    ],
  },
  {
    id: "terms-term",
    n: "06",
    title: "Your 12-month plan and cancelling",
    summary:
      "Every plan runs for 12 months. If you cancel the plan during the 12 months, you are liable to pay the outstanding amount of the website’s full price. You then also take over ownership of your hosting, your domain and everything that goes with it.",
    wording: [
      "To cancel, tell us in writing by email. We stop the monthly services at the end of the month in which you cancel.",
      "The outstanding amount is the plan’s full 12-month price less what you have already paid. Once it is paid, the website is yours, as set out in “Ownership”.",
    ],
  },
  {
    id: "terms-after",
    n: "07",
    title: "When the 12 months end",
    summary:
      "Your plan ends once the 12 months are up and the full price has been paid. The website is then yours, and your hosting and domain stay in your name. If you would like us to keep looking after the site, you can choose a monthly Care Plan.",
    wording: [
      "Before your plan ends, we send you the Care Plan options and their monthly price. Nothing continues, and nothing is charged, unless you choose to go ahead.",
      "A Care Plan runs month to month. Either of us can end it with 30 days’ written notice.",
      "If you do not take a Care Plan, the monthly services in your plan (change requests, Google profile updates and AI visibility reports) stop when the plan ends. Your website stays live as long as you keep paying your hosting company.",
    ],
  },
  {
    id: "terms-custom",
    n: "08",
    title: "Custom websites",
    summary: `For work the plans do not cover, we send a quote. Once you accept it, the price is fixed. You can pay a 50% deposit and 50% on completion before handover, or 12 equal monthly instalments, where the first secures your booking and the other 11 start once the project is completed. The total is the same either way.`,
    wording: [
      `Your quote says how many revision rounds are included. Extra rounds are ${formatRand(customExtras.extraRound)} each.`,
      "We tell you before any change affects the price. Extra scope is quoted separately, and we never change what you have already agreed to pay.",
      "If you cancel a custom project partway through, the outstanding balance of the agreed price becomes payable. If you are paying over 12 instalments, “Ending a 12-instalment build early” applies instead.",
    ],
  },
  {
    id: "terms-early-exit",
    n: "09",
    title: "Ending a 12-instalment build early",
    summary:
      "If you end a custom build that you are paying over 12 instalments before it is fully paid, any early-exit charge is limited to the value of the work done that has not yet been paid for. You never owe the remaining monthly instalments just because you stop early.",
  },
  {
    id: "terms-responsibilities",
    n: "10",
    title: "Your responsibilities",
    summary:
      "Supplying content, feedback and approvals on time, giving us the access we need, and making sure you have the right to use everything you give us.",
    wording: [
      "You are responsible for the accuracy of the information on your website, such as prices, services, opening hours and contact details, and for making sure your business and its website comply with the laws that apply to it.",
      "If you give us photos, logos, text or other material, you confirm that you own it or have permission to use it, and you take responsibility for any claim that it infringes someone else’s rights.",
    ],
  },
  {
    id: "terms-hosting",
    n: "11",
    title: "Hosting, domains and email",
    summary:
      "We register your domain and set up your hosting in your own name, and you pay the hosting company directly. They belong to you from the start, whatever happens to your plan.",
    wording: [
      "Hosting companies, domain registrars, email providers, payment providers and other third-party tools have their own terms and prices. We are not responsible for their outages, price changes or decisions, but we will help you deal with them while you are on a plan or Care Plan.",
      `Business email is an add-on at ${formatRand(addOns.find((a) => a.id === "business-email")?.price ?? 0)} a month per mailbox, unless an offer includes it.`,
    ],
  },
  {
    id: "terms-ownership",
    n: "12",
    title: "Ownership",
    summary:
      "Your website, its design and its content become yours once the full price has been paid. Until then, you may use it as long as your payments are up to date.",
    wording: [
      "Your own logos, photos, text and other material stay yours throughout.",
      "We keep ownership of our general tools, code libraries, templates, methods and know-how, which we reuse across projects. You get a permanent, free right to use any of them that form part of your website.",
      "We may show your website in our portfolio and on social media. If you would rather we did not, tell us and we will remove it.",
    ],
  },
  {
    id: "terms-addons",
    n: "13",
    title: "Add-ons and ad management",
    summary: `Add-ons are priced on our Plans page. The AI Visibility Fix Pack is a once-off fee. Visibility Watch (${formatRand(addOns.find((a) => a.id === "visibility-watch")?.price ?? 0)} a month) and business email run month to month and can be cancelled with 30 days’ written notice.`,
    wording: [
      "Google Ads and Meta Ads management is quoted separately and runs month to month with 30 days’ written notice. Ad budgets are paid directly to Google or Meta, and your ad accounts always belong to you.",
    ],
  },
  {
    id: "terms-offer",
    n: "14",
    title: "New Business Offer",
    summary: `The New Business Offer is for businesses going online for the first time, limited to ${newBusinessOffer.spotsTotal} new businesses a month. It gives you the first month of Local Start free, plus a business mailbox free for ${newBusinessOffer.terms.mailboxFreeMonths} months.`,
    wording: [
      "You still pay the one-month deposit to start. It is credited against your second month, which is your first paid month.",
      "Everything else in these terms applies to the offer, including the 12-month plan term. We decide whether a business qualifies as new.",
    ],
  },
  {
    id: "terms-ai",
    n: "15",
    title: "AI-assisted work and AI visibility",
    summary:
      "We use AI tools to work faster. A person on our team reviews and approves everything before it reaches you.",
    wording: [
      "We work to improve the signals that search engines and AI assistants read, and we report on what we find. We do not guarantee any search ranking, that any AI assistant will recommend your business, or where it will appear in an answer. Those are decided by Google, OpenAI and other companies we do not control.",
    ],
  },
  {
    id: "terms-late",
    n: "16",
    title: "Late or missed payments",
    summary:
      "If a payment is missed, we let you know and give you 14 days to pay. If it is still unpaid after that, we may pause the monthly services until your account is up to date.",
    wording: [
      "Pausing services does not end your plan or reduce what you owe. Your website stays live while your hosting is paid, because the hosting is in your name.",
    ],
  },
  {
    id: "terms-liability",
    n: "17",
    title: "Warranties and liability",
    summary:
      "We do our work with reasonable skill and care, and if something we built does not work as agreed, we fix it at no charge. Our total liability to you is limited to the amount you have paid us in the 12 months before the claim.",
    wording: [
      "We are not liable for indirect or consequential loss, such as lost profit, lost business or lost data, or for problems caused by hosting companies, third-party tools, changes you or others make to the website, or events outside our control.",
      "Nothing in these terms limits liability that the law does not allow us to limit, including for gross negligence or fraud.",
    ],
  },
  {
    id: "terms-confidentiality",
    n: "18",
    title: "Confidentiality and personal information",
    summary:
      "We keep your business information confidential and handle personal information as described in our Privacy policy, in line with POPIA.",
    wording: [
      "When you give us access to your accounts, such as your domain, hosting, email or Google Business Profile, we use it only to do the work you asked for. We ask you to add us as a user rather than share passwords, and you can remove our access at any time.",
    ],
  },
  {
    id: "terms-disputes",
    n: "19",
    title: "Disputes and governing law",
    summary:
      "South African law applies. If something goes wrong, tell us in writing and we will try to sort it out with you directly within 14 days.",
    wording: [
      "If we cannot agree, either of us may refer the dispute to mediation before going to court. This does not stop either of us from going to a court or the National Consumer Commission where the law allows it.",
    ],
  },
  {
    id: "terms-updates",
    n: "20",
    title: "Changes to these terms",
    summary:
      "We may update these terms. Changes apply to new plans and quotes, never to a plan or contract that has already started.",
  },
];

/** The offer's clause only shows while the offer is open; numbering follows what shows. */
export const termsSections: TermsSection[] = allTermsSections
  .filter((s) => newBusinessOffer.open || s.id !== "terms-offer")
  .map((s, i) => ({ ...s, n: String(i + 1).padStart(2, "0") }));

export const docOf = (id: string): DocKey | null => {
  if (noticeSections.some((s) => s.id === id)) return "notice";
  if (privacySections.some((s) => s.id === id)) return "privacy";
  if (termsLive && termsSections.some((s) => s.id === id)) return "terms";
  return null;
};
