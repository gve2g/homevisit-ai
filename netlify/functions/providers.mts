import type { Config, Context } from "@netlify/functions";
import canadaSeed from "../../src/data/canadaSeed.json";
import type { CmsQualityMetrics, CountryCode, Provider } from "../../src/types/provider";

const CMS_ENDPOINT =
  "https://data.cms.gov/provider-data/api/1/datastore/query/6jpm-sxkc/0";

const CMS_USER_AGENT = "Mozilla/5.0 (compatible; HomeVisitAI/1.0; +https://homevisit.ai)";

// Configure flat-fee sponsored US CMS Certification Numbers (CCNs) via env var
// (comma-separated, e.g. SPONSORED_US_CCNS="053100,337001") or hardcode below.
function getSponsoredUsIds(): Set<string> {
  const fromEnv =
    typeof process !== "undefined" && process.env?.SPONSORED_US_CCNS
      ? process.env.SPONSORED_US_CCNS.split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
  return new Set<string>(fromEnv);
}

const SERVICE_TO_CMS_COLUMN: Record<string, string> = {
  nursing: "offers_nursing_care_services",
  "physical therapy": "offers_physical_therapy_services",
  "occupational therapy": "offers_occupational_therapy_services",
  "speech pathology": "offers_speech_pathology_services",
  "medical social services": "offers_medical_social_services",
  "home health aide": "offers_home_health_aide_services",
};

const ACRONYMS = new Set([
  "LLC",
  "INC",
  "LLP",
  "PC",
  "PA",
  "HHA",
  "VNA",
  "VNAA",
  "RN",
  "LPN",
  "MD",
  "US",
  "USA",
  "VA",
  "NW",
  "NE",
  "SW",
  "SE",
  "N",
  "S",
  "E",
  "W",
  "II",
  "III",
  "IV",
  "DBA",
]);

export function formatTitleCase(raw: string): string {
  if (!raw) return "";
  return raw
    .trim()
    .split(/\s+/)
    .map((word, idx) => {
      const bare = word.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
      if (ACRONYMS.has(bare)) return word.toUpperCase();
      if (idx > 0 && /^(of|and|at|the|for|in|on|to|by)$/i.test(word)) {
        return word.toLowerCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

export function formatUsPhone(raw: string): string {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  if (digits.length === 11 && digits.startsWith("1")) {
    return `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  return raw || "";
}

function parseMetric(raw: string | undefined): number | null {
  if (!raw || raw === "-" || raw.toLowerCase().includes("not available")) return null;
  const num = parseFloat(raw);
  return Number.isNaN(num) ? null : num;
}

function cleanBenchmark(raw: string | undefined): string | undefined {
  if (!raw || raw === "-" || raw.toLowerCase().includes("not available")) return undefined;
  return raw.trim();
}

export function mapCmsRow(row: Record<string, string>, sponsoredIds: Set<string>): Provider {
  const services: string[] = [];
  if (row.offers_nursing_care_services === "Yes") services.push("Nursing");
  if (row.offers_physical_therapy_services === "Yes") services.push("Physical Therapy");
  if (row.offers_occupational_therapy_services === "Yes") services.push("Occupational Therapy");
  if (row.offers_speech_pathology_services === "Yes") services.push("Speech Pathology");
  if (row.offers_medical_social_services === "Yes") services.push("Medical Social Services");
  if (row.offers_home_health_aide_services === "Yes") services.push("Home Health Aide");

  const rating = parseMetric(row.quality_of_patient_care_star_rating);
  const ccn = (row.cms_certification_number_ccn || "").trim();

  const cmsMetrics: CmsQualityMetrics = {
    timely_care_pct: parseMetric(
      row.how_often_the_home_health_team_began_their_patients_care_in_d440
    ),
    walking_improved_pct: parseMetric(
      row.how_often_patients_got_better_at_walking_or_moving_around
    ),
    bed_transfer_improved_pct: parseMetric(
      row.how_often_patients_got_better_at_getting_in_and_out_of_bed
    ),
    bathing_improved_pct: parseMetric(row.how_often_patients_got_better_at_bathing),
    breathing_improved_pct: parseMetric(row.how_often_patients_breathing_improved),
    medication_mgmt_pct: parseMetric(
      row.how_often_patients_got_better_at_taking_their_drugs_correct_bd88
    ),
    discharge_to_community: cleanBenchmark(row.dtc_performance_categorization),
    preventable_readmissions: cleanBenchmark(row.ppr_performance_categorization),
    preventable_hospitalizations: cleanBenchmark(row.pph_performance_categorization),
    episode_count: parseMetric(
      row.no_of_episodes_to_calc_how_much_medicare_spends_per_episode_4f4e
    ),
  };

  const ownershipRaw = (row.type_of_ownership || "").trim();
  const ownership = ownershipRaw ? formatTitleCase(ownershipRaw) : undefined;

  return {
    provider_id: `US-${ccn}`,
    name: formatTitleCase(row.provider_name || "Unnamed Agency"),
    country: "US",
    street_address: formatTitleCase(row.address || ""),
    city: formatTitleCase(row.citytown || ""),
    state_province: (row.state || "").trim().toUpperCase(),
    postal_code: (row.zip_code || "").trim(),
    phone: formatUsPhone(row.telephone_number || ""),
    certification_type: "Medicare-Certified",
    ownership_type: ownership,
    certification_date: row.certification_date?.trim() || undefined,
    services,
    quality_rating: rating,
    cms_metrics: cmsMetrics,
    source_url: `https://www.medicare.gov/care-compare/details/home-health/${encodeURIComponent(ccn)}`,
    is_sponsored: sponsoredIds.has(ccn),
  };
}

interface CmsCondition {
  property?: string;
  value?: string;
  operator?: string;
  groupOperator?: "and" | "or";
  conditions?: CmsCondition[];
}

async function queryCms(body: Record<string, unknown>): Promise<{
  results: Record<string, string>[];
  count: number;
}> {
  const cmsRes = await fetch(CMS_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": CMS_USER_AGENT,
    },
    body: JSON.stringify(body),
  });

  if (!cmsRes.ok) {
    throw new Error(`CMS Provider Data API returned HTTP ${cmsRes.status}`);
  }

  const data = (await cmsRes.json()) as {
    results?: Record<string, string>[];
    count?: number;
  };
  return {
    results: Array.isArray(data.results) ? data.results : [],
    count: typeof data.count === "number" ? data.count : 0,
  };
}

export function filterCanadaProviders(params: {
  state: string;
  query: string;
  service: string;
  certification: string;
  language: string;
  sort: string;
  page: number;
  pageSize: number;
}): {
  providers: Provider[];
  totalCount: number;
  facets: { all: number; privatePay: number; nonProfit: number; provincial: number };
} {
  const { state, query, service, certification, language, sort, page, pageSize } = params;
  const qNorm = query.toLowerCase().trim();
  const qCompact = qNorm.replace(/\s+/g, "");
  const svcNorm = service.toLowerCase().trim();
  const certNorm = certification.toLowerCase().trim();
  const langNorm = language.toLowerCase().trim();

  // Base match (before certification category tab) so counts stay accurate across tabs
  const baseMatched = (canadaSeed as Provider[]).filter((p) => {
    if (state && p.state_province.toUpperCase() !== state) return false;
    if (
      langNorm &&
      !(p.languages || []).some((l) => l.toLowerCase().includes(langNorm))
    ) {
      return false;
    }
    if (svcNorm && !p.services.some((s) => s.toLowerCase().includes(svcNorm))) {
      return false;
    }
    if (qNorm) {
      const haystack = `${p.name} ${p.city} ${p.state_province} ${p.postal_code} ${p.street_address} ${p.coverage_area || ""}`.toLowerCase();
      const postalCompact = p.postal_code.toLowerCase().replace(/\s+/g, "");
      if (!haystack.includes(qNorm) && !postalCompact.includes(qCompact)) {
        return false;
      }
    }
    return true;
  });

  const facets = {
    all: baseMatched.length,
    privatePay: baseMatched.filter((p) => p.certification_type === "Private-Pay").length,
    nonProfit: baseMatched.filter((p) => p.certification_type === "Accredited Non-Profit").length,
    provincial: baseMatched.filter((p) => p.certification_type === "Provincial Health").length,
  };

  const filtered = certNorm
    ? baseMatched.filter((p) => p.certification_type.toLowerCase() === certNorm)
    : [...baseMatched];

  const certRank = (p: Provider, publicFirst: boolean) => {
    if (publicFirst) {
      return p.certification_type === "Provincial Health" ? 0 : 1;
    }
    if (p.certification_type === "Private-Pay") return 0;
    if (p.certification_type === "Accredited Non-Profit") return 1;
    return 2;
  };

  filtered.sort((a, b) => {
    if (a.is_sponsored !== b.is_sponsored) return a.is_sponsored ? -1 : 1;
    if (sort === "city_asc") {
      const c = a.city.localeCompare(b.city);
      if (c !== 0) return c;
    } else if (sort === "public_first") {
      const r = certRank(a, true) - certRank(b, true);
      if (r !== 0) return r;
    } else if (sort === "recommended") {
      // Private-Pay & Accredited Non-Profit agencies first; Provincial Health intake is also shown in top callout
      const r = certRank(a, false) - certRank(b, false);
      if (r !== 0) return r;
    }
    return a.name.localeCompare(b.name);
  });

  const totalCount = filtered.length;
  const start = (page - 1) * pageSize;
  const paged = filtered.slice(start, start + pageSize);
  return { providers: paged, totalCount, facets };
}

export default async (req: Request, _context: Context) => {
  const url = new URL(req.url);
  const idParam = (url.searchParams.get("id") || "").trim();

  const jsonHeaders = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, max-age=1800, stale-while-revalidate=3600",
  };

  try {
    // 1. Direct Provider Detail Lookup by ID (?id=US-053100 or ?id=CA-ON-001)
    if (idParam) {
      if (idParam.toUpperCase().startsWith("CA-")) {
        const match = (canadaSeed as Provider[]).find(
          (p) => p.provider_id.toUpperCase() === idParam.toUpperCase()
        );
        if (!match) {
          return new Response(JSON.stringify({ error: "Provider not found" }), {
            status: 404,
            headers: jsonHeaders,
          });
        }
        return new Response(
          JSON.stringify({
            provider: match,
            source: "Provincial Health Authorities & Canadian Registry Directory",
          }),
          { status: 200, headers: jsonHeaders }
        );
      }

      if (idParam.toUpperCase().startsWith("US-")) {
        const ccn = idParam.slice(3).trim();
        const sponsoredIds = getSponsoredUsIds();
        const { results } = await queryCms({
          limit: 1,
          offset: 0,
          conditions: [
            { property: "cms_certification_number_ccn", value: ccn, operator: "=" },
          ],
        });
        if (!results.length) {
          return new Response(JSON.stringify({ error: "US CMS provider not found" }), {
            status: 404,
            headers: jsonHeaders,
          });
        }
        return new Response(
          JSON.stringify({
            provider: mapCmsRow(results[0], sponsoredIds),
            source: "CMS Provider Data Catalog (data.cms.gov)",
          }),
          { status: 200, headers: jsonHeaders }
        );
      }

      return new Response(JSON.stringify({ error: "Invalid provider ID format" }), {
        status: 400,
        headers: jsonHeaders,
      });
    }

    // 2. Directory Search & Filtering
    const countryParam = (url.searchParams.get("country") || "US").toUpperCase();
    const country: CountryCode = countryParam === "CA" ? "CA" : "US";
    const state = (url.searchParams.get("state") || "").trim().toUpperCase();
    const query = (url.searchParams.get("q") || "").trim();
    const minRating = Math.max(0, Math.min(5, parseFloat(url.searchParams.get("minRating") || "0") || 0));
    const service = (url.searchParams.get("service") || "").trim();
    const certification = (url.searchParams.get("certification") || "").trim();
    const language = (url.searchParams.get("language") || "").trim();
    const sort = (url.searchParams.get("sort") || "recommended").trim();
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
    const pageSize = Math.max(
      1,
      Math.min(60, parseInt(url.searchParams.get("pageSize") || "24", 10) || 24)
    );

    if (country === "CA") {
      const { providers, totalCount, facets } = filterCanadaProviders({
        state,
        query,
        service,
        certification,
        language,
        sort,
        page,
        pageSize,
      });

      const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
      return new Response(
        JSON.stringify({
          count: providers.length,
          totalCount,
          page,
          pageSize,
          totalPages,
          country: "CA",
          facets,
          source: "Canadian Private, Non-Profit & Provincial Home Care Directory",
          providers,
        }),
        { status: 200, headers: jsonHeaders }
      );
    }

    // US live CMS Provider Data Catalog query
    const sponsoredIds = getSponsoredUsIds();
    const conditions: CmsCondition[] = [];

    if (state) {
      conditions.push({ property: "state", value: state, operator: "=" });
    }

    if (service) {
      const col = SERVICE_TO_CMS_COLUMN[service.toLowerCase()];
      if (col) {
        conditions.push({ property: col, value: "Yes", operator: "=" });
      }
    }

    if (minRating > 0) {
      conditions.push({
        property: "quality_of_patient_care_star_rating",
        value: String(minRating),
        operator: ">=",
      });
    }

    if (query) {
      const upper = query.toUpperCase();
      if (/^\d{3,5}$/.test(upper)) {
        conditions.push({
          property: "zip_code",
          value: `${upper}%`,
          operator: "like",
        });
      } else {
        conditions.push({
          groupOperator: "or",
          conditions: [
            { property: "provider_name", value: `%${upper}%`, operator: "like" },
            { property: "citytown", value: `%${upper}%`, operator: "like" },
            { property: "zip_code", value: `${upper}%`, operator: "like" },
            { property: "address", value: `%${upper}%`, operator: "like" },
          ],
        });
      }
    }

    const sorts: Array<{ property: string; order: "asc" | "desc" }> =
      sort === "rating_desc"
        ? [
            { property: "quality_of_patient_care_star_rating", order: "desc" },
            { property: "provider_name", order: "asc" },
          ]
        : sort === "city_asc"
          ? [
              { property: "citytown", order: "asc" },
              { property: "provider_name", order: "asc" },
            ]
          : [{ property: "provider_name", order: "asc" }];

    const offset = (page - 1) * pageSize;
    const { results, count: totalCount } = await queryCms({
      limit: pageSize,
      offset,
      ...(conditions.length > 0 ? { conditions } : {}),
      sorts,
    });

    let providers = results.map((row) => mapCmsRow(row, sponsoredIds));

    // Keep sponsored agencies pinned to top within the current page
    providers.sort((a, b) => {
      if (a.is_sponsored !== b.is_sponsored) return a.is_sponsored ? -1 : 1;
      return 0;
    });

    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

    return new Response(
      JSON.stringify({
        count: providers.length,
        totalCount,
        page,
        pageSize,
        totalPages,
        country: "US",
        source: "CMS Provider Data Catalog (data.cms.gov)",
        providers,
      }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: "Unable to fetch provider directory.",
        details: err instanceof Error ? err.message : "Unknown error",
        count: 0,
        totalCount: 0,
        page: 1,
        pageSize: 24,
        totalPages: 1,
        providers: [],
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      }
    );
  }
};

export const config: Config = {
  path: "/api/providers",
};
