import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const cache = path.join(here, ".cache");
const rates = JSON.parse(fs.readFileSync(path.join(cache, "rates.json"), "utf8"));
const admin = JSON.parse(fs.readFileSync(path.join(cache, "admin.json"), "utf8"));
const districts = admin.elements.filter((el) => el.tags?.admin_level === "9");
const hoods = admin.elements.filter((el) => el.tags?.admin_level === "11");
const dName = new Map(districts.map((d) => [String(d.id), d.tags.name]));
const out = [];
out.push("== DISTRICTS ==");
for (const d of districts) {
  const r = rates.districtRates[d.id];
  out.push(`${d.tags.name} (${d.id}) | sale ${r.sale?.toFixed(1)} n=${r.saleSamples} | rent ${r.rent?.toFixed(1)} n=${r.rentSamples}`);
}
out.push("");
out.push("== CITY ==");
out.push(JSON.stringify(rates.city));
out.push("");
out.push("== HOODS WITH >=3 SALE SAMPLES ==");
const rows = Object.entries(rates.hoodRates)
  .map(([id, r]) => ({ id, ...r }))
  .filter((r) => r.saleSamples >= 3)
  .sort((a, b) => (a.districtId || "").localeCompare(b.districtId || "") || b.saleSamples - a.saleSamples);
for (const r of rows) {
  out.push(`${dName.get(r.districtId) || "?"} | ${r.name} (${r.id}) | sale ${r.sale.toFixed(1)} n=${r.saleSamples} | rent ${r.rent ? r.rent.toFixed(1) : "-"} n=${r.rentSamples}`);
}
out.push("");
out.push("== DUPLICATE NAMES ==");
const byName = new Map();
for (const el of hoods) {
  const n = el.tags.name;
  if (!byName.has(n)) byName.set(n, []);
  byName.get(n).push(el.id);
}
for (const [n, ids] of byName) if (ids.length > 1) out.push(`${n}: ${ids.map((id) => id + "=" + dName.get(rates.hoodRates[id].districtId)).join(", ")}`);
fs.writeFileSync(path.join(cache, "rates-report.txt"), out.join("\n"), "utf8");
console.log("report written");
