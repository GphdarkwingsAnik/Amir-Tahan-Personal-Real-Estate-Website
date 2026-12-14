/**
 * Download administrative polygons for Mashhad from polygons.openstreetmap.fr.
 * Input: .cache/admin.json (Overpass relation list with Persian names).
 * Output: .cache/geo/<relationId>.json
 *
 * Usage: node scripts/map/fetch-polygons.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const cache = path.join(here, ".cache");
const geoDir = path.join(cache, "geo");
fs.mkdirSync(geoDir, { recursive: true });

const admin = JSON.parse(fs.readFileSync(path.join(cache, "admin.json"), "utf8"));
const CITY_RELATION_ID = 5725142;
const wanted = admin.elements.filter((el) => {
  const lvl = el.tags?.admin_level;
  return el.type === "relation" && (lvl === "9" || lvl === "11");
});
if (!wanted.some((el) => Number(el.id) === CITY_RELATION_ID)) {
  wanted.push({ id: CITY_RELATION_ID, type: "relation", tags: { name: "شهر مشهد" } });
}

const api = (id) => `https://polygons.openstreetmap.fr/get_geojson.py?id=${id}&params=0`;

async function fetchOne(el, attempt = 0) {
  const file = path.join(geoDir, `${el.id}.json`);
  if (fs.existsSync(file) && fs.statSync(file).size > 50) return "cached";
  try {
    const res = await fetch(api(el.id), {
      headers: { "User-Agent": "tahanam-map-build/1.0 (contact: tahanam.info)" },
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const text = await res.text();
    if (!text.trim().startsWith("{")) throw new Error("not json: " + text.slice(0, 80));
    JSON.parse(text);
    fs.writeFileSync(file, text, "utf8");
    return "ok";
  } catch (error) {
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      return fetchOne(el, attempt + 1);
    }
    return "FAIL " + el.id + " " + el.tags?.name + " :: " + error.message;
  }
}

const queue = [...wanted];
const failures = [];
let done = 0;
const workers = Array.from({ length: 4 }, async () => {
  while (queue.length) {
    const el = queue.shift();
    const result = await fetchOne(el);
    done += 1;
    if (result.startsWith("FAIL")) failures.push(result);
    if (done % 20 === 0) console.log(`progress ${done}/${wanted.length}`);
  }
});
await Promise.all(workers);
console.log(`done ${wanted.length}, failures ${failures.length}`);
for (const f of failures) console.log(f);
