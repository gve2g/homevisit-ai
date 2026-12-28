import type { Config, Context } from "@netlify/functions";
import type { ClaimPayload } from "../../src/types/provider";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizeText(val: unknown, maxLen = 200): string {
  return String(val ?? "")
    .replace(/[\r\n\t]+/g, " ")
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

export function validateClaimPayload(raw: Partial<ClaimPayload>): {
  valid: boolean;
  error?: string;
  cleaned?: Omit<ClaimPayload, "companyFax">;
} {
  const companyName = sanitizeText(raw.companyName, 140);
  const contactName = sanitizeText(raw.contactName || "Agency Representative", 100);
  const contactEmail = sanitizeText(raw.contactEmail, 140).toLowerCase();
  const phone = sanitizeText(raw.phone, 40);
  const country = raw.country === "CA" ? "CA" : "US";
  const stateProvince = sanitizeText(raw.stateProvince, 40).toUpperCase();
  const city = sanitizeText(raw.city, 80);
  const websiteRaw = sanitizeText(raw.website, 200);
  const ccnOrLicense = sanitizeText(raw.ccnOrLicense, 60);
  const notes = sanitizeText(raw.notes, 600);
  const inquiryType =
    raw.inquiryType === "new_listing" || raw.inquiryType === "update_listing"
      ? raw.inquiryType
      : "featured_placement";
  const services = Array.isArray(raw.services)
    ? raw.services.map((s) => sanitizeText(s, 50)).filter(Boolean).slice(0, 12)
    : [];

  if (!companyName || companyName.length < 2) {
    return { valid: false, error: "Please enter a valid agency or organization name." };
  }
  if (!contactEmail || !EMAIL_RE.test(contactEmail)) {
    return { valid: false, error: "Please enter a valid business email address." };
  }
  if (raw.noPhiConfirmed === false) {
    return {
      valid: false,
      error: "Please confirm that your submission contains no patient or protected health information (PHI).",
    };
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
      companyName,
      contactName,
      contactEmail,
      phone,
      country,
      stateProvince,
      city,
      website,
      ccnOrLicense,
      services,
      notes,
      noPhiConfirmed: true,
    },
  };
}

export default async (req: Request, _context: Context) => {
  const headers = { "Content-Type": "application/json; charset=utf-8" };

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers,
    });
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
      return new Response(JSON.stringify({ error: validation.error }), {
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

    // Structured log visible in Netlify Function Logs
    console.log("HOMEVISIT_AGENCY_INQUIRY", JSON.stringify(record));

    // Optional webhook forwarding (Slack / Airtable / Zapier / CRM) via Netlify env var
    const webhookUrl =
      typeof process !== "undefined" ? process.env?.CLAIM_WEBHOOK_URL : undefined;
    if (webhookUrl) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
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

    const actionLabel =
      validation.cleaned.inquiryType === "new_listing"
        ? "directory listing submission"
        : validation.cleaned.inquiryType === "update_listing"
          ? "listing update request"
          : "flat-fee featured placement inquiry";

    return new Response(
      JSON.stringify({
        ok: true,
        referenceId,
        message: `Thank you! Your ${actionLabel} (${referenceId}) has been received. We will respond to ${validation.cleaned.contactEmail} within 2 business days.`,
      }),
      { status: 200, headers }
    );
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid request payload. Please try again." }),
      { status: 400, headers }
    );
  }
};

export const config: Config = {
  path: "/api/claim",
};
