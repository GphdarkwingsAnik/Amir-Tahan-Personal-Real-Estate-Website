/**
 * دادهٔ محدوده ها و محله های برآوردگر قیمت.
 *
 * در نسخهٔ فعلی تنها محدودهٔ قاسم‌آباد (شهرک غرب مشهد) فعال است و مرزها،
 * محله‌ها و معابر آن از دادهٔ واقعی OpenStreetMap گرفته شده‌اند (نگاه کنید به
 * mapData.ts). نرخ‌ها «میلیون تومان بر متر مربع» برای آذر ۱۴۰۵ هستند.
 */

import {
  MAP_VIEWBOX as MAP_DATA_VIEWBOX,
  majorRoads,
  minorRoads,
  neighborhoodMap,
  qasemabadOutline,
} from "./mapData";

export type Vec2 = [number, number];

export interface Neighborhood {
  name: string;
  rate: number;
  point: Vec2;
  polygon: Vec2[];
}

export interface ValuationArea {
  id: string;
  label: string;
  sublabel: string;
  labelPoint: Vec2;
  polygon: Vec2[];
  neighborhoods: Neighborhood[];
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

export const mashhadAreas: ValuationArea[] = [qasemabad];

export const comingSoonAreas = [
  "احمدآباد",
  "هاشمیه",
  "الهیه",
  "سجاد",
  "ملک‌آباد",
  "وکیل‌آباد",
  "کوهسنگی",
  "حرم",
] as const;

export function getArea(id: string): ValuationArea | undefined {
  return mashhadAreas.find((area) => area.id === id);
}

export function getNeighborhood(area: ValuationArea, name: string): Neighborhood | undefined {
  return area.neighborhoods.find((item) => item.name === name);
}

function pointInRing(point: Vec2, ring: Vec2[]): boolean {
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
  return mashhadAreas.find((area) => pointInRing(point, area.polygon)) ?? null;
}

export function findNeighborhoodAt(
  area: ValuationArea,
  point: Vec2,
): Neighborhood | undefined {
  return area.neighborhoods.find((item) => pointInRing(point, item.polygon));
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
