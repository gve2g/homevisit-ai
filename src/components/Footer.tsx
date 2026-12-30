import { ShieldAlert } from "lucide-react";
import { POPULAR_CA_PROVINCES, POPULAR_US_STATES, getRegionInfo } from "../data/regions";

interface FooterProps {
  navigate: (to: string) => void;
}

export function Footer({ navigate }: FooterProps) {
  const linkClick = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(to);
  };

  return (
    <footer className="bg-slate-900 text-slate-300 text-sm mt-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          {/* Brand Column */}
          <div className="space-y-3">
            <div className="text-lg font-bold tracking-tight text-white">
              homevisit<span className="text-teal-400">.ai</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              This site is a showcase built to show what homevisit.ai could be used for.{" "}
              <a
                href="/acquire"
                onClick={linkClick("/acquire")}
                className="text-amber-300 hover:text-amber-200 underline underline-offset-2 font-medium"
              >
                The domain is for sale.
              </a>
            </p>
            <p className="text-xs text-slate-500">
              Informational directory &middot; No patient data collected
            </p>
          </div>

          {/* US Regions */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              United States
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              {POPULAR_US_STATES.slice(0, 10).map((code) => {
                const info = getRegionInfo("US", code);
                return (
                  <li key={code}>
                    <a
                      href={`/us/${code}`}
                      onClick={linkClick(`/us/${code}`)}
                      className="text-slate-300 hover:text-teal-300 transition"
                    >
                      {info?.name || code}
                    </a>
                  </li>
                );
              })}
              <li className="col-span-2 pt-1">
                <a
                  href="/us"
                  onClick={linkClick("/us")}
                  className="text-teal-400 hover:text-teal-300 font-medium"
                >
                  All 50 States &amp; DC &rarr;
                </a>
              </li>
            </ul>
          </div>

          {/* Canada Regions */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Canada
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              {POPULAR_CA_PROVINCES.map((code) => {
                const info = getRegionInfo("CA", code);
                return (
                  <li key={code}>
                    <a
                      href={`/ca/${code}`}
                      onClick={linkClick(`/ca/${code}`)}
                      className="text-slate-300 hover:text-teal-300 transition"
                    >
                      {info?.name || code}
                    </a>
                  </li>
                );
              })}
              <li className="col-span-2 pt-1">
                <a
                  href="/ca"
                  onClick={linkClick("/ca")}
                  className="text-teal-400 hover:text-teal-300 font-medium"
                >
                  All Provinces &amp; Territories &rarr;
                </a>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Resources &amp; Legal
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="/acquire"
                  onClick={linkClick("/acquire")}
                  className="text-amber-300 hover:text-amber-200 font-medium transition"
                >
                  homevisit.ai is for sale &mdash; See details
                </a>
              </li>
              <li>
                <a
                  href="/guides"
                  onClick={linkClick("/guides")}
                  className="text-slate-300 hover:text-teal-300 transition"
                >
                  US &amp; Canada Home Care Guides
                </a>
              </li>
              <li>
                <a
                  href="/for-agencies"
                  onClick={linkClick("/for-agencies")}
                  className="text-slate-300 hover:text-teal-300 transition"
                >
                  Corrections &amp; Listing Updates
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={linkClick("/about")}
                  className="text-slate-300 hover:text-teal-300 transition"
                >
                  Data Sources &amp; Methodology
                </a>
              </li>
              <li>
                <a
                  href="/legal"
                  onClick={linkClick("/legal")}
                  className="text-slate-300 hover:text-teal-300 transition"
                >
                  Disclaimers, Privacy &amp; Terms
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Prominent Legal & Non-Affiliation Disclaimer */}
        <div className="pt-8 space-y-3 text-xs">
          <div className="flex items-center gap-2 text-amber-400 font-semibold">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Informational Directory &amp; Non-Affiliation Disclaimer</span>
          </div>
          <p className="text-slate-400 leading-relaxed">
            homevisit.ai is an independent, automated informational directory. We are not a
            licensed healthcare provider, medical referral service, or government agency, and we
            do not endorse, vet, or guarantee any listed provider. US agency data is sourced
            directly from the public Centers for Medicare &amp; Medicaid Services (CMS) Provider
            Data Catalog (data.cms.gov) and does not imply endorsement by CMS, Medicare, or HHS
            (42 U.S.C. &sect; 1320b-10). Canadian public home care listings reference provincial
            and territorial health authorities for informational navigation only. This site is
            a showcase built to show what homevisit.ai could be used for; the domain is for sale
            (see <a href="/acquire" onClick={linkClick("/acquire")} className="text-amber-300 underline underline-offset-2 hover:text-amber-200">/acquire</a>).
            Always verify licensing, insurance, coverage eligibility, and credentials directly with
            the provider. In a medical emergency, call 911.
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-slate-500">
            <span>&copy; {new Date().getFullYear()} homevisit.ai. All rights reserved.</span>
            <span>US CMS Dataset 6jpm-sxkc &middot; Canadian Provincial &amp; Private Registry</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
