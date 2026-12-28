#!/usr/bin/env node
/**
 * End-to-end smoke test against a running Vite + Netlify Functions server.
 * Usage: node scripts/smoke-test.mjs http://127.0.0.1:5173
 */
const BASE = (process.argv[2] || "http://127.0.0.1:5173").replace(/\/$/, "");

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`);
  }
}

async function run() {
  console.log(`Running end-to-end smoke tests against ${BASE}...`);

  // 1. HTML routes (home + SPA deep routes)
  for (const route of ["/", "/us/CA", "/ca/ON", "/guides", "/for-agencies", "/about", "/legal"]) {
    const res = await fetch(`${BASE}${route}`);
    assert(res.status === 200, `${route} returned HTTP ${res.status}`);
    const html = await res.text();
    assert(html.includes("homevisit.ai"), `${route} missing homevisit.ai title/markup`);
  }
  console.log("  [PASS] All 7 HTML & SPA routes return 200");

  // 2. US Live CMS API: California paginated
  {
    const res = await fetch(`${BASE}/api/providers?country=US&state=CA&page=1&pageSize=5`);
    assert(res.status === 200, `US CA returned ${res.status}`);
    const data = await res.json();
    assert(data.totalCount > 500, `Expected >500 CA providers, got ${data.totalCount}`);
    assert(data.providers.length === 5, `Expected 5 paged providers, got ${data.providers.length}`);
    const first = data.providers[0];
    assert(first.provider_id.startsWith("US-"), `Invalid US provider_id: ${first.provider_id}`);
    assert(first.country === "US", "Country should be US");
    assert(first.cms_metrics !== undefined, "Missing cms_metrics on US provider");
    console.log(`  [PASS] US live CMS query (CA total=${data.totalCount}, first="${first.name}")`);
  }

  // 3. US Live CMS API: Rating + Service + Sort
  {
    const res = await fetch(
      `${BASE}/api/providers?country=US&state=NY&minRating=4&service=Nursing&sort=rating_desc&pageSize=5`
    );
    assert(res.status === 200, `US NY filtered returned ${res.status}`);
    const data = await res.json();
    assert(data.providers.length > 0, "Expected rated NY nursing providers");
    for (const p of data.providers) {
      assert(p.quality_rating !== null && p.quality_rating >= 4, `Rating < 4: ${p.quality_rating}`);
      assert(p.services.includes("Nursing"), "Missing Nursing service");
    }
    console.log(`  [PASS] US CMS filtering (NY 4+ stars Nursing: ${data.totalCount} matches)`);
  }

  // 4. US Live CMS API: ZIP prefix search
  {
    const res = await fetch(`${BASE}/api/providers?country=US&q=902&pageSize=5`);
    assert(res.status === 200, `US ZIP search returned ${res.status}`);
    const data = await res.json();
    assert(data.totalCount > 0, "Expected ZIP 902* matches");
    assert(
      data.providers.every((p) => p.postal_code.startsWith("902")),
      "ZIP search returned non-matching postal code"
    );
    console.log(`  [PASS] US ZIP prefix search (902*: ${data.totalCount} matches)`);
  }

  // 5. US Single Provider Detail Lookup (?id=US-053100)
  {
    const res = await fetch(`${BASE}/api/providers?id=US-053100`);
    assert(res.status === 200, `US single lookup returned ${res.status}`);
    const data = await res.json();
    assert(data.provider?.provider_id === "US-053100", "Mismatch on US-053100");
    console.log(`  [PASS] US single provider detail lookup ("${data.provider.name}")`);
  }

  // 6. Canada Directory: Full, BC Private Agencies, & Provincial/Language Filtering
  {
    const resAll = await fetch(`${BASE}/api/providers?country=CA&pageSize=50`);
    assert(resAll.status === 200, `CA all returned ${resAll.status}`);
    const allData = await resAll.json();
    assert(allData.totalCount >= 100, `Expected >=100 CA providers, got ${allData.totalCount}`);

    const resBc = await fetch(`${BASE}/api/providers?country=CA&state=BC&pageSize=50`);
    const bcData = await resBc.json();
    assert(bcData.totalCount >= 45, `Expected >=45 BC providers, got ${bcData.totalCount}`);
    assert(
      bcData.facets && bcData.facets.privatePay >= 40,
      `Expected >=40 BC Private-Pay agencies, got ${bcData.facets?.privatePay}`
    );
    assert(
      bcData.providers[0]?.certification_type === "Private-Pay",
      `Expected BC default sort to lead with Private-Pay, got ${bcData.providers[0]?.certification_type}`
    );

    const resQc = await fetch(`${BASE}/api/providers?country=CA&state=QC&language=French`);
    const qcData = await resQc.json();
    assert(qcData.totalCount >= 5, `Expected >=5 French QC providers, got ${qcData.totalCount}`);

    const resOne = await fetch(`${BASE}/api/providers?id=CA-ON-001`);
    assert(resOne.status === 200, `CA single lookup returned ${resOne.status}`);
    const oneData = await resOne.json();
    assert(oneData.provider?.city === "Toronto", "CA-ON-001 should be in Toronto");
    console.log(
      `  [PASS] Canada directory (total=${allData.totalCount}, BC=${bcData.totalCount} [${bcData.facets.privatePay} private], QC French=${qcData.totalCount}, detail OK)`
    );
  }

  // 7. Claim API validation & submission
  {
    const badRes = await fetch(`${BASE}/api/claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companyName: "Test", contactEmail: "not-an-email" }),
    });
    assert(badRes.status === 400, `Expected 400 for invalid email, got ${badRes.status}`);

    const okRes = await fetch(`${BASE}/api/claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inquiryType: "featured_placement",
        companyName: "Smoke Test Home Care",
        contactName: "QA Runner",
        contactEmail: "qa@example.com",
        country: "CA",
        stateProvince: "ON",
        city: "Toronto",
        website: "https://example.com",
        noPhiConfirmed: true,
      }),
    });
    assert(okRes.status === 200, `Expected 200 for valid claim, got ${okRes.status}`);
    const okData = await okRes.json();
    assert(okData.ok === true && /^HV-\d{8}-[A-Z0-9]{4}$/.test(okData.referenceId), "Invalid claim response");
    console.log(`  [PASS] Claim API validation & submission (ref=${okData.referenceId})`);
  }

  console.log("\nALL END-TO-END SMOKE TESTS PASSED!");
}

run().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
