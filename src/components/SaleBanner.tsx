import { SALE_CONFIG } from "../config/sale";
import { trackEvent } from "../utils/analytics";

interface SaleBannerProps {
  navigate: (to: string) => void;
}

export function SaleBanner({ navigate }: SaleBannerProps) {
  return (
    <div className="no-print bg-slate-100 border-b border-slate-200 text-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-9 py-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs text-center">
        <span>
          <strong className="font-semibold text-slate-900">{SALE_CONFIG.domain} is for sale.</strong>{" "}
          This is a showcase directory, not a care provider.
        </span>
        <a
          href={SALE_CONFIG.listingUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("Afternic Click", { location: "top_bar" })}
          className="font-semibold text-teal-800 underline underline-offset-2 hover:text-teal-950"
        >
          See the listing
        </a>
        <span className="text-slate-400" aria-hidden="true">
          &middot;
        </span>
        <a
          href="/acquire"
          onClick={(e) => {
            e.preventDefault();
            navigate("/acquire");
          }}
          className="font-medium text-slate-700 underline underline-offset-2 hover:text-slate-950"
        >
          Acquire details
        </a>
      </div>
    </div>
  );
}
