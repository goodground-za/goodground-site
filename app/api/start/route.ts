import { NextResponse } from "next/server";

import { checkAbuse, countLinks, looksLikeSpam, releaseMessage } from "@/lib/abuse";
import { EMAIL_RE } from "@/lib/enquiryShared";
import { sendMail } from "@/lib/mailer";

/**
 * The four-field form on /start-project. Same guards as /api/enquiry:
 * same-origin only, honeypot, a 3 second minimum, spam checks and the shared
 * abuse limits. Spam is answered like a success and nothing is sent.
 */
const PLANS: Record<string, string> = { start: "Start, R950 a month", plus: "Plus, R1 750 a month", pro: "Pro, R2 750 a month", unsure: "Not sure yet" };
const MAX = 4000;
const PHONE_RE = /^[+()\d\s.-]{9,20}$/;

const line = (v: unknown) =>
  (typeof v === "string" ? v : "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);

const reply = (status: number) => NextResponse.json({ ok: status === 200 }, { status });

export async function POST(request: Request) {
  if (process.env.FORMS_PAUSED === "1") return reply(503);
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (!origin && !fetchSite) return reply(403);
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== new URL(request.url).host)) return reply(403);
  if (fetchSite && fetchSite !== "same-origin") return reply(403);

  const raw = await request.text();
  if (raw.length > MAX) return reply(413);
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return reply(400);
    body = parsed as Record<string, unknown>;
  } catch {
    return reply(400);
  }

  const business = line(body.business);
  const name = line(body.name);
  const contact = line(body.contact);
  if (!business || !name || !contact) return reply(400);

  const age = Date.now() - Number(body.loadedAt);
  if (!(age >= 0 && age < 24 * 60 * 60 * 1000)) return reply(400);
  if (line(body.website) || age < 3000) return reply(200);
  if (countLinks(`${business} ${name}`) > 0 || looksLikeSpam([business, name, contact])) return reply(200);

  const isEmail = EMAIL_RE.test(contact);
  if (!isEmail && !PHONE_RE.test(contact)) return reply(400);

  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const verdict = await checkAbuse({ ip, email: contact, message: "" });
  if (!verdict.ok) return reply(429);

  const staging = process.env.VERCEL_ENV === "preview" ? "[STAGING] " : "";
  const sent = await sendMail({
    subject: `${staging}New website enquiry: ${business}`,
    text: [
      `Business: ${business}`,
      `Plan: ${PLANS[line(body.plan)] ?? PLANS.unsure}`,
      `Name: ${name}`,
      `${isEmail ? "Email" : "Phone"}: ${contact}`,
      line(body.ref) ? `Came from: ${line(body.ref)}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
    replyTo: isEmail ? contact : undefined,
  });
  if (!sent.ok) {
    await releaseMessage(verdict.release);
    return reply(502);
  }
  return reply(200);
}
