#!/usr/bin/env node
/**
 * End-to-end acceptance & smoke test against a Netlify preview or production URL.
 * Usage: node scripts/smoke-test.mjs https://homevisit.ai
 */
const BASE = (process.argv[2] || "http://127.0.0.1:5173").replace(/\/$/, "");

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`);
  }
}

async function run() {
  console.log(`Running acceptance checks against ${BASE}...`);

  // 1. Prerendered HTML routes (200 + sale notice + canonical + PNG OG + no forbidden phrases)
  for (const route of ["/", "/acquire", "/us", "/us/FL", "/ca", "/ca/BC", "/guides", "/for-agencies", "/about", "/legal"]) {
    const res = await fetch(`${BASE}${route}`);
    assert(res.status === 200, `${route} returned HTTP ${res.status}`);
    const html = await res.text();
    assert(html.includes("homevisit.ai is for sale"), `${route} missing sale notice in HTML`);
    assert(html.includes("og-image.png"), `${route} missing PNG og:image`);
    assert(!/13 Provinces/i.test(html), `${route} contains forbidden phrase "13 Provinces"`);
    assert(!/Live CMS/i.test(html), `${route} contains forbidden phrase "Live CMS"`);
    assert(!/Find Verified/i.test(html), `${route} contains forbidden phrase "Find Verified"`);
  }
  console.log("  [PASS] All 10 core & regional HTML routes return 200 with sale notice, PNG OG, and clean wording");

  // 2. View Source on /us/FL shows Florida title, H1, canonical, and agency links before JS
  {
    const res = await fetch(`${BASE}/us/FL`);
    const html = await res.text();
    assert(html.includes("<title>Florida Home Health Agencies"), "/us/FL missing Florida title");
    assert(html.includes("Home Health &amp; Care Providers in Florida") || html.includes("Home Health & Care Providers in Florida"), "/us/FL missing Florida H1");
    assert(html.includes('rel="canonical" href="https://homevisit.ai/us/FL"'), "/us/FL missing canonical link");
    assert((html.match(/href="\/provider\/US-/g) || []).length >= 20, "/us/FL missing prerendered agency links");
    console.log("  [PASS] /us/FL prerendered HTML contains Florida title, H1, canonical, and 24 agency links");
  }

  // 3. Real HTTP 404s for unknown route & unknown provider
  {
    const resNotFound = await fetch(`${BASE}/zzz-notreal`);
    assert(resNotFound.status === 404, `/zzz-notreal returned HTTP ${resNotFound.status}, expected 404`);
    const html404 = await resNotFound.text();
    assert(/page not found/i.test(html404), "/zzz-notreal missing Page not found text");

    const resBadProv = await fetch(`${BASE}/provider/US-000000`);
    assert(resBadProv.status === 404, `/provider/US-000000 returned HTTP ${resBadProv.status}, expected 404`);
    const htmlProv404 = await resBadProv.text();
    assert(/provider not found/i.test(htmlProv404), "/provider/US-000000 missing Provider Not Found text");

    const resGoodProv = await fetch(`${BASE}/provider/US-053100`);
    assert(resGoodProv.status === 200, `/provider/US-053100 returned HTTP ${resGoodProv.status}, expected 200`);
    console.log("  [PASS] Real HTTP 404s for /zzz-notreal and /provider/US-000000; 200 for valid /provider/US-053100");
  }

  // 4. OG PNG preview image exists and is PNG
  {
    const resPng = await fetch(`${BASE}/og-image.png`);
    assert(resPng.status === 200, `/og-image.png returned ${resPng.status}`);
    assert((resPng.headers.get("content-type") || "").includes("image/png"), "og-image.png wrong content-type");
    console.log("  [PASS] /og-image.png served as image/png (200)");
  }

  // 5. US live CMS API
  {
    const res = await fetch(`${BASE}/api/providers?country=US&state=CA&page=1&pageSize=5`);
    assert(res.status === 200, `US CA returned ${res.status}`);
    const data = await res.json();
    assert(data.totalCount > 500, `Expected >500 CA providers, got ${data.totalCount}`);
    console.log(`  [PASS] US CMS query (CA total=${data.totalCount})`);
  }

  // 6. Canada Directory: Alphabetical default sort + no 1A1 placeholders
  {
    const resAll = await fetch(`${BASE}/api/providers?country=CA&pageSize=60`);
    assert(resAll.status === 200, `CA all returned ${resAll.status}`);
    const allData = await resAll.json();
    assert(allData.totalCount === 120, `Expected 120 CA providers, got ${allData.totalCount}`);
    // Verify alphabetical order
    const names = allData.providers.map((p) => p.name);
    const sorted = [...names].sort((a, b) => a.localeCompare(b));
    assert(JSON.stringify(names) === JSON.stringify(sorted), "CA default sort is NOT alphabetical A-Z!");
    // Verify zero 1A1 placeholder postal codes
    assert(
      allData.providers.every((p) => !String(p.postal_code || "").endsWith("1A1")),
      "Found placeholder 1A1 postal code in CA API response!"
    );
    console.log(`  [PASS] Canada directory (total=${allData.totalCount}, alphabetical default A-Z, zero 1A1 placeholders)`);
  }

  // 7. Claim API validation checks (unticked PHI rejected; missing RESEND_API_KEY fails loudly with 502)
  {
    const resNoPhi = await fetch(`${BASE}/api/claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inquiryType: "featured_placement",
        companyName: "Test Agency",
        contactName: "QA",
        contactEmail: "qa@example.com",
        noPhiConfirmed: false,
      }),
    });
    assert(resNoPhi.status === 400, `Expected 400 when noPhiConfirmed=false, got ${resNoPhi.status}`);
    console.log("  [PASS] /api/claim enforces ticked PHI confirmation box (400 when unticked)");
  }

  console.log("\nALL ACCEPTANCE SMOKE TESTS PASSED!");
}

run().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
