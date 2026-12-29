import {
  ArrowRight,
  Check,
  ExternalLink,
  Globe,
  MapPin,
  Phone,
  Scale,
  Star,
} from "lucide-react";
import type { Provider } from "../types/provider";

interface ProviderCardProps {
  provider: Provider;
  isSaved: boolean;
  onToggleSave: (provider: Provider) => void;
  onViewDetails: (provider: Provider) => void;
}

export function getCertificationStyle(type: Provider["certification_type"]): string {
  switch (type) {
    case "Medicare-Certified":
      return "bg-sky-50 text-sky-800 border-sky-200";
    case "Provincial Health":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "Accredited Non-Profit":
      return "bg-indigo-50 text-indigo-800 border-indigo-200";
    case "Private-Pay":
      return "bg-amber-50 text-amber-800 border-amber-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function ProviderCard({
  provider: p,
  isSaved,
  onToggleSave,
  onViewDetails,
}: ProviderCardProps) {
  const hasStreetAddress = Boolean(p.street_address && p.street_address.trim());
  const mapsUrl = hasStreetAddress
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${p.name}, ${p.street_address}, ${p.city}, ${p.state_province} ${p.postal_code}`
      )}`
    : null;

  const timelyCare = p.cms_metrics?.timely_care_pct;

  return (
    <article
      className={`group bg-white rounded-2xl p-5 border transition flex flex-col justify-between ${
        p.is_sponsored
          ? "border-teal-300 ring-1 ring-teal-100 shadow-sm"
          : "border-slate-200 hover:border-slate-300 hover:shadow-md"
      }`}
    >
      <div>
        {/* Title & Sponsored Badge */}
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <a
            href={`/provider/${encodeURIComponent(p.provider_id)}`}
            onClick={(e) => {
              e.preventDefault();
              onViewDetails(p);
            }}
            className="font-semibold text-slate-900 text-base leading-snug group-hover:text-teal-800 transition"
          >
            {p.name}
          </a>
          {p.is_sponsored && (
            <span
              title="Flat-fee sponsored placement — independent of referrals or patient volume"
              className="shrink-0 text-[11px] font-semibold uppercase tracking-wide bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded-md"
            >
              Sponsored
            </span>
          )}
        </div>

        {/* Certification + CMS Rating Row */}
        <div className="flex flex-wrap items-center gap-2 mb-3.5 text-xs">
          <span
            className={`px-2.5 py-0.5 rounded-full border font-medium ${getCertificationStyle(
              p.certification_type
            )}`}
          >
            {p.certification_type}
          </span>

          {p.quality_rating !== null && (
            <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              {p.quality_rating.toFixed(1)} / 5 CMS
            </span>
          )}

          {timelyCare !== null && timelyCare !== undefined && (
            <span className="text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">
              {Math.round(timelyCare)}% Timely Care
            </span>
          )}

          {p.languages && p.languages.length > 0 && (
            <span className="inline-flex items-center gap-1 text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">
              <Globe className="w-3 h-3" />
              {p.languages.join(" / ")}
            </span>
          )}
        </div>

        {/* Location & Contact */}
        <div className="space-y-1.5 text-sm text-slate-600 mb-4">
          {hasStreetAddress ? (
            <>
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  {p.street_address}, {p.city}, {p.state_province}
                  {p.postal_code ? ` ${p.postal_code}` : ""}
                  {mapsUrl && (
                    <>
                      {" "}
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-teal-700 hover:underline whitespace-nowrap"
                      >
                        (Map)
                      </a>
                    </>
                  )}
                </span>
              </p>
              {p.coverage_area && (
                <p className="text-xs text-slate-500 pl-6">
                  Service area: {p.coverage_area}
                </p>
              )}
            </>
          ) : (
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>
                <span className="font-medium text-slate-700">Service area only</span>
                {p.coverage_area
                  ? ` — ${p.coverage_area}`
                  : ` — ${p.city}, ${p.state_province}`}
              </span>
            </p>
          )}

          {p.phone && (
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-slate-400 shrink-0" />
              <a
                href={`tel:${p.phone.replace(/[^\d+]/g, "")}`}
                className="font-medium text-slate-800 hover:text-teal-700 hover:underline"
              >
                {p.phone}
              </a>
              {p.toll_free_phone && (
                <span className="text-xs text-slate-500">
                  &middot; Toll-free:{" "}
                  <a
                    href={`tel:${p.toll_free_phone.replace(/[^\d+]/g, "")}`}
                    className="hover:underline"
                  >
                    {p.toll_free_phone}
                  </a>
                </span>
              )}
            </p>
          )}
        </div>

        {/* Services */}
        {p.services.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {p.services.map((s) => (
              <span
                key={s}
                className="text-xs bg-slate-50 border border-slate-200 text-slate-600 px-2.5 py-0.5 rounded-full"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Card Footer Actions */}
      <div className="pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onViewDetails(p)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
          >
            <span>View Full Profile</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <a
            href={p.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
          >
            <span>Official Source</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(p)}
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border transition cursor-pointer ${
            isSaved
              ? "bg-teal-50 text-teal-800 border-teal-300"
              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
          }`}
        >
          {isSaved ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Saved</span>
            </>
          ) : (
            <>
              <Scale className="w-3.5 h-3.5" />
              <span>Compare</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
