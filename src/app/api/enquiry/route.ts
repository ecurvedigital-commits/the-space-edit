import { parseEnquiry, type Enquiry } from "@/data/enquiry";

/**
 * Receives the enquiry form and delivers it. Success is only reported after
 * delivery is confirmed. Configure ONE of these in .env.local (see .env.example):
 *
 *   ENQUIRY_WEBHOOK_URL   – any URL that accepts a JSON POST: Google Apps Script
 *                           (to a Google Sheet), Zapier, Make, or your CRM.
 *   RESEND_API_KEY        – send by email through Resend, with
 *   ENQUIRY_TO_EMAIL        the inbox that should receive enquiries, and
 *   ENQUIRY_FROM_EMAIL      a sender on a domain verified in Resend.
 */

const hits = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;

function rateLimited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  list.push(now);
  hits.set(ip, list);
  return list.length > LIMIT;
}

function asText(e: Enquiry) {
  return [
    `Name: ${e.name}`,
    `Phone: ${e.phone}`,
    `City: ${e.city}`,
    `Property: ${e.propertyType}`,
    `Rooms: ${e.rooms.join(", ")}`,
    `Area: ${e.area || "—"}`,
    `Budget: ${e.budget || "—"}`,
    "",
    e.message || "(no message)",
  ].join("\n");
}

async function deliver(e: Enquiry): Promise<"ok" | "not_configured" | "failed"> {
  const webhook = process.env.ENQUIRY_WEBHOOK_URL;
  if (webhook) {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...e, rooms: e.rooms.join(", "), source: "website", receivedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(10000),
    });
    return res.ok ? "ok" : "failed";
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO_EMAIL;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  if (key && to && from) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject: `New enquiry — ${e.name}, ${e.city}`, text: asText(e) }),
      signal: AbortSignal.timeout(10000),
    });
    return res.ok ? "ok" : "failed";
  }

  return "not_configured";
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  // Spam protection: hidden honeypot field, minimum fill time, and a per-IP limit.
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return Response.json({ ok: false, error: "rejected" }, { status: 400 });
  }
  const started = Number(body.startedAt);
  if (!Number.isFinite(started) || Date.now() - started < 3000) {
    return Response.json({ ok: false, error: "too_fast" }, { status: 400 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  const { data, errors } = parseEnquiry(body);
  if (Object.keys(errors).length) {
    return Response.json({ ok: false, error: "invalid", fields: errors }, { status: 422 });
  }

  try {
    const result = await deliver(data);
    if (result === "ok") return Response.json({ ok: true });
    if (result === "not_configured") {
      console.warn("[enquiry] No delivery destination configured — set ENQUIRY_WEBHOOK_URL or RESEND_* in .env.local");
      return Response.json({ ok: false, error: "not_configured" }, { status: 503 });
    }
    return Response.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  } catch (err) {
    console.error("[enquiry] delivery error", err);
    return Response.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }
}
