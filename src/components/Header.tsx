import { useState } from "react";
import { Building2, Menu, Scale, X } from "lucide-react";
import type { AppRoute } from "../hooks/useRoute";

interface HeaderProps {
  route: AppRoute;
  navigate: (to: string) => void;
  savedCount: number;
  onOpenCompare: () => void;
  onOpenClaimModal: () => void;
}

export function Header({
  route,
  navigate,
  savedCount,
  onOpenCompare,
  onOpenClaimModal,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (path: string) => {
    setMobileOpen(false);
    navigate(path);
  };

  const navLinkClass = (active: boolean) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
      active
        ? "bg-teal-50 text-teal-800"
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
    }`;

  return (
    <header className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            go("/");
          }}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <span className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-sm group-hover:bg-teal-800 transition">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 10.5L12 3l9 7.5" />
              <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
              <path d="M12 11v6" />
              <path d="M9 14h6" />
            </svg>
          </span>
          <div className="leading-tight">
            <span className="text-lg font-bold tracking-tight text-slate-900 block">
              homevisit<span className="text-teal-700">.ai</span>
            </span>
            <span className="text-[11px] text-slate-500 hidden sm:block">
              US &amp; Canada Home Care Directory
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          <a
            href="/us"
            onClick={(e) => {
              e.preventDefault();
              go("/us");
            }}
            className={navLinkClass(route.page === "directory" && route.country === "US")}
          >
            United States
          </a>
          <a
            href="/ca"
            onClick={(e) => {
              e.preventDefault();
              go("/ca");
            }}
            className={navLinkClass(route.page === "directory" && route.country === "CA")}
          >
            Canada
          </a>
          <a
            href="/guides"
            onClick={(e) => {
              e.preventDefault();
              go("/guides");
            }}
            className={navLinkClass(route.page === "guides")}
          >
            Care Guides
          </a>
          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              go("/about");
            }}
            className={navLinkClass(route.page === "about")}
          >
            Methodology
          </a>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenCompare}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            <Scale className="w-4 h-4 text-teal-700" />
            <span>Compare</span>
            {savedCount > 0 && (
              <span className="ml-0.5 inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-xs font-semibold rounded-full bg-teal-700 text-white">
                {savedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenClaimModal}
            className="inline-flex items-center gap-2 bg-slate-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <Building2 className="w-4 h-4" />
            <span>Listing Updates</span>
          </button>
        </div>

        {/* Mobile Actions */}
        <div className="flex md:hidden items-center gap-2">
          {savedCount > 0 && (
            <button
              type="button"
              onClick={onOpenCompare}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200 cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5" />
              {savedCount}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-lg">
          <button
            type="button"
            onClick={() => go("/us")}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            United States Directory (CMS)
          </button>
          <button
            type="button"
            onClick={() => go("/ca")}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Canada Directory (Provincial &amp; Private)
          </button>
          <button
            type="button"
            onClick={() => go("/guides")}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            US &amp; Canada Care Guides
          </button>
          <button
            type="button"
            onClick={() => go("/about")}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            About &amp; Data Methodology
          </button>
          <button
            type="button"
            onClick={() => go("/for-agencies")}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-teal-800 bg-teal-50"
          >
            Corrections &amp; Listing Updates
          </button>
        </div>
      )}
    </header>
  );
}
