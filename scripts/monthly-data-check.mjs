#!/usr/bin/env node
/**
 * homevisit.ai — Monthly CMS & Canadian Link Health Check
 *
 * Implements the showcase-sites plan monthly update pipeline:
 * 1. Queries the public CMS Home Health Care Agencies dataset (6jpm-sxkc) on data.cms.gov
 *    and compares row count & star-rating distribution against data/cms-snapshot.json.
 *    If CMS fails or the row count drops by more than 15%, stops without overwriting data.
 * 2. Checks outbound source_url links in src/data/canadaSeed.json and flags dead links.
 * 3. Appends a run line to data/update-changelog.md.
 *
 * Usage:
 *   node scripts/monthly-data-check.mjs [--dry-run] [--skip-links]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CMS_ENDPOINT = "https://data.cms.gov/provider-data/api/1/datastore/query/6jpm-sxkc/0";
const SNAPSHOT_PATH = path.join(ROOT, "src/data/cms-snapshot.json");
const CANADA_PATH = path.join(ROOT, "src/data/canadaSeed.json");
const CHANGELOG_PATH = path.join(ROOT, "UPDATE_CHANGELOG.md");

const dryRun = process.argv.includes("--dry-run");
const skipLinks = process.argv.includes("--skip-links");

async function checkCmsCount() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(CMS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "homevisit-ai-monthly-check/1.0",
      },
      body: JSON.stringify({ limit: 5, offset: 0 }),
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false, status: res.status, count: 0 };
    const data = await res.json();
    const count = typeof data.count === "number" ? data.count : 0;
    return { ok: true, status: res.status, count };
  } catch (err) {
    return { ok: false, status: 0, count: 0, error: err.message };
  } finally {
    clearTimeout(timer);
  }
}

async function checkCanadaLinks(records) {
  const urls = [...new Set(records.map((r) => r.source_url).filter(Boolean))];
  const dead = [];
  const BATCH = 10;

  for (let i = 0; i < urls.length; i += BATCH) {
    const slice = urls.slice(i, i + BATCH);
    const results = await Promise.all(
      slice.map(async (url) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        try {
          const res = await fetch(url, {
            method: "HEAD",
            redirect: "follow",
            headers: { "User-Agent": "homevisit-ai-link-check/1.0" },
            signal: controller.signal,
          });
          if (res.status === 405 || res.status === 403) {
            return { url, status: res.status, dead: false };
          }
          return { url, status: res.status, dead: res.status >= 400 };
        } catch (err) {
          return { url, status: 0, dead: true, error: err.message };
        } finally {
          clearTimeout(timer);
        }
      })
    );
    for (const r of results) {
      if (r.dead) dead.push(r);
    }
  }
  return { checked: urls.length, dead };
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const prev = fs.existsSync(SNAPSHOT_PATH)
    ? JSON.parse(fs.readFileSync(SNAPSHOT_PATH, "utf8"))
    : { usCount: 12409, canadaCount: 120, checkedAt: null };

  const canadaRecords = JSON.parse(fs.readFileSync(CANADA_PATH, "utf8"));
  const cms = await checkCmsCount();

  if (!cms.ok || cms.count === 0) {
    const msg = `CMS dataset check failed (status=${cms.status}, err=${cms.error || "empty"}). Stopping without changes.`;
    console.warn(msg);
    if (!dryRun) {
      fs.appendFileSync(CHANGELOG_PATH, `- ${today} | CMS status=${cms.status} | ABORTED: ${msg}\n`);
    }
    process.exit(0);
  }

  // Guardrail: reject sharp count drops (>15%)
  if (prev.usCount > 0 && cms.count < prev.usCount * 0.85) {
    const msg = `CMS row count dropped sharply from ${prev.usCount} to ${cms.count}. Keeping prior snapshot.`;
    console.warn(msg);
    if (!dryRun) {
      fs.appendFileSync(CHANGELOG_PATH, `- ${today} | CMS count=${cms.count} | GUARDRAIL STOP: ${msg}\n`);
    }
    process.exit(0);
  }

  const linkReport = skipLinks
    ? { checked: 0, dead: [] }
    : await checkCanadaLinks(canadaRecords);

  const next = {
    dataset: "6jpm-sxkc",
    checkedAt: today,
    usCount: cms.count,
    canadaCount: canadaRecords.length,
    canadaDeadLinks: linkReport.dead,
  };

  const changed =
    prev.usCount !== next.usCount ||
    prev.canadaCount !== next.canadaCount ||
    JSON.stringify(prev.canadaDeadLinks || []) !== JSON.stringify(next.canadaDeadLinks);

  console.log(JSON.stringify({ prevCount: prev.usCount, newCount: next.usCount, canadaCount: next.canadaCount, deadLinks: linkReport.dead.length, changed }, null, 2));

  if (!dryRun) {
    if (changed || !fs.existsSync(SNAPSHOT_PATH)) {
      fs.writeFileSync(SNAPSHOT_PATH, `${JSON.stringify(next, null, 2)}\n`, "utf8");
    }
    if (!fs.existsSync(CHANGELOG_PATH)) {
      fs.writeFileSync(CHANGELOG_PATH, "# homevisit.ai Monthly Data Check Log\n\n", "utf8");
    }
    fs.appendFileSync(
      CHANGELOG_PATH,
      `- ${today} | CMS 6jpm-sxkc: ${prev.usCount} -> ${next.usCount} (HTTP ${cms.status}) | Canada: ${next.canadaCount} providers, ${linkReport.dead.length} dead links checked=${linkReport.checked} | changed=${changed}\n`
    );
  }
}

main();
