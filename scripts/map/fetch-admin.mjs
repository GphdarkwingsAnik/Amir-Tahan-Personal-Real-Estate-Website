/**
 * Fetches Mashhad administrative relations from Overpass and writes .cache/admin.json.
 *
 * Keeps the 13 municipal districts (admin_level 9, named «منطقه …» or «منطقه ثامن»)
 * and all 195 neighborhoods (admin_level 11) plus the city relation itself.
 * osmtags only; geometry is fetched separately by fetch-polygons.mjs.
 *
 * Usage:
 *   node scripts/map/fetch-admin.mjs [output.json]
 *
 * Data © OpenStreetMap contributors, ODbL. Overpass query uses the urban bbox
 * (drawn from the city relation) to avoid loading all of Razavi Khorasan.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const cache = path.join(here, ".cache");
fs.mkdirSync(cache, { recursive: true });

const ENDPOINT = process.env.OVERPASS || "https://maps.mail.ru/osm/tools/overpass/api/interpreter";
const CITY_RELATION_ID = 5725142;
const out = process.argv[2] || path.join(cache, "admin.json");

const query = `[out:json][timeout:180];
rel["boundary"="administrative"]["admin_level"~"^(7|9|11)$"](36.18,59.42,36.50,59.73);
out tags;`;

async function request(attempt = 0) {
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "tahanam-map-build/1.0",
      },
      body: new URLSearchParams({ data: query }),
      signal: AbortSignal.timeout(200000),
    });
    const text = await res.text();
    if (!res.ok || !text.trim().startsWith("{")) {
      throw new Error(`Overpass ${res.status}: ${text.slice(0, 200)}`);
    }
    const parsed = JSON.parse(text);
    if (parsed.remark) throw new Error(`Overpass remark: ${parsed.remark}`);
    return parsed;
  } catch (error) {
    if (attempt < 3) {
      const wait = 4000 * 2 ** attempt;
      console.log(`retry in ${wait / 1000}s — ${error.message.split("\n")[0]}`);
      await new Promise((resolve) => setTimeout(resolve, wait));
      return request(attempt + 1);
    }
    throw error;
  }
}

const json = await request();

const isDistrict = (el) => {
  if (el.tags?.admin_level !== "9") return false;
  const name = el.tags?.name ?? "";
  return name.startsWith("منطقه ") || name === "منطقه ثامن";
};

const elements = json.elements.filter(
  (el) =>
    el.type === "relation" &&
    (el.id === CITY_RELATION_ID ||
      isDistrict(el) ||
      el.tags?.admin_level === "11"),
);

fs.writeFileSync(out, JSON.stringify({ elements }, null, 2), "utf8");
const districts = elements.filter((el) => el.tags?.admin_level === "9").length;
const hoods = elements.filter((el) => el.tags?.admin_level === "11").length;
console.log(`wrote ${out}: ${districts} districts, ${hoods} neighborhoods, ${elements.length} relations`);
