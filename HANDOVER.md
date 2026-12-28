# homevisit.ai — Deployment & Automated Operations Handover

## 1. Operational Strategy
- **Model:** Passive, automated informational directory with prominent non-affiliation and non-endorsement disclaimers (`42 U.S.C. § 1320b-10`). Zero PHI collected.
- **Monetization:** Flat-fee "Sponsored" placement clearly badged and pinned above organic regional results, independent of leads, clicks, or patient volume.
- **US Data:** Live server-side proxy (`POST`) to the public CMS Provider Data Catalog API (`6jpm-sxkc`), indexing 12,400+ Medicare-certified agencies across all 50 states, DC, and Puerto Rico with full clinical quality metrics. No API key required.
- **Canadian Data:** Validated JSON directory (`src/data/canadaSeed.json`) covering all 13 provinces & territories (provincial/territorial public home care intake offices, accredited non-profits, and private-pay providers).

## 2. Automated Canadian Directory Sync & Validation
- Validation & normalization script: `scripts/sync-canada.mjs` (`npm run sync:canada` / `npm run check:canada`).
- Scheduled GitHub Action: `.github/workflows/sync-canada.yml` runs weekly on Mondays and on PRs touching `src/data/canadaSeed.json`.
- To add new Canadian providers, append records following `src/types/provider.ts` and run `npm run sync:canada`.

## 3. Publish to Netlify (Production)
1. Initialize/verify Git and push to GitHub:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/homevisit-ai.git
   git push -u origin main
   ```
2. In **Netlify**, click **Add new site → Import an existing project** and select the repo.
3. Netlify reads `netlify.toml` automatically (`npm run build`, publish `dist/`, functions `netlify/functions/`), deploys `/api/providers` and `/api/claim`, and applies security & cache headers.
4. *(Optional)* Add `CLAIM_WEBHOOK_URL` and/or `SPONSORED_US_CCNS` in Netlify Environment Variables (see `.env.example`).
5. Connect your custom domain (`homevisit.ai`) in **Netlify → Domain management**.
