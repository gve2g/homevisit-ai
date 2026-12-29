# homevisit.ai — Deployment & Automated Operations Handover

## 1. Operational Strategy
- **Domain Sale:** Every page displays a slim sale banner linking to `/acquire`, which links to the Afternic listing (`https://www.afternic.com/domain/homevisit.ai`) and emails acquisition inquiries directly to `hello@newmanual.ca` via Resend (`DOMAIN INQUIRY` subject, `Reply-To` set to the sender).
- **Directory Model:** Passive, automated informational directory with prominent non-affiliation and non-endorsement disclaimers (`42 U.S.C. § 1320b-10`). Zero PHI collected. Cookie-free analytics via Plausible.
- **US Data:** Server-side proxy (`POST`) to the public CMS Provider Data Catalog API (`6jpm-sxkc`), indexing 12,400+ Medicare-certified agencies across all 50 states, DC, and Puerto Rico with full clinical quality metrics.
- **Canadian Data:** Validated JSON directory (`src/data/canadaSeed.json`) covering all 10 provinces and 3 territories (provincial/territorial public home care intake offices, accredited non-profits, and private-pay providers), sorted alphabetically A–Z by default.

## 2. Automated Canadian Directory Sync & Validation
- Validation & normalization script: `scripts/sync-canada.mjs` (`npm run sync:canada` / `npm run check:canada`).
- Scheduled GitHub Action: `.github/workflows/sync-canada.yml` runs weekly on Mondays and on PRs touching `src/data/canadaSeed.json`.

## 3. Publish to Netlify (Production)
1. Configure `RESEND_API_KEY` (and optional `RESEND_FROM_EMAIL` / `CLAIM_TO_EMAIL`) in Netlify Environment Variables.
2. Deploy preview first (`netlify deploy`) — deploy preview URLs are exempt from the `homevisit-ai.netlify.app -> homevisit.ai` 301 redirect in `public/_redirects`.
3. Run `node scripts/smoke-test.mjs <preview-url>` and verify live email delivery for all inquiry types.
4. Promote to production (`netlify deploy --prod`) and re-run `node scripts/smoke-test.mjs https://homevisit.ai`.
