import { NextResponse } from "next/server";

import { coerceEnquiry, validateEnquiry } from "@/lib/enquiry";
import {
  DeliveryError,
  deliverEnquiry,
  isEnquiryDeliveryConfigured,
} from "@/lib/enquiry-delivery";
import { divisionOptions, labelFor, sectorOptions } from "@/content/enquiry-options";

/**
 * Enquiry intake.
 *
 * Validates on the server with the same rules the form applies, drops
 * submissions that fill the hidden honeypot, applies a small per-address rate
 * limit, and hands the enquiry to whichever transport is configured (see
 * `lib/enquiry-delivery.ts`). Every outcome is a distinct status the form can
 * explain: 400 invalid, 429 too many, 503 not configured, 502 delivery
 * failed, 200 delivered with a reference.
 */

export const dynamic = "force-dynamic";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
/* Per-instance, which is enough to blunt a script hammering one server; a
   multi-instance deployment should put a shared limiter in front. */
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > MAX_PER_WINDOW;
}

function reference(): string {
  const date = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const tail = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ENQ-${date}-${tail}`;
}

export function GET() {
  return NextResponse.json({ enabled: isEnquiryDeliveryConfigured() });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid-json" }, { status: 400 });
  }

  /* Honeypot: a field no person can see. Answer as if delivered, so a bot
     learns nothing, and deliver nothing. */
  const trap = (body as Record<string, unknown> | null)?.website;
  if (typeof trap === "string" && trap.trim()) {
    return NextResponse.json({ ok: true, reference: reference() });
  }

  const values = coerceEnquiry(body);
  /* Context the form could not have offered is discarded, not delivered. */
  if (values.division && !labelFor(divisionOptions, values.division)) values.division = "";
  if (values.sector && !labelFor(sectorOptions, values.sector)) values.sector = "";

  const errors = validateEnquiry(values);
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, error: "invalid", fields: errors }, { status: 400 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: "rate-limited" }, { status: 429 });
  }

  if (!isEnquiryDeliveryConfigured()) {
    return NextResponse.json({ ok: false, error: "not-configured" }, { status: 503 });
  }

  const ref = reference();
  try {
    await deliverEnquiry({
      reference: ref,
      values,
      labels: {
        division: labelFor(divisionOptions, values.division),
        sector: labelFor(sectorOptions, values.sector),
      },
      receivedAt: new Date().toISOString(),
      pageUrl: request.headers.get("referer") ?? undefined,
    });
  } catch (error) {
    const reason = error instanceof DeliveryError ? error.reason : "upstream";
    console.error(`[enquiry] delivery failed (${reason})`, error);
    return NextResponse.json(
      { ok: false, error: reason === "not-configured" ? "not-configured" : "delivery-failed" },
      { status: reason === "not-configured" ? 503 : 502 },
    );
  }

  return NextResponse.json({ ok: true, reference: ref });
}
