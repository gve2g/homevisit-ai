import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Globe,
  MapPin,
  Phone,
  Printer,
  Scale,
  Share2,
  ShieldCheck,
  Star,
} from "lucide-react";
import type { Provider } from "../types/provider";
import { getRegionInfo } from "../data/regions";
import { buildDirectoryPath } from "../hooks/useRoute";
import { getCertificationStyle } from "./ProviderCard";

interface ProviderDetailViewProps {
  providerId: string;
  initialProvider?: Provider | null;
  navigate: (to: string) => void;
  isSaved: boolean;
  onToggleSave: (provider: Provider) => void;
}

const FAMILY_QUESTIONS = [
  "Are you licensed, bonded, and insured in this state or province, and do you run background checks on all visiting clinicians/aides?",
  "Do you currently have availability in my ZIP/postal code, and how soon can an initial in-home assessment begin?",
  "What is covered by Medicare / provincial health insurance versus billed privately, and can you provide a written fee schedule?",
  "Will my family have a dedicated care coordinator, and who do we call after hours or on weekends if a caregiver is delayed?",
  "How do you coordinate care plans with our primary care physician or hospital discharge team?",
];

function MetricBar({ label, value }: { label: string; value: number | null }) {
  if (value === null) return null;
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-700 font-medium">{label}</span>
        <span className="font-semibold text-slate-900">{clamped.toFixed(1)}%</span>
      </div>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-teal-600 transition-all"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

function BenchmarkPill({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  const isBetter = value.toLowerCase().includes("better");
  const isWorse = value.toLowerCase().includes("worse");
  const tone = isBetter
    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
    : isWorse
      ? "bg-rose-50 text-rose-800 border-rose-200"
      : "bg-slate-50 text-slate-700 border-slate-200";
  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-0 text-xs">
      <span className="text-slate-600">{label}</span>
      <span className={`px-2.5 py-0.5 rounded-full border font-medium ${tone}`}>{value}</span>
    </div>
  );
}

export function ProviderDetailView({
  providerId,
  initialProvider,
  navigate,
  isSaved,
  onToggleSave,
}: ProviderDetailViewProps) {
  const [provider, setProvider] = useState<Provider | null>(
    initialProvider && initialProvider.provider_id === providerId ? initialProvider : null
  );
  const [loading, setLoading] = useState(!provider);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [checkedQuestions, setCheckedQuestions] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (initialProvider && initialProvider.provider_id === providerId) {
      setProvider(initialProvider);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    async function loadProvider() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/providers?id=${encodeURIComponent(providerId)}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok || !data.provider) {
          throw new Error(data.error || "Provider not found.");
        }
        setProvider(data.provider);
        document.title = `${data.provider.name} (${data.provider.city}, ${data.provider.state_province}) | homevisit.ai`;
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Could not load provider profile.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadProvider();
    return () => controller.abort();
  }, [providerId, initialProvider]);

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 animate-pulse space-y-4">
          <div className="h-4 bg-slate-100 rounded w-40" />
          <div className="h-8 bg-slate-200 rounded w-2/3" />
          <div className="h-4 bg-slate-100 rounded w-1/2" />
          <div className="h-32 bg-slate-50 rounded-xl" />
        </div>
      </main>
    );
  }

  if (error || !provider) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Provider Not Found</h1>
        <p className="text-sm text-slate-600 mb-6">
          {error || "We could not locate this provider record in the US CMS or Canadian registry."}
        </p>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Directory
        </button>
      </main>
    );
  }

  const regionInfo = getRegionInfo(provider.country, provider.state_province);
  const hasStreetAddress = Boolean(provider.street_address && provider.street_address.trim());
  const mapsUrl = hasStreetAddress
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${provider.name}, ${provider.street_address}, ${provider.city}, ${provider.state_province} ${provider.postal_code}`
      )}`
    : null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const m = provider.cms_metrics;
  const hasCmsMetrics =
    m &&
    (m.timely_care_pct !== null ||
      m.walking_improved_pct !== null ||
      m.bathing_improved_pct !== null ||
      m.breathing_improved_pct !== null ||
      m.medication_mgmt_pct !== null ||
      m.discharge_to_community ||
      m.preventable_hospitalizations);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 no-print">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <button
            type="button"
            onClick={() => navigate(buildDirectoryPath(provider.country, provider.state_province))}
            className="inline-flex items-center gap-1.5 text-teal-700 font-semibold hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to {regionInfo?.name || provider.state_province}
          </button>
          <span>/</span>
          <span>{provider.country === "US" ? "United States" : "Canada"}</span>
          <span>/</span>
          <span className="text-slate-700 font-medium truncate max-w-[200px] sm:max-w-xs">
            {provider.name}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            {copied ? "Link Copied" : "Share"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={() => onToggleSave(provider)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
              isSaved
                ? "bg-teal-50 text-teal-800 border-teal-300"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {isSaved ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
            {isSaved ? "In Compare List" : "Add to Compare"}
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Primary Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${getCertificationStyle(
                  provider.certification_type
                )}`}
              >
                {provider.certification_type}
              </span>
              {provider.is_sponsored && (
                <span className="text-xs font-semibold uppercase tracking-wide bg-teal-50 text-teal-800 border border-teal-200 px-2.5 py-0.5 rounded-full">
                  Sponsored Placement
                </span>
              )}
              <span className="text-xs text-slate-400 font-mono">{provider.provider_id}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight mb-4">
              {provider.name}
            </h1>

            {provider.quality_rating !== null && (
              <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-xl mb-5">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(provider.quality_rating!)
                          ? "fill-amber-400 text-amber-500"
                          : "text-amber-200"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-amber-900">
                  {provider.quality_rating.toFixed(1)} out of 5
                </span>
                <span className="text-xs text-amber-800">CMS Quality of Patient Care</span>
              </div>
            )}

            {provider.notes && (
              <p className="text-sm text-slate-600 leading-relaxed mb-5 bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                {provider.notes}
              </p>
            )}

            {/* Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
              {provider.ownership_type && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50">
                  <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-slate-400">
                      Ownership / Structure
                    </div>
                    <div className="font-medium text-slate-800">{provider.ownership_type}</div>
                  </div>
                </div>
              )}

              {provider.certification_date && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50">
                  <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-slate-400">
                      Medicare Certified Since
                    </div>
                    <div className="font-medium text-slate-800">{provider.certification_date}</div>
                  </div>
                </div>
              )}

              {provider.coverage_area && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-slate-400">
                      Service Coverage Area
                    </div>
                    <div className="font-medium text-slate-800">{provider.coverage_area}</div>
                  </div>
                </div>
              )}

              {provider.languages && provider.languages.length > 0 && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50">
                  <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-slate-400">
                      Languages
                    </div>
                    <div className="font-medium text-slate-800">
                      {provider.languages.join(", ")}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Services */}
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-slate-900 mb-2.5">
                Reported Services Offered
              </h2>
              <div className="flex flex-wrap gap-2">
                {provider.services.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1.5 text-xs font-medium bg-teal-50/70 text-teal-900 border border-teal-200 px-3 py-1 rounded-full"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* US CMS Clinical Quality Outcomes */}
          {provider.country === "US" && hasCmsMetrics && m && (
            <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    CMS Clinical Quality &amp; Outcome Measures
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Public Medicare home health performance indicators reported by CMS (data.cms.gov).
                  </p>
                </div>
                <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <MetricBar label="Timely Initiation of Care" value={m.timely_care_pct} />
                <MetricBar label="Improved Walking / Mobility" value={m.walking_improved_pct} />
                <MetricBar
                  label="Improved Getting In & Out of Bed"
                  value={m.bed_transfer_improved_pct}
                />
                <MetricBar label="Improved Bathing Independence" value={m.bathing_improved_pct} />
                <MetricBar label="Improved Breathing" value={m.breathing_improved_pct} />
                <MetricBar label="Improved Medication Management" value={m.medication_mgmt_pct} />
              </div>

              {(m.discharge_to_community ||
                m.preventable_readmissions ||
                m.preventable_hospitalizations) && (
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    National Rate Benchmarks
                  </h3>
                  <BenchmarkPill
                    label="Discharge to Community"
                    value={m.discharge_to_community}
                  />
                  <BenchmarkPill
                    label="Potentially Preventable Hospitalizations"
                    value={m.preventable_hospitalizations}
                  />
                  <BenchmarkPill
                    label="Potentially Preventable Readmissions"
                    value={m.preventable_readmissions}
                  />
                </div>
              )}
            </section>
          )}

          {/* Interactive Family Call Checklist */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7">
            <div className="flex items-center gap-2 mb-2">
              <ClipboardCheck className="w-5 h-5 text-teal-700" />
              <h2 className="text-lg font-bold text-slate-900">
                Questions to Ask When Calling This Agency
              </h2>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Check off questions as you speak with the intake coordinator, or print this profile.
            </p>
            <ul className="space-y-2.5">
              {FAMILY_QUESTIONS.map((q, idx) => (
                <li key={idx}>
                  <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200/80 hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(checkedQuestions[idx])}
                      onChange={() =>
                        setCheckedQuestions((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className="mt-1 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                    />
                    <span
                      className={`text-sm leading-relaxed ${
                        checkedQuestions[idx] ? "line-through text-slate-400" : "text-slate-700"
                      }`}
                    >
                      {q}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Sticky Contact Sidebar */}
        <aside className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-20 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Contact &amp; Official Registry
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  {hasStreetAddress ? (
                    <>
                      <div className="font-medium text-slate-900">{provider.street_address}</div>
                      <div className="text-slate-600">
                        {provider.city}, {provider.state_province}
                        {provider.postal_code ? ` ${provider.postal_code}` : ""}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="font-medium text-slate-900">Service area only</div>
                      <div className="text-slate-600">
                        {provider.coverage_area || `${provider.city}, ${provider.state_province}`}
                      </div>
                    </>
                  )}
                  <div className="text-xs text-slate-400">
                    {provider.country === "US" ? "United States" : "Canada"}
                  </div>
                </div>
              </div>

              {provider.phone && (
                <a
                  href={`tel:${provider.phone.replace(/[^\d+]/g, "")}`}
                  className="w-full inline-flex items-center justify-center gap-2 bg-teal-700 text-white font-semibold text-sm px-4 py-3 rounded-xl hover:bg-teal-800 transition"
                >
                  <Phone className="w-4 h-4" />
                  Call {provider.phone}
                </a>
              )}

              {provider.toll_free_phone && (
                <a
                  href={`tel:${provider.toll_free_phone.replace(/[^\d+]/g, "")}`}
                  className="w-full inline-flex items-center justify-center gap-2 bg-teal-50 text-teal-900 border border-teal-200 font-semibold text-sm px-4 py-2.5 rounded-xl hover:bg-teal-100 transition"
                >
                  <Phone className="w-4 h-4" />
                  Toll-Free: {provider.toll_free_phone}
                </a>
              )}

              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 border border-slate-200 text-slate-700 font-medium text-sm px-4 py-2.5 rounded-xl hover:bg-slate-50 transition"
                >
                  <MapPin className="w-4 h-4" />
                  Directions on Google Maps
                </a>
              )}

              <a
                href={provider.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 border border-slate-200 text-slate-700 font-medium text-sm px-4 py-2.5 rounded-xl hover:bg-slate-50 transition"
              >
                <ExternalLink className="w-4 h-4" />
                {provider.country === "US"
                  ? "Verify on Medicare.gov"
                  : "Visit Official Website / Registry"}
              </a>
            </div>

            <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
              <strong className="text-slate-700 block mb-1">Independent Directory Notice</strong>
              homevisit.ai is not affiliated with this agency. Always verify active licensing,
              service availability, and insurance coverage directly with the provider.
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
