import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Globe,
  ShieldCheck,
  Star,
} from "lucide-react";

interface GuidesViewProps {
  navigate: (to: string) => void;
}

export function GuidesView({ navigate }: GuidesViewProps) {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Header */}
      <section className="bg-gradient-to-br from-slate-900 to-teal-950 text-white rounded-3xl p-8 sm:p-10">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-teal-200 bg-teal-900/60 border border-teal-700/60 px-3 py-1 rounded-full mb-4">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Neutral Family Care Navigation</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
          US &amp; Canada Home Health Care Guides
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
          Understanding how publicly funded home health care works in the United States and Canada
          helps families ask the right questions, compare quality metrics objectively, and avoid
          unexpected out-of-pocket costs.
        </p>
      </section>

      {/* US vs Canada Side-by-Side Overview */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* US Guide */}
        <article className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider bg-sky-50 text-sky-800 border border-sky-200 px-2.5 py-1 rounded-full">
              United States
            </span>
            <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Navigating Medicare Home Health Care
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Original Medicare (Part A &amp; Part B) covers intermittent skilled home health care at
            $0 coinsurance for qualifying homebound beneficiaries when ordered by a physician or
            allowed practitioner and delivered by a <strong>Medicare-certified agency</strong>.
          </p>
          <ul className="space-y-2 text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span>
                <strong>Covered clinical services:</strong> Skilled nursing, physical therapy,
                occupational therapy, speech-language pathology, medical social services, and
                part-time home health aide support alongside skilled care.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span>
                <strong>Not covered by Original Medicare:</strong> 24-hour care, meal delivery, or
                custodial personal care alone (often funded via Medicaid HCBS waivers, VA benefits,
                long-term care insurance, or private pay).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span>
                <strong>Understanding CMS 5-Star Ratings:</strong> CMS scores agencies from 1 to 5
                stars (3 = national average) using timely care initiation, mobility/breathing/bathing
                improvements, and preventable hospitalizations.
              </span>
            </li>
          </ul>
          <button
            type="button"
            onClick={() => navigate("/us")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900 pt-2 cursor-pointer"
          >
            Search 12,400+ US Medicare Agencies <ArrowRight className="w-4 h-4" />
          </button>
        </article>

        {/* Canada Guide */}
        <article className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-full">
              Canada
            </span>
            <Globe className="w-5 h-5 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Provincial Public Home Care vs. Private-Pay
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            In Canada, home care is administered at the provincial and territorial level. Anyone —
            including a patient or family member — can self-refer for a public care coordinator
            assessment without waiting for a hospital stay.
          </p>
          <ul className="space-y-2 text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Regional Public Intake:</strong> Call{" "}
                <strong>Ontario Health atHome</strong> (1-833-515-1234),{" "}
                <strong>BC regional health authorities / 811</strong>,{" "}
                <strong>Alberta Health Services</strong>, <strong>Quebec CLSC / 811</strong>, or
                your province&apos;s health authority.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Blending Public &amp; Private Care:</strong> Many families combine publicly
                funded nursing or PSW visits with accredited private-pay agencies for extra
                companionship, overnight dementia care, or post-surgery recovery.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Tax Credits &amp; Self-Managed Funding:</strong> Eligible families may claim
                the federal Medical Expense Tax Credit or Canada Caregiver Credit, and several
                provinces offer self-managed home care funding options.
              </span>
            </li>
          </ul>
          <button
            type="button"
            onClick={() => navigate("/ca")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900 pt-2 cursor-pointer"
          >
            Browse All 13 Canadian Provinces &amp; Territories <ArrowRight className="w-4 h-4" />
          </button>
        </article>
      </section>

      {/* 8-Point Agency Evaluation Checklist */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <div className="flex items-center gap-2.5 mb-2">
          <ClipboardList className="w-5 h-5 text-teal-700" />
          <h2 className="text-xl font-bold text-slate-900">
            8-Point Home Care Agency Vetting Checklist
          </h2>
        </div>
        <p className="text-sm text-slate-500 mb-6">
          Before signing a service agreement in either the US or Canada, confirm these fundamentals
          directly with the agency.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {[
            [
              "1. Active Licensing & Certification",
              "Verify state health department licensure and Medicare certification (US) or provincial accreditation (Canada).",
            ],
            [
              "2. Caregiver Screening & Training",
              "Confirm criminal background checks, vulnerable sector screening (Canada), RN/LPN/PSW credentials, and dementia training.",
            ],
            [
              "3. Bonding, Liability & Workers' Comp",
              "Ensure workers are employees (not uninsured independent contractors) covered by liability insurance and workers' compensation.",
            ],
            [
              "4. Written Care Plan & Supervision",
              "Ask how often a Registered Nurse or supervisor reviews the care plan and updates your family or physician.",
            ],
            [
              "5. Transparent Pricing & Minimum Hours",
              "Request a written schedule covering hourly rates, minimum visit lengths, holiday/weekend differentials, and cancellation rules.",
            ],
            [
              "6. Continuity & Backup Staffing",
              "Ask how the agency keeps the same primary caregiver assigned and handles last-minute illness or weather cancellations.",
            ],
            [
              "7. 24/7 On-Call Clinical Support",
              "Verify whether a live nurse or coordinator answers after-hours calls for urgent changes in condition.",
            ],
            [
              "8. Patient Rights & Complaint Process",
              "Request a copy of the Patient Bill of Rights and state/provincial ombudsman contact information.",
            ],
          ].map(([title, desc]) => (
            <div key={title} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <h3 className="font-semibold text-slate-900 mb-1">{title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-2 text-xs text-slate-500 pt-4 border-t border-slate-100">
          <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
          <span>
            Informational resource only — not medical, legal, or financial advice. Consult your
            physician, Medicare/provincial health plan, or tax advisor for individual guidance.
          </span>
        </div>
      </section>
    </main>
  );
}
