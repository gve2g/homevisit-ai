import { useEffect, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Filter,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { CountryCode, Provider, ProvidersApiResponse } from "../types/provider";
import {
  CA_REGIONS,
  CA_SERVICES,
  US_REGIONS,
  US_SERVICES,
  getRegionInfo,
  getRegionsByCountry,
} from "../data/regions";
import { buildDirectoryPath } from "../hooks/useRoute";
import { ProviderCard } from "./ProviderCard";

interface DirectoryViewProps {
  country: CountryCode;
  region: string;
  navigate: (to: string) => void;
  isSaved: (id: string) => boolean;
  onToggleSave: (provider: Provider) => void;
  onSelectProvider: (provider: Provider) => void;
  onOpenClaimModal: () => void;
}

export function DirectoryView({
  country,
  region,
  navigate,
  isSaved,
  onToggleSave,
  onSelectProvider,
  onOpenClaimModal,
}: DirectoryViewProps) {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [service, setService] = useState("");
  const [minRating, setMinRating] = useState("0");
  const [certification, setCertification] = useState("");
  const [language, setLanguage] = useState("");
  const [sort, setSort] = useState("recommended");
  const [page, setPage] = useState(1);
  const [regionTab, setRegionTab] = useState<CountryCode>(country);

  const [providers, setProviders] = useState<Provider[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [facets, setFacets] = useState<ProvidersApiResponse["facets"]>(undefined);
  const [sourceLabel, setSourceLabel] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retrySeed, setRetrySeed] = useState(0);

  // Sync region index tab when country changes
  useEffect(() => {
    setRegionTab(country);
    setService("");
    setMinRating("0");
    setCertification("");
    setLanguage("");
    setPage(1);
  }, [country]);

  // Reset to page 1 when region or filters change
  useEffect(() => {
    setPage(1);
  }, [region, debouncedQuery, service, minRating, certification, language, sort]);

  // Debounce text input so typing doesn't spam CMS API
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchInput.trim()), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchProviders() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const params = new URLSearchParams({
          country,
          page: String(page),
          pageSize: "24",
          sort,
        });
        if (region) params.set("state", region);
        if (debouncedQuery) params.set("q", debouncedQuery);
        if (service) params.set("service", service);
        if (country === "US" && minRating !== "0") params.set("minRating", minRating);
        if (country === "CA" && certification) params.set("certification", certification);
        if (country === "CA" && language) params.set("language", language);

        const res = await fetch(`/api/providers?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = (await res.json()) as ProvidersApiResponse;

        if (!res.ok) {
          throw new Error(data.details || data.error || "Unable to load providers.");
        }

        setProviders(data.providers || []);
        setTotalCount(data.totalCount ?? (data.providers?.length || 0));
        setTotalPages(data.totalPages || 1);
        setFacets(data.facets);
        setSourceLabel(data.source || "");
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setProviders([]);
          setTotalCount(0);
          setErrorMsg(
            err instanceof Error
              ? err.message
              : "Could not load directory data. Please try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProviders();
    return () => controller.abort();
  }, [
    country,
    region,
    debouncedQuery,
    service,
    minRating,
    certification,
    language,
    sort,
    page,
    retrySeed,
  ]);

  const regions = getRegionsByCountry(country);
  const currentRegionInfo = region ? getRegionInfo(country, region) : undefined;
  const serviceOptions = country === "US" ? US_SERVICES : CA_SERVICES;

  const hasActiveFilters = Boolean(
    region || debouncedQuery || service || minRating !== "0" || certification || language
  );

  const clearAllFilters = () => {
    setSearchInput("");
    setDebouncedQuery("");
    setService("");
    setMinRating("0");
    setCertification("");
    setLanguage("");
    setSort("recommended");
    setPage(1);
    if (region) {
      navigate(buildDirectoryPath(country));
    }
  };

  return (
    <div>
      {/* Hero & Search Banner */}
      <section className="bg-gradient-to-b from-slate-900 via-slate-900 to-teal-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-teal-200 bg-teal-900/60 border border-teal-700/60 px-3 py-1 rounded-full mb-4">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-300" />
              <span>Neutral North American Directory &middot; Live CMS &amp; Canadian Registries</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight leading-tight mb-3">
              {currentRegionInfo
                ? `Home Health & Care Providers in ${currentRegionInfo.name}`
                : country === "US"
                  ? "Find Verified Home Health Agencies Across the United States"
                  : "Find Public & Private Home Care Across Canada"}
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-7">
              {country === "US"
                ? "Search 12,400+ Medicare-certified home health agencies across all 50 states and DC with live CMS 5-star quality ratings and clinical outcomes."
                : "Browse official provincial and territorial public home care intake offices alongside accredited non-profit and private-pay home care agencies across all 13 provinces and territories."}
            </p>
          </div>

          {/* Country Segmented Switcher */}
          <div className="inline-flex p-1 rounded-xl bg-slate-800/90 border border-slate-700 mb-5">
            <button
              type="button"
              onClick={() => navigate("/us")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                country === "US"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              United States (CMS Live)
            </button>
            <button
              type="button"
              onClick={() => navigate("/ca")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                country === "CA"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Canada (All 13 Provinces)
            </button>
          </div>

          {/* Primary Search Box */}
          <div className="bg-white text-slate-900 rounded-2xl p-3 shadow-xl border border-slate-200/80 grid grid-cols-1 md:grid-cols-12 gap-2.5">
            {/* State / Province Selector */}
            <div className="md:col-span-4">
              <label htmlFor="region-select" className="sr-only">
                {country === "US" ? "Select US State" : "Select Canadian Province or Territory"}
              </label>
              <select
                id="region-select"
                value={region}
                onChange={(e) => navigate(buildDirectoryPath(country, e.target.value))}
                className="w-full h-11 border border-slate-200 rounded-xl px-3.5 text-sm font-medium bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="">
                  {country === "US"
                    ? "All US States & Territories (12,400+)"
                    : "All 13 Canadian Provinces & Territories"}
                </option>
                {regions.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.name} ({r.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Search Input */}
            <div className="md:col-span-6 relative">
              <label htmlFor="directory-search" className="sr-only">
                Search by city, ZIP or postal code, or agency name
              </label>
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
              <input
                id="directory-search"
                type="text"
                placeholder={
                  country === "US"
                    ? "Search city, 5-digit ZIP code, or agency name (e.g. San Diego, 90210, Kaiser)..."
                    : "Search city, postal code, health region, or agency (e.g. Toronto, M5T, Vancouver)..."
                }
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full h-11 border border-slate-200 rounded-xl pl-10 pr-9 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-2.5 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Service Quick Select */}
            <div className="md:col-span-2">
              <label htmlFor="service-select" className="sr-only">
                Filter by service
              </label>
              <select
                id="service-select"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full h-11 border border-slate-200 rounded-xl px-3 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="">All Services</option>
                {serviceOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Service Filter Chips */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 mr-1">Popular care types:</span>
            {serviceOptions.slice(0, 6).map((s) => {
              const active = service === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setService(active ? "" : s)}
                  className={`text-xs px-3 py-1 rounded-full border transition cursor-pointer ${
                    active
                      ? "bg-teal-500 text-white border-teal-400 font-medium"
                      : "bg-slate-800/70 text-slate-200 border-slate-700 hover:border-slate-500"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Secondary Filter & Sort Bar */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Refine
            </span>

            {country === "US" ? (
              <select
                aria-label="Minimum CMS Quality Rating"
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium bg-white text-slate-700"
              >
                <option value="0">Any CMS Star Rating</option>
                <option value="3">3.0+ Stars</option>
                <option value="3.5">3.5+ Stars</option>
                <option value="4">4.0+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="5">5.0 Stars Only</option>
              </select>
            ) : (
              <>
                <select
                  aria-label="Filter by Canadian Care Type"
                  value={certification}
                  onChange={(e) => setCertification(e.target.value)}
                  className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium bg-white text-slate-700"
                >
                  <option value="">All Provider Types</option>
                  <option value="Provincial Health">Provincial / Public Health</option>
                  <option value="Accredited Non-Profit">Accredited Non-Profit</option>
                  <option value="Private-Pay">Private-Pay Agency</option>
                </select>

                <select
                  aria-label="Filter by Language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium bg-white text-slate-700"
                >
                  <option value="">Any Language</option>
                  <option value="English">English</option>
                  <option value="French">French / Français</option>
                  <option value="Inuktitut">Inuktitut</option>
                </select>
              </>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900 px-2 py-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Reset filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs text-slate-500">
              Sort:
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium bg-white text-slate-700"
            >
              <option value="recommended">
                {country === "CA" ? "Private Agencies First" : "Alphabetical (A–Z)"}
              </option>
              {country === "CA" && <option value="name_asc">Alphabetical (A–Z)</option>}
              {country === "CA" && <option value="public_first">Provincial Health First</option>}
              {country === "US" && <option value="rating_desc">Highest CMS Rating</option>}
              <option value="city_asc">City (A–Z)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Canadian Provincial Public Intake Callout when a province is selected */}
        {country === "CA" && currentRegionInfo?.officialResourceName && (
          <div className="mb-6 bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-1">
                Official {currentRegionInfo.name} Public Home Care Access
              </p>
              <p className="text-sm text-slate-800">
                <strong>{currentRegionInfo.officialResourceName}</strong> coordinates publicly
                funded home nursing and support for eligible residents.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {currentRegionInfo.intakePhone && (
                <a
                  href={`tel:${currentRegionInfo.intakePhone.replace(/[^\d+]/g, "")}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  Call {currentRegionInfo.intakePhone}
                </a>
              )}
              {currentRegionInfo.officialResourceUrl && (
                <a
                  href={currentRegionInfo.officialResourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-emerald-900 border border-emerald-300 text-xs font-semibold hover:bg-emerald-100/50 transition"
                >
                  Official Portal
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Canadian Provider Category Quick Tabs */}
        {country === "CA" && facets && (
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {[
              { value: "", label: "All Providers", count: facets.all },
              { value: "Private-Pay", label: "Private-Pay Agencies", count: facets.privatePay },
              { value: "Accredited Non-Profit", label: "Accredited Non-Profits", count: facets.nonProfit },
              { value: "Provincial Health", label: "Provincial Public Health", count: facets.provincial },
            ].map((tab) => {
              const active = certification === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setCertification(tab.value)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                      : "bg-white text-slate-700 border-slate-200 hover:border-teal-300 hover:text-teal-800"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[11px] ${
                      active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Results Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div className="text-sm text-slate-700">
            {loading ? (
              <span className="text-slate-500">Searching verified providers...</span>
            ) : (
              <span>
                Showing{" "}
                <strong className="text-slate-900">
                  {providers.length === 0
                    ? "0"
                    : `${(page - 1) * 24 + 1}–${(page - 1) * 24 + providers.length}`}
                </strong>{" "}
                of <strong className="text-slate-900">{totalCount.toLocaleString()}</strong>{" "}
                {country === "US" ? "Medicare-certified agencies" : "Canadian home care providers"}
                {currentRegionInfo ? ` in ${currentRegionInfo.name}` : ""}
              </span>
            )}
          </div>
          {sourceLabel && (
            <span className="text-xs text-slate-500">Data source: {sourceLabel}</span>
          )}
        </div>

        {/* Error State */}
        {errorMsg && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center max-w-xl mx-auto my-8">
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
            <h2 className="text-base font-semibold text-red-900 mb-1">
              Directory temporarily unavailable
            </h2>
            <p className="text-sm text-red-700 mb-4">{errorMsg}</p>
            <button
              type="button"
              onClick={() => setRetrySeed((s) => s + 1)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Retry Search
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-5 border border-slate-200 animate-pulse space-y-3"
              >
                <div className="h-5 bg-slate-200 rounded w-3/4" />
                <div className="flex gap-2">
                  <div className="h-5 bg-slate-100 rounded-full w-28" />
                  <div className="h-5 bg-slate-100 rounded-full w-20" />
                </div>
                <div className="h-4 bg-slate-100 rounded w-full" />
                <div className="h-4 bg-slate-100 rounded w-1/2" />
                <div className="flex gap-1.5 pt-2">
                  <div className="h-5 bg-slate-100 rounded-full w-16" />
                  <div className="h-5 bg-slate-100 rounded-full w-24" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !errorMsg && providers.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center max-w-xl mx-auto my-6">
            <Filter className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-slate-900 mb-1">
              No matching providers found
            </h2>
            <p className="text-sm text-slate-600 mb-5">
              Try broadening your search, removing a service or rating filter, or browsing all{" "}
              {country === "US" ? "US states" : "Canadian provinces and territories"}.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 cursor-pointer"
              >
                Reset All Filters
              </button>
              <button
                type="button"
                onClick={onOpenClaimModal}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
              >
                Submit a Missing Agency
              </button>
            </div>
          </div>
        )}

        {/* Provider Results Grid */}
        {!loading && !errorMsg && providers.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {providers.map((p) => (
                <ProviderCard
                  key={p.provider_id}
                  provider={p}
                  isSaved={isSaved(p.provider_id)}
                  onToggleSave={onToggleSave}
                  onViewDetails={onSelectProvider}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
                <p className="text-xs text-slate-500">
                  Page <strong>{page}</strong> of <strong>{totalPages.toLocaleString()}</strong>
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Regional Directory Index (US States & Canada Provinces) */}
        <section className="mt-14 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Browse Home Health Providers by Region
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Jump directly to any US state, Washington D.C., Puerto Rico, or Canadian province
                &amp; territory.
              </p>
            </div>
            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setRegionTab("US")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  regionTab === "US"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                United States ({US_REGIONS.length})
              </button>
              <button
                type="button"
                onClick={() => setRegionTab("CA")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  regionTab === "CA"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Canada ({CA_REGIONS.length})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {(regionTab === "US" ? US_REGIONS : CA_REGIONS).map((r) => {
              const isCurrent = country === regionTab && region === r.code;
              return (
                <a
                  key={r.code}
                  href={buildDirectoryPath(regionTab, r.code)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(buildDirectoryPath(regionTab, r.code));
                  }}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium border transition ${
                    isCurrent
                      ? "bg-teal-50 border-teal-300 text-teal-900 font-semibold"
                      : "bg-slate-50/70 border-slate-200/80 text-slate-700 hover:bg-white hover:border-teal-300 hover:text-teal-800"
                  }`}
                >
                  <span className="truncate">{r.name}</span>
                  <span className="text-[10px] text-slate-400 ml-1 shrink-0">{r.code}</span>
                </a>
              );
            })}
          </div>
        </section>

        {/* Agency Submission CTA Strip */}
        <section className="mt-8 bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-lg sm:text-xl font-bold mb-1.5">
              Operate a Home Health or Senior Care Agency in the US or Canada?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Submit a new Canadian private-pay agency, request an informational correction, or
              inquire about transparent flat-fee featured placement — zero per-lead or referral
              commissions.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate("/for-agencies")}
              className="px-5 py-2.5 rounded-xl bg-teal-500 text-slate-950 font-semibold text-sm hover:bg-teal-400 transition cursor-pointer"
            >
              List or Feature Your Agency
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
