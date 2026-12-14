import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const cache = path.join(here, ".cache");
const admin = JSON.parse(fs.readFileSync(path.join(cache, "admin.json"), "utf8"));
const load = (id) => JSON.parse(fs.readFileSync(path.join(cache, "geo", `${id}.json`), "utf8"));
const sale = JSON.parse(fs.readFileSync(path.join(cache, "listings-sale.json"), "utf8"));
const rent = JSON.parse(fs.readFileSync(path.join(cache, "listings-rent.json"), "utf8"));

const RENT_TO_RAHN = 0.03;

function rings(geo) {
  const polys = geo.type === "Polygon" ? [geo.coordinates] : geo.coordinates;
  return polys.map((p) => p[0]);
}
function area(ring) {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return Math.abs(a / 2);
}
function centroid(ring) {
  let cx = 0, cy = 0, a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const cross = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    a += cross;
    cx += (ring[j][0] + ring[i][0]) * cross;
    cy += (ring[j][1] + ring[i][1]) * cross;
  }
  a /= 2;
  return [cx / (6 * a), cy / (6 * a)];
}
function pointInRing([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const districts = admin.elements
  .filter((el) => el.tags?.admin_level === "9")
  .map((el) => ({ id: String(el.id), name: el.tags.name, rings: rings(load(el.id)) }));

const hoods = admin.elements
  .filter((el) => el.tags?.admin_level === "11")
  .map((el) => {
    const rs = rings(load(el.id));
    const main = rs.reduce((a, b) => (area(b) > area(a) ? b : a), rs[0]);
    const center = centroid(main);
    const district = districts.find((d) => d.rings.some((r) => pointInRing(center, r)));
    return { id: String(el.id), name: el.tags.name, center, districtId: district?.id ?? null, districtName: district?.name ?? null };
  });

function normalize(name) {
  return String(name)
    .replace(/[\u064A\u0649]/g, "ی")
    .replace(/\u0643/g, "ک")
    .replace(/[\u200c\u200f\u200e\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/[ؤئ]/g, "ی")
    .replace(/[ةۀ]/g, "ه")
    .replace(/[()]/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const byNorm = new Map();
for (const h of hoods) {
  const key = normalize(h.name);
  if (!byNorm.has(key)) byNorm.set(key, []);
  byNorm.get(key).push(h);
}

function distance(a, b) {
  if (a === b) return 0;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[a.length][b.length];
}

function matchHood(divarName) {
  const raw = normalize(divarName);
  const variants = [raw];
  const words = raw.split(" ");
  for (let i = words.length - 1; i >= 1; i -= 1) variants.push(words.slice(0, i).join(" "));
  const cleaned = raw.replace(/^(شهرک|کوی|بلوار|خیابان|منطقه)\s+/, "");
  if (cleaned !== raw) variants.push(cleaned);
  for (const v of variants) {
    if (byNorm.has(v)) return byNorm.get(v);
  }
  // a known hood name appearing as a token inside the Divar label
  {
    const tokens = new Set(raw.split(" "));
    let best = null;
    for (const [key, list] of byNorm) {
      if (key.length < 4) continue;
      const parts = key.split(" ");
      if (parts.every((part) => tokens.has(part))) {
        if (!best || key.length > best.key.length) best = { key, list };
      }
    }
    if (best) return best.list;
  }
  // prefix match, longest hood name wins
  let best = null;
  for (const v of variants) {
    for (const [key, list] of byNorm) {
      if (key.length >= 4 && (v.startsWith(key) || key.startsWith(v))) {
        if (!best || key.length > best.key.length) best = { key, list };
      }
    }
  }
  if (best) return best.list;
  // fuzzy
  for (const v of variants) {
    if (v.length < 5) continue;
    let candidate = null;
    let bestDist = 3;
    for (const [key, list] of byNorm) {
      if (Math.abs(key.length - v.length) > 2) continue;
      const d = distance(v, key);
      if (d < bestDist) { bestDist = d; candidate = list; }
    }
    if (candidate) return candidate;
  }
  return null;
}

function enDigits(text) {
  return String(text)
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660));
}

function parsePrice(text) {
  if (!text) return null;
  const t = enDigits(text);
  if (/توافقی|بدون|رایگان/.test(t) && !/[\d]/.test(t)) return null;
  const m = t.match(/([\d][\d.,\s]*)/);
  if (!m) return null;
  let num = Number(m[1].replace(/[,\s]/g, ""));
  if (!Number.isFinite(num) || num <= 0) return null;
  if (/میلیارد/.test(t)) num *= 1_000_000_000;
  else if (/میلیون/.test(t)) num *= 1_000_000;
  if (num < 1000) return null;
  return num;
}

function parseArea(rec) {
  const text = enDigits(rec.title);
  let m = text.match(/([\d]{2,4}(?:\.\d+)?)\s*متر/);
  if (!m) m = text.match(/متراژ\s*([\d]{2,4})/);
  if (!m) return null;
  const value = Number(m[1]);
  return value >= 25 && value <= 500 ? value : null;
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function trimOutliers(values) {
  if (values.length < 4) return values;
  const med = median(values);
  return values.filter((v) => v >= med / 2.2 && v <= med * 2.2);
}

const parsed = { sale: [], rent: [] };
const unmatched = new Map();
const districtVolume = new Map();
function collect(records, kind) {
  for (const rec of records) {
    const sqm = parseArea(rec);
    if (!sqm) continue;
    const deposit = parsePrice(rec.top);
    const middle = parsePrice(rec.middle);
    let perSqm = null;
    if (kind === "sale") {
      if (!middle) continue;
      perSqm = middle / sqm / 1_000_000;
    } else {
      const rentMonthly = middle;
      const rahn = (deposit || 0) + (rentMonthly || 0) / RENT_TO_RAHN;
      if (!rahn) continue;
      perSqm = rahn / sqm / 1_000_000;
    }
    if (!(perSqm > 3 && perSqm < 400)) continue;
    const list = matchHood(rec.district);
    if (!list) {
      unmatched.set(rec.district, (unmatched.get(rec.district) || 0) + 1);
      continue;
    }
    for (const hood of list) {
      districtVolume.set(hood.districtId, (districtVolume.get(hood.districtId) || 0) + 1);
    }
    parsed[kind].push({ candidates: list, value: perSqm });
  }
}
collect(sale, "sale");
collect(rent, "rent");

// A few neighborhood names exist in more than one district. Divar has one label,
// so attach the listings to the same-named hood in the busiest district.
const chosen = new Map();
function resolve(candidates) {
  const key = candidates.map((h) => h.id).sort().join("|");
  if (chosen.has(key)) return chosen.get(key);
  let best = candidates[0];
  let bestVolume = -1;
  for (const hood of candidates) {
    const volume = districtVolume.get(hood.districtId) || 0;
    if (volume > bestVolume) {
      bestVolume = volume;
      best = hood;
    }
  }
  chosen.set(key, best);
  return best;
}

const matched = { sale: [], rent: [] };
for (const item of parsed.sale) matched.sale.push({ hood: resolve(item.candidates), value: item.value });
for (const item of parsed.rent) matched.rent.push({ hood: resolve(item.candidates), value: item.value });

const hoodStats = new Map();
for (const h of hoods) hoodStats.set(h.id, { hood: h, sale: [], rent: [] });
for (const item of matched.sale) hoodStats.get(item.hood.id).sale.push(item.value);
for (const item of matched.rent) hoodStats.get(item.hood.id).rent.push(item.value);

const districtStats = new Map();
for (const d of districts) districtStats.set(d.id, { sale: [], rent: [] });
for (const h of hoods) {
  const st = hoodStats.get(h.id);
  if (!h.districtId) continue;
  const ds = districtStats.get(h.districtId);
  ds.sale.push(...st.sale);
  ds.rent.push(...st.rent);
}

const districtRates = {};
for (const d of districts) {
  const ds = districtStats.get(d.id);
  const saleVals = trimOutliers(ds.sale);
  const rentVals = trimOutliers(ds.rent);
  districtRates[d.id] = {
    name: d.name,
    sale: median(saleVals),
    saleSamples: saleVals.length,
    rent: median(rentVals),
    rentSamples: rentVals.length,
  };
}
const citySale = trimOutliers(matched.sale.map((m) => m.value));
const cityRent = trimOutliers(matched.rent.map((m) => m.value));
const cityMedianSale = median(citySale);
const cityMedianRent = median(cityRent);

function pickValue(raw, districtValue, minSamples, lowBound, highBound) {
  const values = trimOutliers(raw);
  const local = median(values);
  const district = districtValue;
  if (
    values.length >= minSamples &&
    local &&
    district &&
    local >= district * lowBound &&
    local <= district * highBound
  ) {
    return { value: Math.round(local * 10) / 10, samples: values.length, approx: false };
  }
  return { value: district ?? null, samples: values.length, approx: true };
}

const hoodRates = {};
for (const h of hoods) {
  const st = hoodStats.get(h.id);
  const dr = h.districtId ? districtRates[h.districtId] : null;
  const sale = pickValue(st.sale, dr?.sale ?? cityMedianSale, 4, 0.5, 2);
  const rentRaw = pickValue(st.rent, dr?.rent ?? cityMedianRent, 3, 0.45, 2.2);
  let rent = rentRaw.value;
  let rentSamples = rentRaw.samples;
  let rentApprox = rentRaw.approx;
  if (!rent && sale.value) {
    rent = Math.round(sale.value * 0.09 * 10) / 10;
    rentApprox = true;
    rentSamples = 0;
  }
  hoodRates[h.id] = {
    name: h.name,
    districtId: h.districtId,
    sale: sale.value,
    saleSamples: sale.samples,
    saleApprox: sale.approx,
    rent: rent ? Math.round(rent * 10) / 10 : null,
    rentSamples,
    rentApprox,
  };
}

fs.writeFileSync(
  path.join(cache, "rates.json"),
  JSON.stringify({ generatedAt: new Date().toISOString(), districtRates, hoodRates, city: { sale: median(citySale), rent: median(cityRent), saleSamples: citySale.length, rentSamples: cityRent.length }, unmatched: [...unmatched.entries()].sort((a, b) => b[1] - a[1]) }, null, 1),
  "utf8",
);

const exact = Object.values(hoodRates).filter((r) => !r.saleApprox);
console.log("hoods", hoods.length, "exact sale rates", exact.length);
console.log("districts with >=5 sale samples", Object.values(districtRates).filter((r) => r.saleSamples >= 5).length, "/", districts.length);
console.log("city median sale", median(citySale)?.toFixed(1), "n=" + citySale.length, "| rent", median(cityRent)?.toFixed(1), "n=" + cityRent.length);
console.log("unmatched top", JSON.stringify([...unmatched.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15)));
