import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const cache = path.join(here, ".cache");
const admin = JSON.parse(fs.readFileSync(path.join(cache, "admin.json"), "utf8"));
const ids = admin.elements
  .filter((el) => el.tags?.admin_level === "9")
  .map((el) => String(el.id));

const ENDPOINT = process.env.OVERPASS || "https://maps.mail.ru/osm/tools/overpass/api/interpreter";
const dir = path.join(cache, "roads");
fs.mkdirSync(dir, { recursive: true });

const query = (id) => `[out:json][timeout:240];
rel(${id});
map_to_area->.a;
way(area.a)["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street)$"];
out tags geom;`;

async function one(id, attempt = 0) {
  const file = path.join(dir, `${id}.json`);
  if (fs.existsSync(file) && fs.statSync(file).size > 2000) return `cached ${id}`;
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "tahanam-map-build/1.0" },
      body: new URLSearchParams({ data: query(id) }),
      signal: AbortSignal.timeout(260000),
    });
    const text = await res.text();
    if (!res.ok || !text.trim().startsWith("{")) throw new Error(res.status + " " + text.slice(0, 120));
    JSON.parse(text);
    fs.writeFileSync(file, text, "utf8");
    return `ok ${id} ${(fs.statSync(file).size / 1024).toFixed(0)}KB`;
  } catch (error) {
    if (attempt < 2) {
      await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
      return one(id, attempt + 1);
    }
    return `FAIL ${id} ${error.message}`;
  }
}

const queue = [...ids];
const out = [];
const workers = Array.from({ length: 2 }, async () => {
  while (queue.length) {
    const id = queue.shift();
    const msg = await one(id);
    out.push(msg);
    console.log(msg);
  }
});
await Promise.all(workers);
console.log("done", ids.length, "failures", out.filter((m) => m.startsWith("FAIL")).length);
