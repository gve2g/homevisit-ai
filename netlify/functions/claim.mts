import type { Config, Context } from "@netlify/functions";
import type { ClaimPayload } from "../../src/types/provider";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RESEND_ENDPOINT = "https://api.resend.com/emails";

// Simple per-instance sliding window rate limit (5 requests per 10 minutes per IP)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, prev);
    return true;
  }
  prev.push(now);
  ipHits.set(ip, prev);
  return false;
}

function sanitizeText(val: unknown, maxLen = 200): string {
  return String(val ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function sanitizeMultiline(val: unknown, maxLen = 2000): string {
  return String(val ?? "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, maxLen);
}

function normalizeWebsite(raw: string): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function makeReferenceId(): string {
  const now = new Date();
  const ymd = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, "0")}${String(now.getUTCDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `HV-${ymd}-${rand}`;
}

type NormalizedInquiryType =
  | "acquire_domain"
  | "featured_placement"
  | "new_listing"
  | "update_listing";

interface ValidatedClaim {
  inquiryType: NormalizedInquiryType;
  inquiryLabel: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  phone: string;
  country: "US" | "CA";
  stateProvince: string;
  city: string;
  website: string;
  ccnOrLicense: string;
  offerUsd: string;
  services: string[];
  notes: string;
  noPhiConfirmed: boolean;
}

function normalizeInquiryType(raw: unknown): NormalizedInquiryType {
  const val = String(raw || "").trim().toLowerCase();
  if (val === "acquire_domain" || val === "acquire homevisit.ai") return "acquire_domain";
  if (val === "new_listing") return "new_listing";
  if (val === "update_listing") return "update_listing";
  return "featured_placement";
}

function getInquiryLabel(type: NormalizedInquiryType): string {
  switch (type) {
    case "acquire_domain":
      return "Acquire homevisit.ai";
    case "new_listing":
      return "New Directory Listing";
    case "update_listing":
      return "Listing Update Request";
    case "featured_placement":
      return "Flat-Fee Featured Placement";
  }
}

export function validateClaimPayload(raw: Partial<ClaimPayload>): {
  valid: boolean;
  error?: string;
  cleaned?: ValidatedClaim;
} {
  const inquiryType = normalizeInquiryType(raw.inquiryType);
  const inquiryLabel = getInquiryLabel(inquiryType);
  const companyName = sanitizeText(raw.companyName, 140);
  const contactName = sanitizeText(raw.contactName, 100);
  const contactEmail = sanitizeText(raw.contactEmail, 140).toLowerCase();
  const phone = sanitizeText(raw.phone, 40);
  const country = raw.country === "CA" ? "CA" : "US";
  const stateProvince = sanitizeText(raw.stateProvince, 40).toUpperCase();
  const city = sanitizeText(raw.city, 80);
  const websiteRaw = sanitizeText(raw.website, 200);
  const ccnOrLicense = sanitizeText(raw.ccnOrLicense, 60);
  const offerUsd = sanitizeText(raw.offerUsd, 40);
  const notes = sanitizeMultiline(raw.message ?? raw.notes, 2000);
  const services = Array.isArray(raw.services)
    ? raw.services.map((s) => sanitizeText(s, 50)).filter(Boolean).slice(0, 12)
    : [];

  if (!contactEmail || !EMAIL_RE.test(contactEmail)) {
    return { valid: false, error: "Please enter a valid email address." };
  }

  if (inquiryType === "acquire_domain") {
    if (!contactName || contactName.length < 2) {
      return { valid: false, error: "Please enter your name." };
    }
    if (!notes || notes.length < 5) {
      return { valid: false, error: "Please include a brief message about your inquiry." };
    }
  } else {
    if (!companyName || companyName.length < 2) {
      return { valid: false, error: "Please enter a valid agency or organization name." };
    }
    if (!contactName || contactName.length < 2) {
      return { valid: false, error: "Please enter a contact name." };
    }
    if (raw.noPhiConfirmed !== true) {
      return {
        valid: false,
        error:
          "Please tick the confirmation box confirming that your submission contains no patient or protected health information (PHI).",
      };
    }
  }

  let website = "";
  if (websiteRaw) {
    const normalized = normalizeWebsite(websiteRaw);
    try {
      const parsed = new URL(normalized);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return { valid: false, error: "Website must be a valid HTTP or HTTPS URL." };
      }
      website = parsed.toString();
    } catch {
      return { valid: false, error: "Please enter a valid website URL (e.g. https://agency.com)." };
    }
  }

  return {
    valid: true,
    cleaned: {
      inquiryType,
      inquiryLabel,
      companyName,
      contactName,
      contactEmail,
      phone,
      country,
      stateProvince,
      city,
      website,
      ccnOrLicense,
      offerUsd,
      services,
      notes,
      noPhiConfirmed: Boolean(raw.noPhiConfirmed),
    },
  };
}

function buildEmailContent(record: ValidatedClaim & { referenceId: string; timestamp: string }) {
  const isAcquire = record.inquiryType === "acquire_domain";
  const subject = isAcquire
    ? `DOMAIN INQUIRY: homevisit.ai — ${record.contactName}${record.offerUsd ? ` (Offer: $${record.offerUsd.replace(/^\$/, "")} USD)` : ""}`
    : `[homevisit.ai] ${record.inquiryLabel} — ${record.companyName}`;

  const lines: string[] = [
    `Reference ID: ${record.referenceId}`,
    `Submitted (UTC): ${record.timestamp}`,
    `Inquiry Type: ${record.inquiryLabel}`,
    `Name: ${record.contactName}`,
    `Email: ${record.contactEmail}`,
  ];

  if (record.companyName) lines.push(`Company / Agency: ${record.companyName}`);
  if (record.offerUsd) lines.push(`Offer (USD): ${record.offerUsd}`);
  if (record.phone) lines.push(`Phone: ${record.phone}`);
  if (!isAcquire) {
    lines.push(`Country: ${record.country}`);
    if (record.stateProvince) lines.push(`State / Province: ${record.stateProvince}`);
    if (record.city) lines.push(`City: ${record.city}`);
    if (record.website) lines.push(`Website: ${record.website}`);
    if (record.ccnOrLicense) lines.push(`CCN / License #: ${record.ccnOrLicense}`);
    if (record.services.length > 0) lines.push(`Services: ${record.services.join(", ")}`);
    lines.push(`No-PHI Confirmed: ${record.noPhiConfirmed ? "Yes" : "No"}`);
  }
  if (record.notes) {
    lines.push("", "Message / Details:", record.notes);
  }

  return { subject, text: lines.join("\n") };
}

async function sendViaResend(params: {
  apiKey: string;
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
}): Promise<{ ok: boolean; error?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: params.from,
        to: [params.to],
        reply_to: params.replyTo,
        subject: params.subject,
        text: params.text,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      return { ok: false, error: `Resend HTTP ${res.status}: ${errBody.slice(0, 200)}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Email request failed" };
  } finally {
    clearTimeout(timer);
  }
}

export default async (req: Request, _context: Context) => {
  const headers = { "Content-Type": "application/json; charset=utf-8" };

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
      status: 405,
      headers,
    });
  }

  const clientIp =
    req.headers.get("x-nf-client-connection-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  if (isRateLimited(clientIp)) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: "Too many submissions from your network. Please wait a few minutes and try again.",
      }),
      { status: 429, headers }
    );
  }

  try {
    const body = (await req.json()) as Partial<ClaimPayload>;

    // Silent honeypot protection against automated form bots
    if (body.companyFax && String(body.companyFax).trim().length > 0) {
      return new Response(
        JSON.stringify({
          ok: true,
          referenceId: makeReferenceId(),
          message: "Inquiry received.",
        }),
        { status: 200, headers }
      );
    }

    const validation = validateClaimPayload(body);
    if (!validation.valid || !validation.cleaned) {
      return new Response(JSON.stringify({ ok: false, error: validation.error }), {
        status: 400,
        headers,
      });
    }

    const referenceId = makeReferenceId();
    const record = {
      referenceId,
      timestamp: new Date().toISOString(),
      ...validation.cleaned,
    };

    const resendApiKey = typeof process !== "undefined" ? process.env?.RESEND_API_KEY : undefined;
    const toEmail =
      (typeof process !== "undefined" && process.env?.CLAIM_TO_EMAIL) || "hello@newmanual.ca";
    const fromEmail =
      (typeof process !== "undefined" && process.env?.RESEND_FROM_EMAIL) ||
      "homevisit.ai <inquiries@homevisit.ai>";

    const { subject, text } = buildEmailContent(record);

    console.log("HOMEVISIT_INQUIRY_ATTEMPT", JSON.stringify({ referenceId, inquiryType: record.inquiryType }));

    if (!resendApiKey) {
      console.error("CLAIM_EMAIL_NOT_CONFIGURED: RESEND_API_KEY is missing.");
      return new Response(
        JSON.stringify({
          ok: false,
          error:
            "Email delivery is temporarily unavailable. Please try again shortly or email hello@newmanual.ca directly.",
        }),
        { status: 502, headers }
      );
    }

    const delivery = await sendViaResend({
      apiKey: resendApiKey,
      from: fromEmail,
      to: toEmail,
      replyTo: record.contactEmail,
      subject,
      text,
    });

    if (!delivery.ok) {
      console.error("CLAIM_EMAIL_DELIVERY_FAILED", delivery.error);
      return new Response(
        JSON.stringify({
          ok: false,
          error:
            "We could not deliver your inquiry right now. Please try again or email hello@newmanual.ca directly.",
        }),
        { status: 502, headers }
      );
    }

    // Optional secondary webhook forwarding if configured
    const webhookUrl =
      typeof process !== "undefined" ? process.env?.CLAIM_WEBHOOK_URL : undefined;
    if (webhookUrl) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(record),
          signal: controller.signal,
        });
        clearTimeout(timer);
      } catch (webhookErr) {
        console.warn("CLAIM_WEBHOOK_FORWARD_FAILED", webhookErr);
      }
    }

    const confirmationMessage =
      record.inquiryType === "acquire_domain"
        ? `Thank you! Your acquisition inquiry (${referenceId}) has been sent. Greg will reply to ${record.contactEmail} by email.`
        : `Thank you! Your ${record.inquiryLabel.toLowerCase()} (${referenceId}) has been sent. Greg will reply to ${record.contactEmail} by email.`;

    return new Response(
      JSON.stringify({
        ok: true,
        referenceId,
        message: confirmationMessage,
      }),
      { status: 200, headers }
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: "Invalid request payload. Please try again." }),
      { status: 400, headers }
    );
  }
};

export const config: Config = {
  path: "/api/claim",
};
