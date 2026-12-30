import { useRef, useState } from "react";
import { ArrowDown, CheckCircle2, ExternalLink, Mail, ShieldCheck, Tag } from "lucide-react";
import { trackEvent } from "../utils/analytics";

import { SALE_CONFIG } from "../config/sale";

export const AFTERNIC_LISTING_URL = SALE_CONFIG.listingUrl;
export const CONTACT_EMAIL = SALE_CONFIG.contactEmail;

export function AcquireView() {
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const [form, setForm] = useState({
    contactName: "",
    contactEmail: "",
    companyName: "",
    offerUsd: "",
    message: "",
    companyFax: "", // honeypot
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const scrollToForm = () => {
    const el = document.getElementById("acquire-inquiry");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setTimeout(() => nameInputRef.current?.focus(), 350);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    // Silent honeypot check
    if (form.companyFax.trim().length > 0) {
      setStatus({ ok: true, message: "Thank you. Your inquiry has been received." });
      setSubmitting(false);
      return;
    }

    try {
      const payload = new URLSearchParams({
        "form-name": "acquire-homevisit",
        companyFax: form.companyFax,
        contactName: form.contactName.trim(),
        contactEmail: form.contactEmail.trim(),
        companyName: form.companyName.trim(),
        offerUsd: form.offerUsd.trim(),
        message: form.message.trim(),
      });

      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: payload.toString(),
      });

      if (res.ok) {
        trackEvent("Inquiry Submitted", { type: "Acquire homevisit.ai" });
        setStatus({
          ok: true,
          message: `Thank you! Your acquisition inquiry has been received. Greg will reply to ${form.contactEmail.trim()} by email.`,
        });
        setForm({
          contactName: "",
          contactEmail: "",
          companyName: "",
          offerUsd: "",
          message: "",
          companyFax: "",
        });
      } else {
        setStatus({
          ok: false,
          message: `We could not send your inquiry right now (HTTP ${res.status}). Please try again or email ${CONTACT_EMAIL} directly.`,
        });
      }
    } catch {
      setStatus({
        ok: false,
        message: `Network error sending inquiry. Your message was kept below — please try again or email ${CONTACT_EMAIL} directly.`,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Hero Card */}
      <section className="bg-gradient-to-br from-slate-900 to-teal-950 text-white rounded-3xl p-8 sm:p-10">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-amber-200 bg-amber-900/40 border border-amber-500/40 px-3 py-1 rounded-full mb-4">
          <Tag className="w-3.5 h-3.5" />
          <span>Domain &amp; Directory Asset Available</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
          homevisit.ai is for sale
        </h1>

        <p className="text-slate-200 text-base sm:text-lg max-w-2xl leading-relaxed mb-5">
          This site is a showcase directory built to demonstrate one use for the domain, not an
          operating healthcare business. The name fits companies building home health visit
          software such as scheduling, visit verification, or clinical documentation.
        </p>

        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-200 mb-7">
          <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-2">
            <span className="text-slate-300 text-xs block">Buy Now</span>
            <span className="font-bold text-white text-base">{SALE_CONFIG.buyNowUsd} USD</span>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-2">
            <span className="text-slate-300 text-xs block">Minimum Offer</span>
            <span className="font-bold text-white text-base">{SALE_CONFIG.minOfferUsd} USD</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={AFTERNIC_LISTING_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("Afternic Click", { location: "acquire_hero" })}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-500 text-slate-950 font-semibold text-sm hover:bg-teal-400 transition"
          >
            <span>View the listing on Afternic</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={scrollToForm}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 text-white border border-white/25 font-semibold text-sm hover:bg-white/20 transition cursor-pointer"
          >
            <span>Send an inquiry</span>
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left Details Column */}
        <div className="lg:col-span-2 space-y-5">
          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900">What is included</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              The <strong>homevisit.ai</strong> domain name. The showcase site, its source code,
              and its compiled Canadian home care provider list can be included with the transfer
              or removed — whichever the buyer prefers. US agency records come from the public CMS
              Provider Data Catalog.
            </p>
            <ul className="space-y-2 pt-1 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>Exact-match .ai domain for home health and visit software</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>Optional React, TypeScript &amp; Netlify Functions showcase codebase</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>Optional compiled Canadian home care provider list across 13 provinces &amp; territories</span>
              </li>
            </ul>
            <p className="text-xs text-slate-500 pt-1">
              No claims are made regarding traffic, revenue, or active users.
            </p>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900">How to buy</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Buy or make an offer through the Afternic listing, or send an inquiry below. Greg
              will reply by email.
            </p>
            <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-sm">
              <Mail className="w-4 h-4 text-teal-700 shrink-0" />
              <span className="text-slate-500">Direct email:</span>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("DOMAIN INQUIRY: homevisit.ai")}`}
                className="font-semibold text-teal-700 hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </div>
          </section>

          <div className="bg-teal-50/70 rounded-2xl border border-teal-200 p-5 text-xs text-teal-950 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-teal-900">
              <ShieldCheck className="w-4 h-4" />
              <span>Secure Transfer</span>
            </div>
            <p className="leading-relaxed text-teal-900/80">
              Purchases can be completed via Afternic escrow/checkout or agreed directly with Greg
              by email.
            </p>
          </div>
        </div>

        {/* Right Inquiry Form */}
        <section
          id="acquire-inquiry"
          className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 scroll-mt-20"
        >
          <h2 className="text-lg font-bold text-slate-900 mb-1">Send an acquisition inquiry</h2>
          <p className="text-xs text-slate-500 mb-5">
            Inquiries are collected via Netlify Forms for Greg to review, or email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-teal-700 font-medium hover:underline">
              {CONTACT_EMAIL}
            </a>{" "}
            directly.
          </p>

          <form
            name="acquire-homevisit"
            method="POST"
            data-netlify="true"
            netlify-honeypot="companyFax"
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <input type="hidden" name="form-name" value="acquire-homevisit" />
            {/* Hidden honeypot */}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="acquire-name"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Name *
                </label>
                <input
                  id="acquire-name"
                  ref={nameInputRef}
                  required
                  placeholder="Your name"
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label
                  htmlFor="acquire-email"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Email *
                </label>
                <input
                  id="acquire-email"
                  required
                  type="email"
                  placeholder="you@company.com"
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="acquire-company"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Company (optional)
                </label>
                <input
                  id="acquire-company"
                  placeholder="Organization or buyer name"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label
                  htmlFor="acquire-offer"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Offer in USD (optional)
                </label>
                <input
                  id="acquire-offer"
                  inputMode="numeric"
                  placeholder="e.g. 15000"
                  value={form.offerUsd}
                  onChange={(e) => setForm({ ...form, offerUsd: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="acquire-message"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Message *
              </label>
              <textarea
                id="acquire-message"
                required
                rows={4}
                placeholder="Share your questions, timeline, or offer details..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            {status && (
              <div
                role="alert"
                className={`text-xs p-3.5 rounded-xl border ${
                  status.ok
                    ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                    : "bg-rose-50 text-rose-900 border-rose-200"
                }`}
              >
                {status.message}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <a
                href={AFTERNIC_LISTING_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("Afternic Click", { location: "acquire_form" })}
                className="text-xs font-medium text-teal-700 hover:underline inline-flex items-center gap-1"
              >
                Or view the listing on Afternic
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-semibold bg-teal-700 text-white rounded-xl hover:bg-teal-800 disabled:opacity-50 transition cursor-pointer"
              >
                {submitting ? "Sending..." : "Send an inquiry"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
