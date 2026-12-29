# homevisit.ai — US & Canada Home Health & Care Directory

An independent, neutral informational directory indexing **12,400+ Medicare-certified US home health agencies** (via the public CMS Provider Data Catalog) and **120 Canadian provincial, accredited non-profit, and private-pay home care providers** across all **50 US states (+ DC & PR)** and **10 provinces and 3 territories of Canada**.

## Key Features
- **Domain Acquisition (`/acquire`)**: Persistent sale banner across all pages and dedicated acquisition landing page linking to the Afternic listing (`https://www.afternic.com/domain/homevisit.ai`) plus a direct inquiry form emailing `hello@newmanual.ca` with `DOMAIN INQUIRY` subjects and `Reply-To` set to the sender.
- **United States Directory (`/us`, `/us/:state`)**: Server-side search, ZIP/city/agency filtering, service filtering, CMS 5-star rating filtering, sorting, and pagination via CMS dataset `6jpm-sxkc`.
- **Canada Nationwide Directory (`/ca`, `/ca/:province`)**: Provincial/territorial public home care intake offices, accredited non-profits, and private-pay home care providers across all 10 provinces and 3 territories, ordered alphabetically A–Z by default with optional private-first/public-first sorting and live category tabs.
- **Provider Profile Pages (`/provider/:id`)**: Shareable URLs backed by `netlify/functions/provider-page.mts` returning real HTTP 200 for valid agencies and real HTTP 404 for unknown IDs, with full CMS clinical quality outcomes and a printable family call checklist.
- **Build-Time SEO Prerendering**: All **73 sitemap URLs** plus `404.html` are prerendered at build time with per-page titles, meta descriptions, canonical URLs, 1200×630 PNG social preview (`og-image.png`), H1s, and the first 24 state/province agency listings in raw HTML before JavaScript executes.
- **Cookie-Free Analytics**: Integrated with **Plausible Analytics** (tracking `/acquire` visits, Afternic clicks, and inquiry submissions without cookies).
- **Automated Canadian Data Pipeline**: `scripts/sync-canada.mjs` + `.github/workflows/sync-canada.yml` for weekly normalization, postal-code validation (rejecting placeholder `1A1` codes), and deduplication.

## Local Development

```bash
npm install
npm run dev
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server with Netlify Functions locally |
| `npm run build` | Validate Canadian data, regenerate sitemap, typecheck, build `dist/`, and prerender all 73 pages |
| `npm run typecheck` | Strict TypeScript check across `src/` and `netlify/functions/` |
| `npm run check:canada` | Validate `src/data/canadaSeed.json` schema and 10 provinces + 3 territories coverage |
| `npm run sync:canada` | Normalize, deduplicate, sort, and save `src/data/canadaSeed.json` |
| `npm run prerender` | Prerender all 73 sitemap URLs + `404.html` into `dist/` |
| `npm run smoke` | Run acceptance smoke tests against a preview or production URL |

## Environment Variables (Netlify)

Configure in **Netlify → Project configuration → Environment variables** (see `.env.example`):

- `RESEND_API_KEY` — Required for live email delivery from `/api/claim`.
- `CLAIM_TO_EMAIL` — Recipient inbox (defaults to `hello@newmanual.ca`).
- `RESEND_FROM_EMAIL` — Verified Resend sender address (defaults to `homevisit.ai <inquiries@homevisit.ai>`).
- `CLAIM_WEBHOOK_URL` — Optional secondary webhook.
- `SPONSORED_US_CCNS` — Optional comma-separated US CMS Certification Numbers (CCNs) for flat-fee Sponsored placement.
