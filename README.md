# homevisit.ai — US & Canada Home Health & Care Directory

An independent, neutral informational directory indexing **12,400+ Medicare-certified US home health agencies** (live via CMS Provider Data Catalog) and **Canadian provincial, accredited non-profit, and private-pay home care providers** across all **50 US states (+ DC & PR)** and **13 Canadian provinces & territories**.

## Key Features
- **United States Live Directory (`/us`, `/us/:state`)**: Live server-side search, ZIP/city/agency filtering, service filtering, CMS 5-star rating filtering, sorting, and pagination via CMS dataset `6jpm-sxkc`.
- **Canada Nationwide Directory (`/ca`, `/ca/:province`)**: Verified public provincial/territorial home care intake offices and major accredited home care organizations across all 13 jurisdictions, with provider-type and English/French language filters.
- **Provider Profile Pages (`/provider/:id`)**: Shareable URLs with full CMS clinical quality outcomes (timely care, mobility, bathing, breathing, medication management, hospital readmission benchmarks), click-to-call, Google Maps directions, and an interactive printable family call checklist.
- **Side-by-Side Comparison**: Save up to 4 US or Canadian providers locally (`localStorage`) and compare ratings, metrics, services, and contacts in one printable matrix.
- **US & Canada Care Guides (`/guides`)**: Practical navigation guides for US Medicare home health, Canadian provincial intake, and an 8-point agency vetting checklist.
- **For Agencies (`/for-agencies`)**: Transparent flat-fee placement inquiry, Canadian listing submission, and listing correction form backed by `/api/claim` with validation, honeypot spam protection, zero-PHI enforcement, and optional webhook forwarding.
- **Automated Canadian Data Pipeline**: `scripts/sync-canada.mjs` + `.github/workflows/sync-canada.yml` for weekly normalization, postal-code validation, and deduplication.
- **SEO & Production Ready**: Dynamic route titles & meta descriptions, auto-generated `public/sitemap.xml` (72 URLs), `robots.txt`, custom SVG favicon & OG image, and security/caching headers in `netlify.toml`.

## Local Development

```bash
npm install
npm run dev
```

Vite runs with `@netlify/vite-plugin`, serving both the React frontend and the `/api/providers` & `/api/claim` Netlify Functions locally on `http://localhost:5173`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server with Netlify Functions locally |
| `npm run build` | Validate Canadian data, regenerate sitemap, typecheck, and build `dist/` |
| `npm run typecheck` | Strict TypeScript check across `src/` and `netlify/functions/` |
| `npm run check:canada` | Validate `src/data/canadaSeed.json` schema, postal codes, and 13-jurisdiction coverage |
| `npm run sync:canada` | Normalize, deduplicate, sort, and save `src/data/canadaSeed.json` |
| `npm run generate:sitemap` | Regenerate `public/sitemap.xml` |

## Optional Environment Variables (Netlify)

Copy `.env.example` or configure these in **Netlify → Site configuration → Environment variables**:

- `CLAIM_WEBHOOK_URL` — Optional HTTPS webhook (Slack, Zapier, Make, Airtable, CRM) to forward incoming `/api/claim` agency inquiries.
- `SPONSORED_US_CCNS` — Optional comma-separated list of US CMS Certification Numbers (CCNs) to pin as flat-fee Sponsored listings (e.g., `053100,337001`).

## Deploy to Netlify

1. Push this repository to GitHub (or GitLab / Bitbucket).
2. In **Netlify**, select **Add new site → Import an existing project**.
3. Netlify reads `netlify.toml` automatically:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Functions directory:** `netlify/functions`
4. Connect your custom domain (`homevisit.ai`) and enable HTTPS.
