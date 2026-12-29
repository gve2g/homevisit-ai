#!/usr/bin/env node
/**
 * homevisit.ai — Canadian Provider Directory Normalization, Validation & Deduplication Script
 *
 * Usage:
 *   node scripts/sync-canada.mjs          # Normalize, deduplicate, and save src/data/canadaSeed.json
 *   node scripts/sync-canada.mjs --check  # Validate schema, postal codes, and duplicates without writing
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SEED_PATH = path.resolve(__dirname, "../src/data/canadaSeed.json");

const VALID_PROVINCES = new Set([
  "AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT",
]);

const VALID_CERTIFICATIONS = new Set([
  "Provincial Health",
  "Private-Pay",
  "Accredited Non-Profit",
]);

const SERVICE_SYNONYMS = new Map([
  ["home support", "Personal Support"],
  ["personal care", "Personal Support"],
  ["physical therapy", "Physiotherapy"],
  ["dementia", "Dementia Care"],
  ["memory care", "Dementia Care"],
  ["post-operative", "Post-Op Recovery"],
  ["respite", "Respite Care"],
  ["palliative", "Palliative Care"],
]);

function normalizePostalCode(raw) {
  const cleaned = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(cleaned)) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`;
  }
  return String(raw || "").trim().toUpperCase();
}

function normalizePhone(raw) {
  const str = String(raw || "").trim();
  if (str === "811" || str === "211") return str;
  const digits = str.replace(/\D/g, "");
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  if (digits.length === 11 && digits.startsWith("1")) {
    return `1-${digits.slice(1, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  return str;
}

function normalizeServices(list) {
  const seen = new Set();
  const out = [];
  for (const item of Array.isArray(list) ? list : []) {
    const trimmed = String(item || "").trim();
    if (!trimmed) continue;
    const mapped = SERVICE_SYNONYMS.get(trimmed.toLowerCase()) || trimmed;
    if (!seen.has(mapped)) {
      seen.add(mapped);
      out.push(mapped);
    }
  }
  return out;
}

function dedupeKey(p) {
  const phoneKey = String(p.phone || "").replace(/\D/g, "");
  const addrKey = `${p.street_address || ""}|${p.city || ""}|${p.state_province || ""}`
    .toLowerCase()
    .replace(/[^a-z0-9|]/g, "");
  return `${p.name.toLowerCase().trim()}::${phoneKey}::${addrKey}`;
}

function run() {
  const checkOnly = process.argv.includes("--check");
  const raw = fs.readFileSync(SEED_PATH, "utf8");
  const records = JSON.parse(raw);

  if (!Array.isArray(records)) {
    console.error("ERROR: canadaSeed.json must be a JSON array.");
    process.exit(1);
  }

  const errors = [];
  const seenIds = new Set();
  const seenKeys = new Set();
  const normalized = [];

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    const label = r?.provider_id || `index ${i}`;

    if (!r.provider_id || !r.name || r.country !== "CA") {
      errors.push(`[${label}] Missing provider_id, name, or invalid country (must be "CA").`);
    }
    if (!VALID_PROVINCES.has(r.state_province)) {
      errors.push(`[${label}] Invalid Canadian province/territory: "${r.state_province}".`);
    }
    if (!VALID_CERTIFICATIONS.has(r.certification_type)) {
      errors.push(`[${label}] Invalid certification_type: "${r.certification_type}".`);
    }
    if (!r.source_url || !/^https?:\/\//.test(r.source_url)) {
      errors.push(`[${label}] Invalid source_url: "${r.source_url}".`);
    }
    if (seenIds.has(r.provider_id)) {
      errors.push(`[${label}] Duplicate provider_id.`);
    }
    seenIds.add(r.provider_id);

    const postal = r.postal_code ? normalizePostalCode(r.postal_code) : "";
    if (postal) {
      if (!/^[A-Z]\d[A-Z] \d[A-Z]\d$/.test(postal)) {
        errors.push(`[${label}] Invalid Canadian postal code: "${r.postal_code}".`);
      }
      if (postal.endsWith(" 1A1")) {
        errors.push(`[${label}] Placeholder postal code ending in 1A1 is not allowed: "${postal}".`);
      }
    } else if (!r.coverage_area) {
      errors.push(`[${label}] Service-area-only record without postal_code must provide coverage_area.`);
    }

    const clean = {
      ...r,
      postal_code: postal,
      phone: normalizePhone(r.phone),
      ...(r.toll_free_phone ? { toll_free_phone: normalizePhone(r.toll_free_phone) } : {}),
      services: normalizeServices(r.services),
    };

    const key = dedupeKey(clean);
    if (seenKeys.has(key)) {
      if (checkOnly) {
        errors.push(`[${label}] Duplicate record detected by name/phone/address.`);
      }
      continue;
    }
    seenKeys.add(key);
    normalized.push(clean);
  }

  // Verify all 13 provinces & territories are represented
  const coveredProvinces = new Set(normalized.map((p) => p.state_province));
  const missingProvinces = [...VALID_PROVINCES].filter((p) => !coveredProvinces.has(p));
  if (missingProvinces.length > 0) {
    errors.push(`Missing coverage for provinces/territories: ${missingProvinces.join(", ")}`);
  }

  if (errors.length > 0) {
    console.error("Canadian directory validation failed:");
    for (const err of errors) console.error("  -", err);
    process.exit(1);
  }

  if (!checkOnly) {
    normalized.sort((a, b) => {
      if (a.state_province !== b.state_province) {
        return a.state_province.localeCompare(b.state_province);
      }
      return a.provider_id.localeCompare(b.provider_id);
    });
    fs.writeFileSync(SEED_PATH, `${JSON.stringify(normalized, null, 2)}\n`, "utf8");
  }

  console.log(
    `OK: ${normalized.length} Canadian providers validated across all ${coveredProvinces.size} provinces & territories.`
  );
}

run();
