#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, "../public/sitemap.xml");
const BASE = "https://homevisit.ai";

const US_CODES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA",
  "KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM",
  "NY","NC","ND","OH","OK","OR","PA","PR","RI","SC","SD","TN","TX","UT","VT","VA",
  "WA","WV","WI","WY",
];

const CA_CODES = ["AB","BC","MB","NB","NL","NS","NT","NU","ON","PE","QC","SK","YT"];

const urls = [
  { loc: "/", priority: "1.0", changefreq: "weekly" },
  { loc: "/acquire", priority: "0.9", changefreq: "weekly" },
  { loc: "/us", priority: "0.9", changefreq: "weekly" },
  { loc: "/ca", priority: "0.9", changefreq: "weekly" },
  { loc: "/guides", priority: "0.8", changefreq: "monthly" },
  { loc: "/for-agencies", priority: "0.7", changefreq: "monthly" },
  { loc: "/about", priority: "0.6", changefreq: "monthly" },
  { loc: "/legal", priority: "0.4", changefreq: "yearly" },
  ...US_CODES.map((c) => ({ loc: `/us/${c}`, priority: "0.8", changefreq: "weekly" })),
  ...CA_CODES.map((c) => ({ loc: `/ca/${c}`, priority: "0.8", changefreq: "weekly" })),
];

const today = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${BASE}${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

fs.writeFileSync(OUT_PATH, xml, "utf8");
console.log(`Generated sitemap.xml with ${urls.length} URLs.`);
