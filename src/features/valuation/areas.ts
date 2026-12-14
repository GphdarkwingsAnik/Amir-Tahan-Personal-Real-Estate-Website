/**
 * دادهٔ محدوده‌ها و محله‌های برآوردگر قیمت.
 *
 * نقشهٔ کامل شهر مشهد (۱۳ منطقهٔ شهرداری) با مرزها و معابر واقعی
 * OpenStreetMap ساخته شده است؛ قاسم‌آباد نسخهٔ تفصیلی قبلی خود را دارد
 * (نگاه کنید به mapData.ts). نرخ‌ها «میلیون تومان بر متر مربع» برای
 * آذر ۱۴۰۵ هستند و از میانهٔ آگهی‌های عمومی به‌دست آمده‌اند.
 */

import {
  MAP_VIEWBOX as MAP_DATA_VIEWBOX,
  majorRoads,
  minorRoads,
  neighborhoodMap,
  qasemabadOutline,
} from "./mapData";
import {
  QASEMABAD_DISTRICT_ID,
  cityOutline,
  districtLoaders,
  mashhadDistricts,
} from "./mashhadMapData";

export { QASEMABAD_DISTRICT_ID, cityOutline, districtLoaders, mashhadDistricts };
export type { DistrictDetail, DistrictSummary, MapHood, MapPoint } from "./mashhadMapData";

export type Vec2 = [number, number];

export interface Neighborhood {
  /** شناسهٔ محله در OpenStreetMap، برای اتصال هندسهٔ تنبل‌بار. */
  id?: string;
  name: string;
  /** نرخ فروش، میلیون تومان بر متر مربع. */
  rate: number;
  point: Vec2;
  polygon: Vec2[];
  /** لنگر رهن کامل، میلیون تومان بر متر مربع (اگر از آگهی‌ها محاسبه شده باشد). */
  rentRate?: number;
  /** نرخ فروش از میانگین منطقه برآورد شده است. */
  approx?: boolean;
  /** نرخ رهن از میانگین منطقه یا نسبت قیمت فروش برآورد شده است. */
  rentApprox?: boolean;
  /** تعداد نمونه‌های فروش. */
  samples?: number;
  /** تعداد نمونه‌های رهن و اجاره. */
  rentSamples?: number;
}

export interface ValuationArea {
  id: string;
  label: string;
  sublabel: string;
  labelPoint: Vec2;
  polygon: Vec2[];
  neighborhoods: Neighborhood[];
  /** کادر محدوده در بوم نقشه: [x0, y0, x1, y1]. */
  bbox?: [number, number, number, number];
}

export const MAP_VIEWBOX = MAP_DATA_VIEWBOX;

export const mapRoads = { major: majorRoads, minor: minorRoads };

export const qasemabad: ValuationArea = {
  id: "ghasemabad",
  label: "قاسم‌آباد",
  sublabel: "شهرک غرب",
  labelPoint: [500, 330],
  polygon: qasemabadOutline,
  neighborhoods: neighborhoodMap,
};

const districtAreas: ValuationArea[] = mashhadDistricts
  .filter((district) => district.id !== QASEMABAD_DISTRICT_ID)
  .map((district) => ({
    id: district.id,
    label: district.name,
    sublabel: district.sublabel,
    labelPoint: district.labelPoint,
    polygon: [],
    bbox: district.bbox,
    neighborhoods: district.hoods.map((hood) => ({
      id: hood.id,
      name: hood.name,
      rate: hood.rate,
      point: hood.point,
      polygon: [],
      rentRate: hood.rentRate ?? undefined,
      rentApprox: hood.rentRate === null || hood.rentApprox,
      samples: hood.samples,
      rentSamples: hood.rentSamples,
    })),
  }));

export const mashhadAreas: ValuationArea[] = [qasemabad, ...districtAreas];

/** منطقهٔ شهرداری متناظر با قاسم‌آباد در نقشهٔ شهر. */
export const qasemabadDistrict = mashhadDistricts.find(
  (district) => district.id === QASEMABAD_DISTRICT_ID,
);

export function getArea(id: string): ValuationArea | undefined {
  return mashhadAreas.find((area) => area.id === id);
}

export function getNeighborhood(area: ValuationArea, name: string): Neighborhood | undefined {
  return area.neighborhoods.find((item) => item.name === name);
}

export function pointInRing(point: Vec2, ring: Vec2[]): boolean {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const onEdge =
      Math.abs((x - xi) * (yj - yi) - (y - yi) * (xj - xi)) < 1e-9 &&
      x >= Math.min(xi, xj) - 1e-9 &&
      x <= Math.max(xi, xj) + 1e-9 &&
      y >= Math.min(yi, yj) - 1e-9 &&
      y <= Math.max(yi, yj) + 1e-9;
    if (onEdge) return true;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function findAreaAt(point: Vec2): ValuationArea | null {
  return mashhadAreas.find((area) => area.polygon.length > 0 && pointInRing(point, area.polygon)) ?? null;
}

export function findNeighborhoodAt(
  area: ValuationArea,
  point: Vec2,
): Neighborhood | undefined {
  return area.neighborhoods.find(
    (item) => item.polygon.length > 0 && pointInRing(point, item.polygon),
  );
}

export function nearestNeighborhood(area: ValuationArea, point: Vec2): Neighborhood {
  let best = area.neighborhoods[0];
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const item of area.neighborhoods) {
    const dx = item.point[0] - point[0];
    const dy = item.point[1] - point[1];
    const distance = dx * dx + dy * dy;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = item;
    }
  }
  return best;
}

export function polygonPoints(polygon: Vec2[]): string {
  return polygon.map(([x, y]) => `${x},${y}`).join(" ");
}

export function polygonPath(polygon: Vec2[]): string {
  return polygon.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join(" ") + " Z";
}

/** مسیر ترکیبی چند حلقه (برای مناطق چندبخشی و حفره‌ها با fillRule="evenodd"). */
export function polygonsPath(polygons: Vec2[][]): string {
  return polygons.map(polygonPath).join(" ");
}
