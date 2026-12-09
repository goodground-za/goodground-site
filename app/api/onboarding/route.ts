import { NextResponse } from "next/server";

import { briefSections, buildBrief, EMAIL_RE, overall, sanitizeAnswers, str, strs } from "@/components/gg/onboarding/logic";
import { FILES_SEND, parsePlan, parseTrack, trackConfig } from "@/components/gg/onboarding/steps";
import { buildTime, localPlanBySlug } from "@/content/pricing";
import { site } from "@/content/site";
import { sendMail } from "@/lib/mailer";

/**
 * Receives a finished onboarding brief (the "Send my brief" button).
 *
 * WHAT IT DOES. Same-origin and size checks, the spam rules used by /api/enquiry (a filled honeypot
 * or a send under 3 seconds after the page loaded is answered like a success and nothing is sent),
 * a rate limit, then the answers are rebuilt from the question list (unknown keys dropped, choices
 * checked against their options, lengths capped) and emailed to the studio inbox as a Markdown
 * brief. If that fails the client sees a failure. If it works the brief counts as sent and a
 * confirmation goes to the address given in the brief (best effort, never an error).
 *
 * TRACKS. The body may carry `track: "local"` (the short brief) and a `plan` slug from the link.
 * Both are whitelisted: anything else means the full brief. The track picks which steps the
 * answers are rebuilt from and which required answers are counted. The plan shown is the
 * client's own answer on the full brief, the link's on the short one.
 *
 * TO DO FIRST. The brief opens with the jobs the studio owes the client: sharing a Google Drive
 * folder (when they asked for one instead of pasting a link), registering a domain, setting up
 * mailboxes or a Google Business Profile, and the access steps (add us as a user, no passwords). A Drive request also shows
 * in the subject line, because it is promised within one working day.
 *
 * WHAT IT DOES NOT DO YET: store drafts on a server, email a private link, attach a
 * PDF, or write to an admin view. Those wait on the storage region, retention period and recipient
 * decisions. Files are never uploaded here: the client pastes a share link to their own Google
 * Drive, Dropbox or OneDrive folder in the brief, so GoodGround stores none of their data.
 *
 * The rate limit and duplicate check are in-process (per warm serverless instance), as on the other
 * form routes: they raise the cost of casual abuse, they are not a hard ceiling.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 256 * 1024;
const RATE = { windowMs: 30 * 60 * 1000, max: 10 };
const MIN_FILL_MS = 3000;

const hits = new Map<string, { count: number; first: number }>();
const recent = new Map<string, number>();

function sweep(now: number) {
  for (const [k, v] of hits) if (now - v.first > RATE.windowMs) hits.delete(k);
  for (const [k, t] of recent) if (now - t > 15 * 60 * 1000) recent.delete(k);
}

function rateLimited(key: string, now: number) {
  const hit = hits.get(key);
  if (!hit || now - hit.first > RATE.windowMs) {
    hits.set(key, { count: 1, first: now });
    return false;
  }
  hit.count += 1;
  return hit.count > RATE.max;
}

const oneLine = (v: string) => v.replace(/[\u0000-\u001F\u007F]+/g, " ").replace(/\s+/g, " ").trim();
const escapeHtml = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const FAILURE = "We couldn’t send that just now. Your answers are saved on this device, so you can try again.";

export async function POST(request: Request) {
  const now = Date.now();
  sweep(now);
  const fail = (status: number, message = FAILURE) => NextResponse.json({ ok: false, message }, { status });

  const selfHost = new URL(request.url).host;
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (origin && new URL(origin).host !== selfHost) return fail(403);
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") return fail(403);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return fail(413);

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return fail(413);

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return fail(400);
  }

  // Spam rules: answered like a success, nothing sent.
  const loadedAt = Number(body.loadedAt);
  const tooFast = Number.isFinite(loadedAt) && loadedAt > 0 && now - loadedAt < MIN_FILL_MS;
  if ((typeof body.website === "string" && body.website.trim()) || tooFast) return NextResponse.json({ ok: true });

  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  if (rateLimited(ip, now)) return fail(429);

  const consents = (body.consents ?? {}) as Record<string, unknown>;
  const confirmName = oneLine(typeof body.confirmName === "string" ? body.confirmName : "").slice(0, 120);
  if (consents.accuracy !== true || consents.rights !== true || consents.use !== true || confirmName.length < 2) {
    return fail(422, "Please tick all three confirmations and type your name before sending.");
  }

  const track = parseTrack(body.track);
  const local = track === "local";
  const list = trackConfig(track).steps;

  const answers = sanitizeAnswers(body.answers, list);
  const email = str(answers, "email").trim();
  const business = oneLine(str(answers, "tradingName") || str(answers, "businessName")).slice(0, 120);
  // The plan: the client's own answer on the full brief, the link's ?plan= on the short one.
  const linkPlan = parsePlan(body.plan);
  const planName = str(answers, "plan") || (linkPlan ? localPlanBySlug(linkPlan)?.name ?? "" : "");
  const onPlan = /^Local /.test(planName);

  const fingerprint = `${email.toLowerCase()}|${confirmName.toLowerCase()}|${JSON.stringify(answers).length}`;
  if (recent.has(fingerprint)) return NextResponse.json({ ok: true });

  // What the studio has to do before anything else, at the top of the brief.
  const driveEmail = str(answers, "filesMethod") === FILES_SEND ? oneLine(str(answers, "driveEmail")).slice(0, 120) : "";
  const wantedDomain = str(answers, "hasDomain") === "No, register one for us" ? oneLine(str(answers, "wantedDomain")).slice(0, 200) : "";
  const actions = [
    driveEmail ? `Share a Google Drive folder with ${driveEmail} (promised within one working day)` : "",
    wantedDomain ? `Check and register a domain in the client’s name: ${wantedDomain}` : "",
    str(answers, "mailboxes") === "Yes, please set them up" ? `Set up mailboxes: ${oneLine(str(answers, "mailboxList")) || "addresses not listed"}` : "",
    str(answers, "gbpAccess") === "I’ll add you as a manager" ? "Email the client the address to add as Google Business Profile manager" : "",
    str(answers, "gbpAccess") === "Please set one up" ? "Set up and verify a Google Business Profile" : "",
    strs(answers, "accessCan").length
      ? `Email the access steps for: ${strs(answers, "accessCan").map(oneLine).join(", ").slice(0, 400)} (template: access-steps email)`
      : "Email the access steps for their domain and Google Business Profile (template: access-steps email)",
  ].filter(Boolean);

  const summary = overall(answers, list);
  const trackLabel = local ? "Short brief" : "";
  const brief = buildBrief(answers, { who: confirmName, business, sent: new Date(now), track: trackLabel, plan: planName, actions, list });
  const sent = await sendMail({
    subject: [
      "Client brief received",
      business || confirmName,
      planName,
      driveEmail ? "Drive folder requested" : "",
      summary.missing.length ? `${summary.missing.length} required missing` : "",
    ]
      .filter(Boolean)
      .join(" · "),
    replyTo: EMAIL_RE.test(email) ? email : undefined,
    text: `${brief}\nConfirmed by: ${confirmName}\nConsents: accurate, right to use materials, use to deliver the project\n`,
  });
  if (!sent.ok) return fail(502);
  recent.set(fingerprint, now);

  // Confirmation to the client, with a copy of their answers. Best effort.
  if (EMAIL_RE.test(email)) {
    try {
      const first = confirmName.split(/\s+/)[0] || "there";
      const missingLine = summary.missing.length
        ? `${summary.missing.length} required answer(s) are still missing. We’ll follow up on those.`
        : "Every required answer is filled in.";
      const next = [
        "We read your brief and confirm within one working day.",
        ...(driveEmail ? [`We share a Google Drive folder with ${driveEmail} within one working day, for your logo, photos and documents.`] : []),
        "We email you simple steps to add us as a user on your domain, Google profile and other accounts. You keep your passwords; please never send one by email.",
        onPlan ? `We build your site in ${buildTime}, counted from when your deposit is paid and your brief is in.` : "We book a short kick-off call to agree the plan and the timeline.",
      ];
      const lead = `Thanks, ${first}. Your brief is in, and a real person will read it.`;
      const sections = briefSections(answers, list);
      const copyText = sections
        .map((section) =>
          [
            `${String(section.n).padStart(2, "0")} ${section.name.toUpperCase()}`,
            ...section.items.filter((item) => !item.blank).flatMap((item) => [`${item.label}:`, ...item.lines.map((line) => `  ${item.bullets ? "- " : ""}${line}`)]),
          ].join("\n"),
        )
        .join("\n\n");
      const text = [
        lead,
        ...(planName ? ["", `Your plan: ${planName}`] : []),
        "",
        missingLine,
        "",
        "WHAT HAPPENS NEXT",
        ...next.map((line, i) => `${i + 1}. ${line}`),
        "",
        "You can keep editing on the same device and send it again until your site goes live.",
        "",
        "The GoodGround team",
        site.email,
        "",
        "YOUR ANSWERS",
        "",
        copyText,
      ].join("\n");
      const copyHtml = sections
        .map((section) => {
          const items = section.items.filter((item) => !item.blank);
          if (!items.length) return "";
          return `<h3 style="font-size:15px;margin:22px 0 6px;color:#005236">${String(section.n).padStart(2, "0")} ${escapeHtml(section.name)}</h3>${items
            .map((item) => `<p style="margin:0 0 8px"><strong>${escapeHtml(item.label)}</strong><br>${item.lines.map(escapeHtml).join("<br>")}</p>`)
            .join("")}`;
        })
        .join("");
      const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#0c1e18;line-height:1.55;max-width:560px">
<p style="font-size:17px">${escapeHtml(lead)}</p>${planName ? `
<p>Your plan: <strong>${escapeHtml(planName)}</strong></p>` : ""}
<p>${escapeHtml(missingLine)}</p>
<p style="margin:20px 0 6px;font-weight:bold">What happens next</p>
<ol style="margin:0;padding-left:20px">${next.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ol>
<p style="color:#5d6b65">You can keep editing on the same device and send it again until your site goes live.</p>
<p>The GoodGround team<br><a href="mailto:${site.email}">${site.email}</a></p>
<hr style="border:0;border-top:1px solid #d8ddd9;margin:28px 0 8px">
<p style="font-weight:bold;margin:0">Your answers</p>${copyHtml}</div>`;
      const result = await sendMail({ to: email, fromName: "GoodGround", replyTo: site.email, subject: "We’ve got your brief", text, html });
      if (!result.ok) console.error("[onboarding] confirmation failed:", result.reason);
    } catch (error) {
      console.error("[onboarding] confirmation threw:", (error as Error).name);
    }
  }

  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({ ok: false, message: "Method not allowed." }, { status: 405 });
}
