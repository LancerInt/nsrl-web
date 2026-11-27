import { contact } from "@/content/site";
import { enquiryText, type EnquiryValues } from "@/lib/enquiry";

/**
 * Where a submitted enquiry goes.
 *
 * Two transports, chosen by environment, and nothing hard-wired:
 *
 *   ENQUIRY_WEBHOOK_URL            POST the enquiry as JSON to any endpoint
 *                                  (a CRM intake, Zapier/Make, a Slack or
 *                                  Teams workflow, an internal service).
 *   ENQUIRY_WEBHOOK_SECRET         optional; sent as `Authorization: Bearer`.
 *
 *   RESEND_API_KEY + ENQUIRY_FROM  send an email through Resend's HTTP API
 *   [+ ENQUIRY_TO]                 to ENQUIRY_TO (default: the public inbox).
 *
 * With neither configured, `isConfigured()` is false, the route answers 503,
 * and the contact page keeps the email draft as its primary, clearly
 * labelled route. The site never claims to have sent something it could not.
 */

type Transport = "webhook" | "resend";

function transport(): Transport | null {
  if (process.env.ENQUIRY_WEBHOOK_URL) return "webhook";
  if (process.env.RESEND_API_KEY && process.env.ENQUIRY_FROM) return "resend";
  return null;
}

export function isEnquiryDeliveryConfigured(): boolean {
  return transport() !== null;
}

export type DeliveryInput = {
  reference: string;
  values: EnquiryValues;
  labels: { division?: string; sector?: string };
  receivedAt: string;
  pageUrl?: string;
};

export async function deliverEnquiry(input: DeliveryInput): Promise<void> {
  const kind = transport();
  if (!kind) throw new DeliveryError("not-configured");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const response =
      kind === "webhook" ? await viaWebhook(input, controller.signal) : await viaResend(input, controller.signal);

    if (!response.ok) {
      throw new DeliveryError("upstream", `Upstream responded ${response.status}`);
    }
  } catch (error) {
    if (error instanceof DeliveryError) throw error;
    throw new DeliveryError("upstream", error instanceof Error ? error.message : String(error));
  } finally {
    clearTimeout(timeout);
  }
}

function viaWebhook(input: DeliveryInput, signal: AbortSignal) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.ENQUIRY_WEBHOOK_SECRET) {
    headers.Authorization = `Bearer ${process.env.ENQUIRY_WEBHOOK_SECRET}`;
  }
  return fetch(process.env.ENQUIRY_WEBHOOK_URL!, {
    method: "POST",
    headers,
    signal,
    body: JSON.stringify({
      type: "nsrl.enquiry",
      reference: input.reference,
      receivedAt: input.receivedAt,
      pageUrl: input.pageUrl,
      ...input.values,
      divisionLabel: input.labels.division,
      sectorLabel: input.labels.sector,
      text: enquiryText(input.values, input.labels),
    }),
  });
}

function viaResend(input: DeliveryInput, signal: AbortSignal) {
  const subject = [
    `Enquiry ${input.reference}`,
    input.labels.division,
    input.values.company.trim() || input.values.name.trim(),
  ]
    .filter(Boolean)
    .join(" — ");

  return fetch("https://api.resend.com/emails", {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.ENQUIRY_FROM,
      to: [process.env.ENQUIRY_TO || contact.email],
      reply_to: input.values.email.trim(),
      subject,
      text: `${enquiryText(input.values, input.labels)}\r\n\r\n— Reference ${input.reference}, received ${input.receivedAt}`,
    }),
  });
}

export class DeliveryError extends Error {
  constructor(
    public readonly reason: "not-configured" | "upstream",
    message?: string,
  ) {
    super(message ?? reason);
  }
}
