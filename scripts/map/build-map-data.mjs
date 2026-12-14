/**
 * Builds the TypeScript map data for the full-city Mashhad map.
 *
 * Inputs (scripts/map/.cache, not committed):
 *   geo/<relation>.json      OSM polygons from polygons.openstreetmap.fr
 *   roads/<relation>.json    OSM highways from Overpass
 *   admin.json               OSM admin relations level 9 (districts) and 11 (hoods)
 *   rates.json               medians computed by compute-rates.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const cache = path.join(here, ".cache");
const outDir = path.resolve(here, "../../src/features/valuation");
const districtDir = path.join(outDir, "districts");
fs.mkdirSync(districtDir, { recursive: true });

const VIEW_W = 1000;
const VIEW_H = 645;
const PAD = 18;
const QASEMABAD_DISTRICT_ID = "5714616";

const admin = JSON.parse(fs.readFileSync(path.join(cache, "admin.json"), "utf8"));
const rates = JSON.parse(fs.readFileSync(path.join(cache, "rates.json"), "utf8"));
const loadGeo = (id) => JSON.parse(fs.readFileSync(path.join(cache, "geo", `${id}.json`), "utf8"));
const loadRoads = (id) => JSON.parse(fs.readFileSync(path.join(cache, "roads", `${id}.json`), "utf8"));

function polygonParts(geo) {
  // -> [[outer, ...holes], ...]
  if (geo.type === "Polygon") return [geo.coordinates];
  return geo.coordinates;
}

function projectRaw([lon, lat], frame) {
  return [(lon - frame.minLon) * frame.kx, (frame.maxLat - lat)];
}

const cityGeo = loadGeo("5725142");
const allParts = polygonParts(cityGeo);
let minLon = Infinity;
let maxLon = -Infinity;
let minLat = Infinity;
let maxLat = -Infinity;
for (const part of allParts) {
  for (const [lon, lat] of part[0]) {
    minLon = Math.min(minLon, lon);
    maxLon = Math.max(maxLon, lon);
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
  }
}
const kx = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
const rawW = (maxLon - minLon) * kx;
const rawH = maxLat - minLat;
const scale = (VIEW_H - PAD * 2) / rawH;
const offsetX = (VIEW_W - rawW * scale) / 2;
const frame = { minLon, maxLat, kx, scale, offsetX, minLat, maxLon };

const toView = (lonlat) => {
  const [x, y] = projectRaw(lonlat, frame);
  return [round(x * scale + offsetX), round(y * scale + PAD)];
};

function round(value) {
  return Math.round(value * 10) / 10;
}

/** Douglas–Peucker on projected screen-space points. */
function simplify(points, tolerance) {
  if (points.length <= 2) return points;
  const tol2 = tolerance * tolerance;
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [first, last] = stack.pop();
    const [x1, y1] = points[first];
    const [x2, y2] = points[last];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    let best = -1;
    let bestDist = tol2;
    for (let i = first + 1; i < last; i += 1) {
      const [px, py] = points[i];
      let dist;
      if (len2 === 0) {
        dist = (px - x1) ** 2 + (py - y1) ** 2;
      } else {
        const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
        dist = (px - (x1 + t * dx)) ** 2 + (py - (y1 + t * dy)) ** 2;
      }
      if (dist > bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    if (best !== -1) {
      keep[best] = 1;
      stack.push([first, best], [best, last]);
    }
  }
  return points.filter((_, index) => keep[index]);
}

function closeRing(points) {
  if (!points.length) return points;
  const first = points[0];
  const last = points[points.length - 1];
  if (first[0] === last[0] && first[1] === last[1]) return points.slice(0, -1);
  return points;
}

function simplifyRing(ring, tolerance) {
  const projected = ring.map(toView);
  const closed = closeRing(projected);
  const simplified = simplify(closed, tolerance);
  if (simplified.length < 3) return [];
  return simplified;
}

function simplifyLine(line, tolerance) {
  const projected = line.map(toView);
  const simplified = simplify(projected, tolerance);
  return simplified.length >= 2 ? simplified : [];
}

function bboxOf(points) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of points) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return [x0, y0, x1, y1];
}

function ringArea(ring) {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    area += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return Math.abs(area / 2);
}

function ringCentroid(ring) {
  let cx = 0;
  let cy = 0;
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const cross = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    area += cross;
    cx += (ring[j][0] + ring[i][0]) * cross;
    cy += (ring[j][1] + ring[i][1]) * cross;
  }
  area /= 2;
  if (!area) {
    const n = ring.length;
    return [ring.reduce((sum, p) => sum + p[0], 0) / n, ring.reduce((sum, p) => sum + p[1], 0) / n];
  }
  return [cx / (6 * area), cy / (6 * area)];
}

const districts = admin.elements.filter((el) => el.tags?.admin_level === "9");
const hoodRooms = admin.elements.filter((el) => el.tags?.admin_level === "11");

// city outline (relation includes possible holes; keep all rings, render evenodd)
const cityOutline = allParts
  .map((part) => simplifyRing(part[0], 0.55))
  .filter((ring) => ring.length >= 3);

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const faNumber = (value) => String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);

function districtOrder(name) {
  const fa = name.replace(/[^\u06F0-\u06F9]/g, "");
  if (fa) {
    return Number(fa.replace(/[\u06F0-\u06F9]/g, (c) => String(c.charCodeAt(0) - 0x06f0)));
  }
  return 99;
}

const summaries = [];
const skippedQasemabadHoods = new Set();

for (const district of districts) {
  const id = String(district.id);
  const name = district.tags.name;
  const parts = polygonParts(loadGeo(id));
  const rings = parts.map((part) => simplifyRing(part[0], 0.45)).filter((ring) => ring.length >= 3);
  if (!rings.length) continue;
  const allPoints = rings.flat();
  const bbox = bboxOf(allPoints);
  const mainRing = rings.reduce((a, b) => (ringArea(b) > ringArea(a) ? b : a), rings[0]);
  const labelPoint = ringCentroid(mainRing).map(round);

  const hoods = hoodRooms
    .filter((hood) => rates.hoodRates[hood.id]?.districtId === id)
    .map((hood) => {
      const rate = rates.hoodRates[hood.id];
      return {
        id: String(hood.id),
        name: hood.tags.name,
        rate: Math.round(rate.sale * 10) / 10,
        rentRate: rate.rent === null ? null : Math.round(rate.rent * 10) / 10,
        rentApprox: Boolean(rate.rentApprox),
        samples: rate.saleSamples,
        rentSamples: rate.rentSamples,
        approx: Boolean(rate.saleApprox),
        point: ringCentroid(simplifyRing(polygonParts(loadGeo(hood.id))[0][0], 0.3)),
      };
    })
    .map((hood) => ({ ...hood, point: hood.point.map(round) }))
    .sort((a, b) => a.name.localeCompare(b.name, "fa"));

  for (const hood of hoods) if (id === QASEMABAD_DISTRICT_ID) skippedQasemabadHoods.add(hood.name);

  summaries.push({
    id,
    name,
    displayName: id === QASEMABAD_DISTRICT_ID ? "قاسم‌آباد" : name,
    sublabel: id === QASEMABAD_DISTRICT_ID ? "منطقه ۱۰ · شهرک غرب" : "مشهد",
    order: districtOrder(name),
    labelPoint,
    bbox,
    polygons: rings,
    hoods,
  });
}

summaries.sort((a, b) => a.order - b.order);

const detailDistricts = summaries.filter((item) => item.id !== QASEMABAD_DISTRICT_ID);
const report = [];
report.push(`city outline rings: ${cityOutline.length}, points ${cityOutline.reduce((n, r) => n + r.length, 0)}`);

const loaderEntries = [];
for (const district of detailDistricts) {
  const detail = { polygons: district.polygons, hoodPolygons: {}, roads: { major: [], minor: [] } };

  for (const hood of district.hoods) {
    const hoodGeo = loadGeo(hood.id);
    const rings = polygonParts(hoodGeo)
      .map((part) => simplifyRing(part[0], 0.22))
      .filter((ring) => ring.length >= 3);
    detail.hoodPolygons[hood.id] = rings;
  }

  const roadsJson = loadRoads(district.id);
  const majorTags = new Set(["motorway", "trunk", "primary", "secondary", "tertiary"]);
  for (const way of roadsJson.elements) {
    if (!Array.isArray(way.geometry) || way.geometry.length < 2) continue;
    const line = simplifyLine(
      way.geometry.map((point) => [point.lon, point.lat]),
      majorTags.has(way.tags?.highway) ? 0.22 : 0.26,
    );
    if (line.length < 2) continue;
    if (majorTags.has(way.tags?.highway)) detail.roads.major.push(line);
    else detail.roads.minor.push(line);
  }

  const source = `/**
 * نقشهٔ محله‌ها و معابر ${district.name} مشهد.
 * تولیدشده از OpenStreetMap (© OpenStreetMap contributors, ODbL).
 * این فایل به‌صورت تنبل (lazy) بارگذاری می‌شود.
 */
import type { DistrictDetail } from "../mashhadMapData";

const districtDetail: DistrictDetail = ${JSON.stringify(detail)};

export default districtDetail;
`;
  fs.writeFileSync(path.join(districtDir, `district-${district.id}.ts`), source, "utf8");
  const size = fs.statSync(path.join(districtDir, `district-${district.id}.ts`)).size;
  const points = detail.roads.major.concat(detail.roads.minor).reduce((n, line) => n + line.length, 0);
  report.push(
    `${district.name} (${district.id}): hoods ${district.hoods.length}, roads ${detail.roads.major.length} major / ${detail.roads.minor.length} minor, ${points} road points, ${(size / 1024).toFixed(0)}KB`,
  );
  loaderEntries.push(`  "${district.id}": () => import("./districts/district-${district.id}"),`);
}

const summaryWithoutPolygons = summaries.map((district) => ({
  id: district.id,
  name: district.name,
  displayName: district.displayName,
  sublabel: district.sublabel,
  labelPoint: district.labelPoint,
  bbox: district.bbox,
  polygons: district.polygons,
  hoods: district.id === QASEMABAD_DISTRICT_ID ? [] : district.hoods,
}));

const header = `/**
 * دادهٔ نقشهٔ کامل شهر مشهد — ۱۳ منطقهٔ شهرداری و محله‌های آن‌ها.
 *
 * تولیدشده از مرزهای اداری OpenStreetMap (© OpenStreetMap contributors, ODbL)
 * و آگهی‌های عمومی دیوار؛ نرخ‌ها میانهٔ قیمت هر متر مربع آپارتمان (میلیون تومان)
 * در ${"آذر ۱۴۰۵"} هستند. محله‌های کم‌نمونه با برآورد منطقه مشخص شده‌اند (approx).
 * این فایل را دستی ویرایش نکنید؛ scripts/map/build-map-data.mjs آن را می‌سازد.
 */

export type MapPoint = [number, number];

export interface MapHood {
  id: string;
  name: string;
  rate: number;
  rentRate: number | null;
  samples: number;
  rentSamples: number;
  approx: boolean;
  rentApprox: boolean;
  point: MapPoint;
}

export interface DistrictSummary {
  id: string;
  name: string;
  displayName: string;
  sublabel: string;
  labelPoint: MapPoint;
  bbox: [number, number, number, number];
  polygons: MapPoint[][];
  hoods: MapHood[];
}

export interface DistrictDetail {
  polygons: MapPoint[][];
  hoodPolygons: Record<string, MapPoint[][]>;
  roads: { major: MapPoint[][]; minor: MapPoint[][] };
}

export const MAP_DATA_MONTH_FA = "آذر ۱۴۰۵";
export const MAP_DATA_SOURCE_FA = "مرزها: OpenStreetMap · نرخ‌ها: میانهٔ آگهی‌های عمومی دیوار";
export const QASEMABAD_DISTRICT_ID = "${QASEMABAD_DISTRICT_ID}";

export const cityOutline: MapPoint[][] = ${JSON.stringify(cityOutline)};

export const mashhadDistricts: DistrictSummary[] = ${JSON.stringify(summaryWithoutPolygons)};

/** جزئیات هر منطقه هنگام انتخاب، جداگانه بارگذاری می‌شود. */
export const districtLoaders: Record<string, () => Promise<{ default: DistrictDetail }>> = {
${loaderEntries.join("\n")}
};
`;

fs.writeFileSync(path.join(outDir, "mashhadMapData.ts"), header, "utf8");
report.push(`mashhadMapData.ts: ${(fs.statSync(path.join(outDir, "mashhadMapData.ts")).size / 1024).toFixed(0)}KB`);
fs.writeFileSync(path.join(cache, "build-map-report.txt"), report.join("\n"), "utf8");
console.log(report.join("\n"));
console.log("skipped qasemabad hood names:", [...skippedQasemabadHoods].length);
