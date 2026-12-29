import { ArrowRight } from "lucide-react";

interface SaleBannerProps {
  navigate: (to: string) => void;
}

export function SaleBanner({ navigate }: SaleBannerProps) {
  return (
    <div className="no-print bg-amber-50 border-b border-amber-200/90 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs sm:text-sm text-center">
        <span className="font-medium text-slate-800">homevisit.ai is for sale.</span>
        <a
          href="/acquire"
          onClick={(e) => {
            e.preventDefault();
            navigate("/acquire");
          }}
          className="inline-flex items-center gap-1 font-semibold text-teal-800 underline underline-offset-2 hover:text-teal-950"
        >
          <span>See details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
