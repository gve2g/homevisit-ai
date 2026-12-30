import { useState } from "react";
import { Building2, CheckCircle2, ShieldCheck, X } from "lucide-react";
import type { ClaimPayload, CountryCode, InquiryType } from "../types/provider";
import { getRegionsByCountry } from "../data/regions";
import { trackEvent } from "../utils/analytics";

interface AgencyFormFieldsProps {
  compact?: boolean;
  onClose?: () => void;
  navigate?: (to: string) => void;
}

export function AgencyFormFields({
  compact = false,
  onClose,
  navigate,
}: AgencyFormFieldsProps) {
  const [form, setForm] = useState<ClaimPayload>({
    inquiryType: "update_listing",
    companyName: "",
    contactName: "",
    contactEmail: "",
    phone: "",
    country: "US",
    stateProvince: "",
    city: "",
    website: "",
    ccnOrLicense: "",
    notes: "",
    noPhiConfirmed: false,
    companyFax: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const regions = getRegionsByCountry(form.country || "US");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.noPhiConfirmed) {
      setStatus({
        ok: false,
        message:
          "Please tick the confirmation box confirming that your submission contains no patient or protected health information (PHI).",
      });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    if (form.companyFax && form.companyFax.trim().length > 0) {
      setStatus({ ok: true, message: "Thank you. Your submission has been received." });
      setSubmitting(false);
      return;
    }

    try {
      const payload = new URLSearchParams({
        "form-name": "agency-update",
        companyFax: form.companyFax || "",
        inquiryType: form.inquiryType,
        companyName: (form.companyName || "").trim(),
        contactName: (form.contactName || "").trim(),
        contactEmail: (form.contactEmail || "").trim(),
        phone: (form.phone || "").trim(),
        country: form.country || "US",
        stateProvince: (form.stateProvince || "").trim(),
        city: (form.city || "").trim(),
        website: (form.website || "").trim(),
        ccnOrLicense: (form.ccnOrLicense || "").trim(),
        notes: (form.notes || "").trim(),
        noPhiConfirmed: "Yes",
      });

      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: payload.toString(),
      });

      if (res.ok) {
        trackEvent("Inquiry Submitted", { type: form.inquiryType });
        setStatus({
          ok: true,
          message: `Thank you! Your listing update request has been submitted. Greg will follow up at ${(form.contactEmail || "").trim()} if needed.`,
        });
        setForm({
          inquiryType: form.inquiryType,
          companyName: "",
          contactName: "",
          contactEmail: "",
          phone: "",
          country: form.country,
          stateProvince: "",
          city: "",
          website: "",
          ccnOrLicense: "",
          notes: "",
          noPhiConfirmed: false,
          companyFax: "",
        });
      } else {
        setStatus({
          ok: false,
          message: `Unable to submit request (HTTP ${res.status}). Please verify your details and try again.`,
        });
      }
    } catch {
      setStatus({
        ok: false,
        message: "Network error submitting form. Your details were kept below — please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      name="agency-update"
      method="POST"
      data-netlify="true"
      netlify-honeypot="companyFax"
      onSubmit={handleSubmit}
      className="space-y-3.5"
    >
      <input type="hidden" name="form-name" value="agency-update" />
      {/* Honeypot field hidden from human users */}
      <div className="hidden" aria-hidden="true">
        <label>
          Fax
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.companyFax}
            onChange={(e) => setForm({ ...form, companyFax: e.target.value })}
          />
        </label>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Inquiry Type</label>
        <select
          value={form.inquiryType}
          onChange={(e) => {
            const next = e.target.value as InquiryType;
            if (next === "Acquire homevisit.ai") {
              onClose?.();
              if (navigate) {
                navigate("/acquire");
              } else {
                window.location.href = "/acquire";
              }
              return;
            }
            setForm({
              ...form,
              inquiryType: next,
            });
          }}
          className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
        >
          <option value="update_listing">Request a Listing Correction or Removal</option>
          <option value="new_listing">Submit a Canadian Home Care Listing Update</option>
          <option value="Acquire homevisit.ai">Acquire homevisit.ai</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Agency / Business Name *
          </label>
          <input
            required
            placeholder="e.g. Harbor Home Health LLC"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Contact Name *
          </label>
          <input
            required
            placeholder="Full Name"
            value={form.contactName}
            onChange={(e) => setForm({ ...form, contactName: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Business Email *
          </label>
          <input
            required
            type="email"
            placeholder="admin@youragency.com"
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Agency Phone
          </label>
          <input
            type="tel"
            placeholder="(555) 234-5678"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
          <select
            value={form.country}
            onChange={(e) =>
              setForm({
                ...form,
                country: e.target.value as CountryCode,
                stateProvince: "",
              })
            }
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="US">United States</option>
            <option value="CA">Canada</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {form.country === "US" ? "State" : "Province / Territory"}
          </label>
          <select
            value={form.stateProvince}
            onChange={(e) => setForm({ ...form, stateProvince: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="">Select region</option>
            {regions.map((r) => (
              <option key={r.code} value={r.code}>
                {r.name} ({r.code})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
          <input
            placeholder="Primary City"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Website URL (optional)
          </label>
          <input
            placeholder="https://youragency.com"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {form.country === "US" ? "CMS CCN / State License #" : "Business / Accreditation #"}
          </label>
          <input
            placeholder="Optional"
            value={form.ccnOrLicense}
            onChange={(e) => setForm({ ...form, ccnOrLicense: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </div>

      {!compact && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Additional Details (Services, Coverage Area, or Correction Notes)
          </label>
          <textarea
            rows={3}
            placeholder="List key services or target regions. Do not include any patient details."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      )}

      <label className="flex items-start gap-2.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3 cursor-pointer">
        <input
          type="checkbox"
          required
          checked={Boolean(form.noPhiConfirmed)}
          onChange={(e) => setForm({ ...form, noPhiConfirmed: e.target.checked })}
          className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
        />
        <span>
          I confirm this submission contains <strong>no patient or protected health
          information (PHI)</strong> and is for directory data corrections or updates only.
        </span>
      </label>

      {status && (
        <div
          className={`text-xs p-3 rounded-xl border ${
            status.ok
              ? "bg-emerald-50 text-emerald-900 border-emerald-200"
              : "bg-rose-50 text-rose-900 border-rose-200"
          }`}
        >
          {status.message}
        </div>
      )}

      <div className="flex items-center justify-end gap-2 pt-2">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Close
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 text-sm font-semibold bg-teal-700 text-white rounded-xl hover:bg-teal-800 disabled:opacity-50 transition cursor-pointer"
        >
          {submitting ? "Submitting..." : "Submit Update Request"}
        </button>
      </div>
    </form>
  );
}

export function ClaimModal({
  open,
  onClose,
  navigate,
}: {
  open: boolean;
  onClose: () => void;
  navigate: (to: string) => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Corrections and Listing Updates"
    >
      <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Corrections &amp; Listing Updates</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Report outdated details or submit a Canadian directory correction. No paid placements are sold on this showcase site.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <AgencyFormFields compact onClose={onClose} navigate={navigate} />
      </div>
    </div>
  );
}

export function ForAgenciesView({ navigate }: { navigate: (to: string) => void }) {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <section className="bg-gradient-to-br from-slate-900 to-teal-950 text-white rounded-3xl p-8 sm:p-10">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-teal-200 bg-teal-900/60 border border-teal-700/60 px-3 py-1 rounded-full mb-4">
          <Building2 className="w-3.5 h-3.5" />
          <span>Directory Data Maintenance (US &amp; Canada)</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
          Corrections &amp; Listing Updates
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
          homevisit.ai is a showcase informational directory run by an independent domain owner.
          No paid or sponsored placements are offered. Use this page to flag outdated details or
          request a Canadian listing update.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left Details */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="font-bold text-slate-900 text-base">How Listings Work</h2>
            {[
              "US Medicare-certified agencies are synced from the public CMS Provider Data Catalog (dataset 6jpm-sxkc). Official corrections should be filed with CMS.",
              "Canadian provincial programs and private-pay providers are maintained in a static registry and checked periodically for dead links.",
              "This site does not sell sponsored placements, broker patient leads, or collect patient health information.",
              "Looking to acquire the homevisit.ai domain? Visit the Acquire page instead.",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="bg-teal-50/70 rounded-2xl border border-teal-200 p-5 text-xs text-teal-950 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-teal-900">
              <ShieldCheck className="w-4 h-4" />
              <span>Zero PHI Policy</span>
            </div>
            <p className="leading-relaxed text-teal-900/80">
              Do not submit patient names, health card numbers, or clinical details. Only public
              directory information (phone, address, website, service scope) is accepted.
            </p>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-6 sm:p-7">
          <h2 className="text-lg font-bold text-slate-900 mb-1">Submit a Correction or Update</h2>
          <p className="text-xs text-slate-500 mb-5">
            Report an incorrect phone number, closed location, broken website link, or Canadian
            provider update.
          </p>
          <AgencyFormFields navigate={navigate} />
        </div>
      </div>
    </main>
  );
}
