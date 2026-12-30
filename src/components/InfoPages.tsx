import { Database, RefreshCw, Scale, ShieldAlert, ShieldCheck } from "lucide-react";

export function AboutView({ navigate }: { navigate: (to: string) => void }) {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          About homevisit.ai &amp; Data Methodology
        </h1>
        <p className="text-slate-600 text-base leading-relaxed">
          homevisit.ai is a showcase North American directory built to demonstrate what the
          domain could be used for, making public home health agency records easier to search
          and compare across the United States and Canada.
        </p>
        <p className="text-sm text-slate-700 bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 leading-relaxed">
          This site is run by an independent domain owner — not a care provider, healthcare
          vendor, or publication owned by a company in the field.{" "}
          <button
            type="button"
            onClick={() => navigate("/acquire")}
            className="font-semibold text-teal-800 underline underline-offset-2 hover:text-teal-950 cursor-pointer"
          >
            The domain is for sale.
          </button>
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2.5">
          <Database className="w-6 h-6 text-teal-700" />
          <h2 className="font-bold text-slate-900">United States Data Source</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            US listings are queried live from the public{" "}
            <strong>CMS Provider Data Catalog</strong> (Home Health Care Agencies dataset{" "}
            <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">6jpm-sxkc</code>),
            refreshed quarterly by the Centers for Medicare &amp; Medicaid Services. Clinical
            quality star ratings and outcome percentages reflect CMS&apos;s published records.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2.5">
          <RefreshCw className="w-6 h-6 text-emerald-700" />
          <h2 className="font-bold text-slate-900">Canadian Coverage</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Canadian listings index official provincial and territorial public home care intake
            programs across all 10 provinces and 3 territories alongside accredited non-profit and
            private-pay home care organizations, validated and deduplicated via automated schema
            checks.
          </p>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-teal-700" />
          <h2 className="text-lg font-bold text-slate-900">Neutral Ordering &amp; Showcase Scope</h2>
        </div>
        <ul className="space-y-2 text-sm text-slate-600 list-disc pl-5 leading-relaxed">
          <li>
            <strong>Organic Listings:</strong> Ordered neutrally (alphabetically, by city, or by
            public CMS star rating when selected by the user). Quality scores are never altered
            or sold.
          </li>
          <li>
            <strong>No Paid Placements:</strong> Because this site operates as a showcase for the
            domain rather than an active commercial directory, paid or sponsored listings are not
            sold.
          </li>
          <li>
            <strong>Zero Patient Data:</strong> Users can search, view profiles, and compare
            agencies without creating an account or entering any health information.
          </li>
        </ul>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => navigate("/legal")}
            className="text-sm font-semibold text-teal-700 hover:underline cursor-pointer"
          >
            Read Full Legal Disclaimers &amp; Privacy Policy &rarr;
          </button>
        </div>
      </section>
    </main>
  );
}

export function LegalView() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Legal Disclaimers, Privacy Policy &amp; Terms of Use
        </h1>
        <p className="text-xs text-slate-500">Effective Date: 2026 &middot; Applies to US &amp; Canadian Users</p>
      </section>

      <section className="bg-amber-50 border border-amber-200 rounded-2xl p-6 space-y-2">
        <div className="flex items-center gap-2 font-bold text-amber-900">
          <ShieldAlert className="w-5 h-5" />
          <h2>Non-Affiliation &amp; Non-Endorsement Disclaimer</h2>
        </div>
        <p className="text-sm text-amber-950/90 leading-relaxed">
          homevisit.ai is an independent informational directory. We are not affiliated with,
          endorsed by, or acting on behalf of the U.S. Department of Health and Human Services
          (HHS), the Centers for Medicare &amp; Medicaid Services (CMS), Medicare (42 U.S.C. &sect;
          1320b-10), Health Canada, or any Canadian provincial or territorial health authority.
          Listing of any provider does not constitute an endorsement, recommendation, medical
          referral, or guarantee of licensing or care quality.
        </p>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-4 text-sm text-slate-600 leading-relaxed">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
          <ShieldCheck className="w-5 h-5 text-teal-700" />
          <h2>Privacy Policy (Zero PHI Collection)</h2>
        </div>
        <p>
          <strong>No Protected Health Information (PHI):</strong> homevisit.ai does not request,
          collect, store, or process personal health information or medical records. Do not submit
          patient names, diagnoses, Medicare/health card numbers, or medical histories through any
          form on this website.
        </p>
        <p>
          <strong>Local Browser Storage:</strong> When you save agencies to your Compare shortlist,
          that list is stored solely in your own browser&apos;s <code>localStorage</code> and is
          never transmitted to our servers.
        </p>
        <p>
          <strong>Analytics:</strong> We use{" "}
          <strong>Plausible Analytics</strong>, a privacy-friendly, cookie-free analytics service,
          to measure aggregate pageviews (including visits to <code>/acquire</code>), outbound
          clicks to the domain listing, and form submission counts. Plausible does not use cookies,
          cross-site tracking, or collect personally identifiable information.
        </p>
        <p>
          <strong>Listing Update &amp; Acquisition Inquiries:</strong> Information voluntarily
          submitted through the Listing Updates form (business name, contact name, email, phone,
          and website) or the <code>/acquire</code> domain inquiry form (name, email, optional
          company, optional offer amount, and message) is collected via Netlify Forms solely so
          the domain owner can review and respond to your correction or acquisition inquiry. We
          do not sell or broker submitted inquiry details.
        </p>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-3 text-sm text-slate-600 leading-relaxed">
        <h2 className="text-base font-bold text-slate-900">Terms of Use &amp; Accuracy</h2>
        <p>
          Directory records are compiled from public government datasets and agency-supplied
          information and are provided &ldquo;as is&rdquo; without warranties of completeness or
          real-time availability. Phone numbers, service areas, insurance participation, and
          licensing status can change without notice. Always confirm details directly with the
          agency and consult qualified healthcare professionals for medical decisions.
        </p>
        <p>
          <strong>Emergency Notice:</strong> If you or someone you care for is experiencing a medical
          emergency, call <strong>911</strong> immediately.
        </p>
      </section>
    </main>
  );
}
