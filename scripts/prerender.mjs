#!/usr/bin/env node
/**
 * Build-time prerenderer for all 73 sitemap URLs + /404.html + SPA shell snapshot
 * used by netlify/functions/provider-page.mts for real 200/404 provider routes.
 *
 * Each prerendered HTML page includes its own <title>, <meta name="description">,
 * <link rel="canonical">, OG/Twitter tags, sale banner, H1, main body text, and
 * (on state/province pages) the first 24 agency listings as real HTML links
 * before JavaScript runs.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const BASE_URL = "https://homevisit.ai";
const CMS_ENDPOINT =
  "https://data.cms.gov/provider-data/api/1/datastore/query/6jpm-sxkc/0";
const CMS_USER_AGENT = "Mozilla/5.0 (compatible; HomeVisitAI-Prerender/1.0; +https://homevisit.ai)";

const US_REGIONS = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"],
  ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"],
  ["DC", "District of Columbia"], ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"],
  ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"],
  ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"],
  ["MD", "Maryland"], ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"],
  ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"],
  ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"],
  ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"],
  ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["PR", "Puerto Rico"],
  ["RI", "Rhode Island"], ["SC", "South Carolina"], ["SD", "South Dakota"], ["TN", "Tennessee"],
  ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"],
  ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
];

const CA_REGIONS = [
  ["AB", "Alberta"],
  ["BC", "British Columbia"],
  ["MB", "Manitoba"],
  ["NB", "New Brunswick"],
  ["NL", "Newfoundland and Labrador"],
  ["NS", "Nova Scotia"],
  ["NT", "Northwest Territories"],
  ["NU", "Nunavut"],
  ["ON", "Ontario"],
  ["PE", "Prince Edward Island"],
  ["QC", "Quebec"],
  ["SK", "Saskatchewan"],
  ["YT", "Yukon"],
];

const ACRONYMS = new Set([
  "LLC", "INC", "LLP", "PC", "PA", "HHA", "VNA", "RN", "LPN", "MD", "US", "USA",
  "VA", "NW", "NE", "SW", "SE", "N", "S", "E", "W", "II", "III", "IV", "DBA",
]);

function titleCase(raw) {
  if (!raw) return "";
  return String(raw)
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

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatUsPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return raw || "";
}

async function fetchCmsTop24(stateCode) {
  const body = {
    limit: 24,
    offset: 0,
    sorts: [{ property: "provider_name", order: "asc" }],
    ...(stateCode ? { conditions: [{ property: "state", value: stateCode, operator: "=" }] } : {}),
  };

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(CMS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "User-Agent": CMS_USER_AGENT,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const rows = Array.isArray(data.results) ? data.results : [];
      return {
        totalCount: typeof data.count === "number" ? data.count : rows.length,
        items: rows.map((row) => ({
          id: `US-${(row.cms_certification_number_ccn || "").trim()}`,
          name: titleCase(row.provider_name || "Unnamed Agency"),
          city: titleCase(row.citytown || ""),
          region: (row.state || "").trim().toUpperCase(),
          phone: formatUsPhone(row.telephone_number || ""),
          certification: "Medicare-Certified",
          rating: row.quality_of_patient_care_star_rating && row.quality_of_patient_care_star_rating !== "-"
            ? `${row.quality_of_patient_care_star_rating}/5 CMS`
            : "",
        })),
      };
    } catch (err) {
      if (attempt === 2) {
        console.warn(`  [WARN] CMS prerender fetch failed for ${stateCode || "ALL"}: ${err.message}`);
        return { totalCount: 0, items: [] };
      }
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  return { totalCount: 0, items: [] };
}

function renderShell(templateHtml, meta, bodyHtml) {
  const canonicalUrl = meta.canonicalPath ? `${BASE_URL}${meta.canonicalPath}` : "";
  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    canonicalUrl
      ? `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
      : `<meta name="robots" content="noindex" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`
  );
  if (canonicalUrl) {
    html = html.replace(
      /<meta\s+property="og:url"[\s\S]*?\/>/,
      `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
    );
  }
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`
  );

  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${bodyHtml}</div>`
  );

  return html;
}

function buildStaticPageHtml({ h1, intro, extraHtml = "", listings = [] }) {
  const listMarkup =
    listings.length > 0
      ? `<section aria-label="Directory listings" style="margin-top:24px;">
          <h2 style="font-size:18px;font-weight:700;margin-bottom:12px;">Listed Home Care Providers (First ${listings.length})</h2>
          <ul style="list-style:none;padding:0;margin:0;display:grid;gap:12px;">
            ${listings
              .map(
                (p) =>
                  `<li style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;">
                    <a href="/provider/${encodeURIComponent(p.id)}" style="font-weight:600;color:#0f172a;text-decoration:none;">${escapeHtml(p.name)}</a>
                    <div style="font-size:13px;color:#475569;margin-top:4px;">${escapeHtml(p.certification)}${p.rating ? ` &middot; ${escapeHtml(p.rating)}` : ""} &middot; ${escapeHtml(p.city)}, ${escapeHtml(p.region)}${p.phone ? ` &middot; ${escapeHtml(p.phone)}` : ""}</div>
                  </li>`
              )
              .join("\n")}
          </ul>
        </section>`
      : "";

  return `<div style="font-family:Inter,system-ui,sans-serif;color:#0f172a;background:#f8fafc;min-height:100vh;">
    <div style="background:#f1f5f9;border-bottom:1px solid #e2e8f0;padding:8px 16px;text-align:center;font-size:12px;color:#1e293b;">
      <strong>homevisit.ai is for sale.</strong> This is a showcase directory, not a care provider. <a href="https://www.afternic.com/domain/homevisit.ai" style="color:#115e59;font-weight:600;text-decoration:underline;">See the listing</a> &middot; <a href="/acquire" style="color:#334155;text-decoration:underline;">Acquire details</a>
    </div>
    <header style="background:#fff;border-bottom:1px solid #e2e8f0;padding:16px 24px;">
      <div style="max-width:1152px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;gap:16px;">
        <a href="/" style="font-weight:700;font-size:18px;color:#0f172a;text-decoration:none;">homevisit.ai</a>
        <nav style="display:flex;gap:16px;font-size:14px;">
          <a href="/us">United States</a>
          <a href="/ca">Canada</a>
          <a href="/guides">Care Guides</a>
          <a href="/about">Methodology</a>
          <a href="/acquire">Acquire</a>
        </nav>
      </div>
    </header>
    <main style="max-width:1152px;margin:0 auto;padding:32px 24px;">
      <h1 style="font-size:32px;font-weight:700;line-height:1.2;margin:0 0 12px 0;">${escapeHtml(h1)}</h1>
      <p style="font-size:16px;color:#475569;line-height:1.6;max-width:760px;">${escapeHtml(intro)}</p>
      ${extraHtml}
      ${listMarkup}
    </main>
    <footer style="background:#0f172a;color:#cbd5e1;padding:24px;margin-top:48px;font-size:12px;">
      <div style="max-width:1152px;margin:0 auto;">
        <p>This site is a showcase built to show what homevisit.ai could be used for. <a href="/acquire" style="color:#fcd34d;text-decoration:underline;">The domain is for sale.</a> &middot; <a href="/legal" style="color:#94a3b8;">Disclaimers, Privacy &amp; Terms</a></p>
        <p>homevisit.ai is run by an independent domain owner, not a care provider or government agency. Not affiliated with CMS, HHS, or any provincial health authority.</p>
      </div>
    </footer>
  </div>`;
}

function writeRouteFile(routePath, html) {
  if (routePath === "/") {
    fs.writeFileSync(path.join(DIST, "index.html"), html, "utf8");
    return;
  }
  if (routePath === "/404.html") {
    fs.writeFileSync(path.join(DIST, "404.html"), html, "utf8");
    return;
  }
  const clean = routePath.replace(/^\/+|\/+$/g, "");
  const dir = path.join(DIST, clean);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html, "utf8");
}

async function run() {
  const indexPath = path.join(DIST, "index.html");
  const templateHtml = fs.readFileSync(indexPath, "utf8");

  // Save clean SPA shell snapshot for netlify/functions/provider-page.mts
  const shellOutPath = path.join(ROOT, "netlify/functions/_spaShell.json");
  fs.writeFileSync(shellOutPath, JSON.stringify({ html: templateHtml }), "utf8");

  const canadaSeed = JSON.parse(
    fs.readFileSync(path.join(ROOT, "src/data/canadaSeed.json"), "utf8")
  );

  console.log("Prerendering 73 sitemap URLs + 404.html...");

  // 1. Fetch US top 24 for /us and all 52 US regions in concurrent batches of 8
  const usDataMap = new Map();
  const usQueue = ["", ...US_REGIONS.map(([code]) => code)];
  const BATCH = 8;
  for (let i = 0; i < usQueue.length; i += BATCH) {
    const slice = usQueue.slice(i, i + BATCH);
    const results = await Promise.all(
      slice.map(async (code) => [code, await fetchCmsTop24(code)])
    );
    for (const [code, data] of results) {
      usDataMap.set(code, data);
    }
  }

  const allUs = usDataMap.get("") || { totalCount: 12400, items: [] };
  const allCa = [...canadaSeed]
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, 24)
    .map((p) => ({
      id: p.provider_id,
      name: p.name,
      city: p.city,
      region: p.state_province,
      phone: p.phone,
      certification: p.certification_type,
      rating: "",
    }));

  // 2. Core pages
  const corePages = [
    {
      path: "/",
      title: "homevisit.ai — US & Canada Home Health & Care Directory",
      description:
        "Search 12,400+ Medicare-certified US home health agencies and Canadian provincial & private-pay home care providers across all 50 states and 10 provinces and 3 territories.",
      h1: "Find Medicare-Certified Home Health Agencies Across the United States",
      intro:
        "Search 12,400+ Medicare-certified home health agencies across all 50 states and DC with CMS 5-star quality ratings, plus home care providers across all 10 provinces and 3 territories of Canada.",
      listings: allUs.items,
    },
    {
      path: "/us",
      title: "United States Home Health Directory — 12,400+ CMS Agencies | homevisit.ai",
      description:
        "Search Medicare-certified home health care agencies across all 50 US states & DC with CMS quality star ratings and clinical outcome metrics.",
      h1: "Find Medicare-Certified Home Health Agencies Across the United States",
      intro:
        "Search 12,400+ Medicare-certified home health agencies across all 50 states and DC using public CMS Provider Data Catalog records.",
      listings: allUs.items,
    },
    {
      path: "/ca",
      title: "Canada Home Care Directory — All Provinces & Territories | homevisit.ai",
      description:
        "Browse provincial public home care programs and private-pay home care providers across all 10 provinces and 3 territories of Canada.",
      h1: "Find Public & Private Home Care Across Canada",
      intro:
        "Browse official provincial and territorial public home care intake offices alongside accredited non-profit and private-pay home care agencies across all 10 provinces and 3 territories.",
      listings: allCa,
    },
    {
      path: "/acquire",
      title: "homevisit.ai is for sale — Acquire Domain & Directory | homevisit.ai",
      description:
        "Acquire the homevisit.ai domain, directory source code, and compiled Canadian home care provider list. View the listing on Afternic or send an inquiry.",
      h1: "homevisit.ai is for sale",
      intro:
        "The domain suits a company building software for home health visits, such as scheduling, visit verification or clinical documentation.",
      extraHtml: `<section style="margin-top:20px;line-height:1.6;color:#334155;">
        <h2>What is included</h2>
        <p>The homevisit.ai domain, the source code for this directory, and its compiled list of Canadian home care providers. US agency data comes from the public CMS Provider Data Catalog.</p>
        <h2>How to buy</h2>
        <p>Buy or make an offer through the <a href="https://www.afternic.com/domain/homevisit.ai">Afternic listing</a>, or send an inquiry on this page. Greg will reply by email (<a href="mailto:hello@newmanual.ca">hello@newmanual.ca</a>).</p>
      </section>`,
    },
    {
      path: "/guides",
      title: "US & Canada Home Care Guides — Medicare & Provincial Care | homevisit.ai",
      description:
        "Practical, neutral guides to navigating US Medicare home health benefits, Canadian provincial home care intake, and evaluating home care agencies.",
      h1: "US & Canada Home Health Care Guides",
      intro:
        "Understanding how publicly funded home health care works in the United States and Canada helps families ask the right questions, compare quality metrics objectively, and plan care.",
    },
    {
      path: "/for-agencies",
      title: "Corrections & Listing Updates | homevisit.ai",
      description:
        "Submit a directory correction or Canadian listing update for the homevisit.ai showcase directory. No paid placements or per-lead fees.",
      h1: "Corrections & Listing Updates",
      intro:
        "homevisit.ai is a showcase informational directory run by an independent domain owner. No paid or sponsored placements are offered. Use this page to flag outdated details or request a Canadian listing update.",
    },
    {
      path: "/about",
      title: "About & Data Methodology | homevisit.ai",
      description:
        "Learn how homevisit.ai compiles US CMS Provider Data Catalog records and Canadian home care listings with neutral alphabetical ordering.",
      h1: "About homevisit.ai & Data Methodology",
      intro:
        "homevisit.ai is an independent North American directory indexing US Medicare-certified agencies from CMS dataset 6jpm-sxkc and Canadian home care coverage across all 10 provinces and 3 territories.",
    },
    {
      path: "/legal",
      title: "Legal Disclaimers, Privacy Policy & Terms | homevisit.ai",
      description:
        "Non-affiliation disclaimer, zero-PHI privacy policy including Plausible cookie-free analytics, and terms of use for homevisit.ai.",
      h1: "Legal Disclaimers, Privacy Policy & Terms of Use",
      intro:
        "homevisit.ai is an independent informational directory with zero PHI collection and cookie-free Plausible Analytics.",
    },
  ];

  let count = 0;
  for (const page of corePages) {
    const html = renderShell(
      templateHtml,
      {
        title: page.title,
        description: page.description,
        canonicalPath: page.path,
      },
      buildStaticPageHtml(page)
    );
    writeRouteFile(page.path, html);
    count++;
  }

  // 3. All 52 US State / DC / PR pages
  for (const [code, name] of US_REGIONS) {
    const data = usDataMap.get(code) || { totalCount: 0, items: [] };
    const routePath = `/us/${code}`;
    const title = `${name} Home Health Agencies — Medicare-Certified | homevisit.ai`;
    const description = `Compare ${data.totalCount ? `${data.totalCount.toLocaleString()} ` : ""}Medicare-certified home health agencies in ${name} using CMS quality ratings, nursing & therapy services, and official Care Compare links.`;
    const html = renderShell(
      templateHtml,
      { title, description, canonicalPath: routePath },
      buildStaticPageHtml({
        h1: `Home Health & Care Providers in ${name}`,
        intro: `Browse ${data.totalCount ? `${data.totalCount.toLocaleString()} ` : ""}Medicare-certified home health agencies in ${name} from the public CMS Provider Data Catalog.`,
        listings: data.items,
      })
    );
    writeRouteFile(routePath, html);
    count++;
  }

  // 4. All 13 Canadian Province / Territory pages
  for (const [code, name] of CA_REGIONS) {
    const matched = canadaSeed
      .filter((p) => p.state_province === code)
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, 24)
      .map((p) => ({
        id: p.provider_id,
        name: p.name,
        city: p.city,
        region: p.state_province,
        phone: p.phone,
        certification: p.certification_type,
        rating: "",
      }));
    const routePath = `/ca/${code}`;
    const title = `${name} Home Care Directory — Public & Private-Pay | homevisit.ai`;
    const description = `Find provincial home care intake offices, non-profit visiting nurses, and private-pay home care agencies in ${name}, Canada.`;
    const html = renderShell(
      templateHtml,
      { title, description, canonicalPath: routePath },
      buildStaticPageHtml({
        h1: `Home Health & Care Providers in ${name}`,
        intro: `Browse provincial public home care intake offices, non-profit organizations, and private-pay home care agencies in ${name}, Canada.`,
        listings: matched,
      })
    );
    writeRouteFile(routePath, html);
    count++;
  }

  // 5. Real 404.html page
  const notFoundHtml = renderShell(
    templateHtml,
    {
      title: "Page Not Found | homevisit.ai",
      description: "The requested page could not be found on homevisit.ai.",
      canonicalPath: "",
    },
    buildStaticPageHtml({
      h1: "Page not found",
      intro:
        "The page you requested does not exist on homevisit.ai. Browse our US Medicare-certified directory or Canadian home care directory instead.",
    })
  );
  writeRouteFile("/404.html", notFoundHtml);

  console.log(`Prerendered ${count} sitemap pages + 404.html successfully.`);
}

run().catch((err) => {
  console.error("Prerender failed:", err);
  process.exit(1);
});
