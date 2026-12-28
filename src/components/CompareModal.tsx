import { ExternalLink, Phone, Printer, Star, Trash2, X } from "lucide-react";
import type { Provider } from "../types/provider";

interface CompareModalProps {
  open: boolean;
  providers: Provider[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onSelectProvider: (provider: Provider) => void;
}

export function CompareModal({
  open,
  providers,
  onClose,
  onRemove,
  onClearAll,
  onSelectProvider,
}: CompareModalProps) {
  if (!open) return null;

  const allServices = Array.from(
    new Set(providers.flatMap((p) => p.services))
  ).sort((a, b) => a.localeCompare(b));

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Compare Home Care Agencies"
    >
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[88vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Side-by-Side Agency Comparison ({providers.length}/4)
            </h2>
            <p className="text-xs text-slate-500">
              Compare certification, CMS ratings, clinical metrics, and services before calling.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {providers.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={onClearAll}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear All
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close comparison"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-auto flex-1">
          {providers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-base font-semibold text-slate-800 mb-1">
                No agencies saved for comparison yet
              </p>
              <p className="text-sm text-slate-500">
                Click the <strong>Compare</strong> button on up to 4 US or Canadian providers in
                the directory to review them side-by-side here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="py-3 pr-4 text-xs uppercase tracking-wider text-slate-400 w-44">
                      Attribute
                    </th>
                    {providers.map((p) => (
                      <th key={p.provider_id} className="py-3 px-3 align-top min-w-[200px]">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectProvider(p);
                            }}
                            className="font-bold text-slate-900 hover:text-teal-700 text-left leading-snug cursor-pointer"
                          >
                            {p.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemove(p.provider_id)}
                            aria-label={`Remove ${p.name}`}
                            className="p-1 text-slate-400 hover:text-rose-600 shrink-0 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="text-xs font-normal text-slate-500 mt-1">
                          {p.city}, {p.state_province} ({p.country})
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-600">Certification</td>
                    {providers.map((p) => (
                      <td key={p.provider_id} className="py-3 px-3 font-medium text-slate-800">
                        {p.certification_type}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-600">CMS Star Rating</td>
                    {providers.map((p) => (
                      <td key={p.provider_id} className="py-3 px-3">
                        {p.quality_rating !== null ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                            {p.quality_rating.toFixed(1)} / 5
                          </span>
                        ) : (
                          <span className="text-slate-400">N/A</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-600">Timely Care Start</td>
                    {providers.map((p) => (
                      <td key={p.provider_id} className="py-3 px-3 text-slate-700">
                        {p.cms_metrics?.timely_care_pct !== null &&
                        p.cms_metrics?.timely_care_pct !== undefined
                          ? `${p.cms_metrics.timely_care_pct.toFixed(1)}%`
                          : "—"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-600">Phone</td>
                    {providers.map((p) => (
                      <td key={p.provider_id} className="py-3 px-3">
                        {p.phone ? (
                          <a
                            href={`tel:${p.phone.replace(/[^\d+]/g, "")}`}
                            className="inline-flex items-center gap-1 text-teal-700 font-medium hover:underline"
                          >
                            <Phone className="w-3 h-3" />
                            {p.phone}
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-600">Address</td>
                    {providers.map((p) => (
                      <td key={p.provider_id} className="py-3 px-3 text-slate-600">
                        {p.street_address}, {p.city}, {p.state_province} {p.postal_code}
                      </td>
                    ))}
                  </tr>
                  {allServices.map((svc) => (
                    <tr key={svc}>
                      <td className="py-2.5 pr-4 text-slate-600">{svc}</td>
                      {providers.map((p) => (
                        <td key={p.provider_id} className="py-2.5 px-3">
                          {p.services.includes(svc) ? (
                            <span className="text-emerald-700 font-semibold">Yes</span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-600">Official Source</td>
                    {providers.map((p) => (
                      <td key={p.provider_id} className="py-3 px-3">
                        <a
                          href={p.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-teal-700 hover:underline font-medium"
                        >
                          View Registry <ExternalLink className="w-3 h-3" />
                        </a>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
