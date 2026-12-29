import type { Config, Context } from "@netlify/functions";
import canadaSeed from "../../src/data/canadaSeed.json";
import spaShell from "./_spaShell.json";
import type { Provider } from "../../src/types/provider";

const CMS_ENDPOINT =
  "https://data.cms.gov/provider-data/api/1/datastore/query/6jpm-sxkc/0";
const CMS_USER_AGENT = "Mozilla/5.0 (compatible; HomeVisitAI/1.0; +https://homevisit.ai)";

function escapeHtml(str: string): string {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function injectMeta(
  shellHtml: string,
  opts: {
    title: string;
    description: string;
    canonical?: string;
    noindex?: boolean;
    bodyHtml?: string;
  }
): string {
  let html = shellHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(opts.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(opts.description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    opts.noindex
      ? `<meta name="robots" content="noindex" />`
      : opts.canonical
        ? `<link rel="canonical" href="${escapeHtml(opts.canonical)}" />`
        : ""
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeHtml(opts.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeHtml(opts.description)}" />`
  );
  if (opts.bodyHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root">${opts.bodyHtml}</div>`);
  }
  return html;
}

async function lookupUsProvider(ccn: string): Promise<{ name: string; city: string; state: string } | null> {
  try {
    const res = await fetch(CMS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": CMS_USER_AGENT,
      },
      body: JSON.stringify({
        limit: 1,
        offset: 0,
        conditions: [{ property: "cms_certification_number_ccn", value: ccn, operator: "=" }],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { results?: Array<Record<string, string>> };
    const row = data.results?.[0];
    if (!row) return null;
    return {
      name: row.provider_name || "Medicare-Certified Home Health Agency",
      city: row.citytown || "",
      state: row.state || "",
    };
  } catch {
    return null;
  }
}

export default async (req: Request, _context: Context) => {
  const url = new URL(req.url);
  const parts = url.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
  const providerId = parts.length === 2 && parts[0].toLowerCase() === "provider"
    ? decodeURIComponent(parts[1]).trim()
    : "";

  const htmlHeaders = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "public, max-age=300",
  };

  let found: { name: string; city: string; state: string } | null = null;

  if (providerId.toUpperCase().startsWith("CA-")) {
    const match = (canadaSeed as Provider[]).find(
      (p) => p.provider_id.toUpperCase() === providerId.toUpperCase()
    );
    if (match) {
      found = { name: match.name, city: match.city, state: match.state_province };
    }
  } else if (providerId.toUpperCase().startsWith("US-")) {
    const ccn = providerId.slice(3).trim();
    if (/^[A-Za-z0-9]{4,10}$/.test(ccn)) {
      found = await lookupUsProvider(ccn);
    }
  }

  if (!found) {
    const html = injectMeta(spaShell.html, {
      title: "Provider Not Found | homevisit.ai",
      description: "The requested home health provider record was not found on homevisit.ai.",
      noindex: true,
      bodyHtml: `<main style="max-width:720px;margin:64px auto;padding:24px;font-family:Inter,system-ui,sans-serif;text-align:center;">
        <h1>Provider Not Found</h1>
        <p>We could not locate provider record ${escapeHtml(providerId || "(unknown)")} in the US CMS or Canadian directory.</p>
        <p><a href="/">Return to homevisit.ai Directory</a></p>
      </main>`,
    });
    return new Response(html, { status: 404, headers: htmlHeaders });
  }

  const canonical = `https://homevisit.ai/provider/${encodeURIComponent(providerId)}`;
  const html = injectMeta(spaShell.html, {
    title: `${found.name} (${found.city}, ${found.state}) | homevisit.ai`,
    description: `View home health care services, contact information, and official registry links for ${found.name} in ${found.city}, ${found.state}.`,
    canonical,
    bodyHtml: `<main style="max-width:960px;margin:32px auto;padding:24px;font-family:Inter,system-ui,sans-serif;">
      <div>homevisit.ai is for sale. <a href="/acquire">See details</a></div>
      <h1>${escapeHtml(found.name)}</h1>
      <p>${escapeHtml(found.city)}, ${escapeHtml(found.state)}</p>
    </main>`,
  });

  return new Response(html, { status: 200, headers: htmlHeaders });
};

export const config: Config = {
  path: "/provider/*",
};
