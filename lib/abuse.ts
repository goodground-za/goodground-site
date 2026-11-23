import { createHash } from "node:crypto";

import { redisPipeline } from "@/lib/redis";

/**
 * Spam and flood control for /api/enquiry, kept in the same Redis the free
 * check uses so the limits hold across every serverless instance (the
 * in-process limiter in the route only sees one warm instance).
 *
 * Nothing here stores a raw address: IPs, emails and message text are hashed
 * before they become a key, and every key expires on its own.
 *
 * With Redis not connected, or failing, every check says "fine": a Redis
 * outage must never stop a real enquiry. The cheap checks in the route (the
 * honeypot, the timing proof, the link count) still run.
 */

const DAY = 24 * 60 * 60;
const HOUR = 60 * 60;

const LIMIT = {
  /** Submissions that passed validation, per visitor address. */
  ipHour: 8,
  ipDay: 25,
  /** Per email address a visitor types in. */
  emailDay: 5,
  /** Enquiries that reach the studio inbox, all forms together. A small studio never sees this many in an hour. */
  globalHour: 15,
  /** Auto-replies to one address, to one visitor address, and in total. They are mail to a stranger: the strictest limits. */
  replyEmailDay: 3,
  replyIpDay: 4,
  replyGlobalHour: 40,
} as const;

const hash = (value: string) => createHash("sha256").update(value).digest("hex").slice(0, 20);
const normaliseText = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().slice(0, 300);

export type AbuseVerdict =
  | { ok: true; /** The message-duplicate key to hand back if the email fails to send. */ release?: string }
  | { ok: false; reason: "ip" | "email" | "duplicate" | "busy" };

type Counted = { key: string; ttl: number };

/** INCR each key (setting its expiry the first time) and return the counts, or null when Redis is unavailable. */
async function bump(counters: Counted[], extra: (string | number)[][] = []): Promise<{ counts: number[]; extra: unknown[] } | null> {
  const commands: (string | number)[][] = [];
  for (const c of counters) commands.push(["INCR", c.key], ["EXPIRE", c.key, c.ttl, "NX"]);
  commands.push(...extra);
  const rows = await redisPipeline(commands);
  if (!rows) return null;
  return {
    counts: counters.map((_, i) => Number(rows[i * 2] ?? 0)),
    extra: rows.slice(counters.length * 2),
  };
}

/**
 * Decide whether this (already validated) submission may go on to the studio inbox.
 * Order: per-visitor and per-email limits and the repeated-message check first,
 * then the shared hourly ceiling, which only counts traffic that got past those.
 */
export async function checkAbuse(input: { ip: string; email: string; message: string }): Promise<AbuseVerdict> {
  const ip = hash(input.ip || "unknown");
  const email = hash(input.email.toLowerCase());
  const text = normaliseText(input.message);
  const dupKey = text.length >= 20 ? `gg:abuse:msg:${hash(text)}` : null;

  const first = await bump(
    [
      { key: `gg:abuse:ip:h:${ip}`, ttl: HOUR },
      { key: `gg:abuse:ip:d:${ip}`, ttl: DAY },
      { key: `gg:abuse:em:d:${email}`, ttl: DAY },
    ],
    dupKey ? [["SET", dupKey, "1", "NX", "EX", DAY]] : [],
  );
  if (!first) return { ok: true };

  const [ipHour, ipDay, emailDay] = first.counts;
  if (ipHour > LIMIT.ipHour || ipDay > LIMIT.ipDay) return { ok: false, reason: "ip" };
  if (emailDay > LIMIT.emailDay) return { ok: false, reason: "email" };
  // SET ... NX answers "OK" the first time and nil when the same text was already sent in the last day.
  if (dupKey && first.extra[0] === null) return { ok: false, reason: "duplicate" };

  const second = await bump([{ key: "gg:abuse:global:h", ttl: HOUR }]);
  if (second && second.counts[0] > LIMIT.globalHour) {
    return { ok: false, reason: "busy" };
  }
  return { ok: true, release: dupKey ?? undefined };
}

/** The email to the studio failed: give the message back, so the visitor's retry is not mistaken for a repeat. */
export async function releaseMessage(key: string | undefined): Promise<void> {
  if (!key) return;
  await redisPipeline([["DEL", key]]).catch(() => null);
}

/** May the visitor get the auto-reply? False means send nothing to that address. */
export async function allowAutoReply(input: { ip: string; email: string }): Promise<boolean> {
  const counted = await bump([
    { key: `gg:abuse:reply:em:${hash(input.email.toLowerCase())}`, ttl: DAY },
    { key: `gg:abuse:reply:ip:${hash(input.ip || "unknown")}`, ttl: DAY },
    { key: "gg:abuse:reply:global:h", ttl: HOUR },
  ]);
  if (!counted) return true;
  const [perEmail, perIp, global] = counted.counts;
  return perEmail <= LIMIT.replyEmailDay && perIp <= LIMIT.replyIpDay && global <= LIMIT.replyGlobalHour;
}

/** Links in a message. Real enquiries carry one at most (their own website); spam carries several. */
export const countLinks = (text: string) => (text.match(/https?:\/\/|www\.|\[url[=\]]|<a\s/gi) ?? []).length;

/** Link shorteners hide where a link goes. An honest enquiry pastes the real address. */
const SHORTENERS = [
  "goo.su", "bit.ly", "tinyurl.com", "t.co", "cutt.ly", "is.gd", "rebrand.ly", "shorturl.at", "clck.ru", "vk.cc",
  "ow.ly", "buff.ly", "tiny.cc", "rb.gy", "t.ly", "s.id", "v.gd", "u.to", "qr.ae", "lnkd.in", "soo.gd", "x.co",
];
const SHORT_LINK = new RegExp(`(?:https?://|www\\.|\\b)(?:${SHORTENERS.map((s) => s.replace(/\./g, "\\.")).join("|")})/`, "i");

/** Scripts this studio's visitors do not write in (it serves South Africa in English and Afrikaans). */
const FOREIGN_SCRIPT = /[\p{Script=Cyrillic}\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Arabic}\p{Script=Thai}\p{Script=Hebrew}]/gu;

/**
 * Cheap content checks that need no storage. True means: answer like a success and send nothing.
 * `fields` are the free-text values the visitor typed (name, message, business).
 */
export function looksLikeSpam(fields: string[]): boolean {
  const text = fields.join("\n");
  if (SHORT_LINK.test(text)) return true;
  if ((text.match(FOREIGN_SCRIPT) ?? []).length >= 4) return true;
  return false;
}
