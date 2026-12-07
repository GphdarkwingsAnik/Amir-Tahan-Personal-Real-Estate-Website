/**
 * نقشهٔ شماتیک محدوده‌های مشهد برای برآوردگر قیمت.
 *
 * مختصات در یک بوم ۱۰۰۰×۷۲۰ تعریف شده‌اند (شمال = بالا، غرب = چپ) و
 * چندضلعی‌ها فقط برای انتخاب سریع محدوده به‌کار می‌روند؛ مرزهای دقیق
 * ثبتی نیستند.
 *
 * نرخ‌ها «میلیون تومان بر متر مربع» و میانهٔ قیمت آپارتمان در آذر ۱۴۰۵ است.
 * مبنا: میانهٔ آگهی‌های کیلید و دیدی‌بود و آگهی‌های فروش دیوار/شیپور
 * (بازبینی ۱۶ آذر ۱۴۰۵). برای محله‌هایی که میانهٔ عمومی نداشتند، نرخ نسبت
 * به محلهٔ مادر و آگهی‌های همان محدوده تنظیم شده است. این اعداد برای
 * برآورد اولیه‌اند و باید هر فصل با بازار روز کنترل شوند.
 */

export type Vec2 = [number, number];

export interface Neighborhood {
  name: string;
  rate: number;
  point: Vec2;
}

export interface ValuationArea {
  id: string;
  label: string;
  labelPoint: Vec2;
  polygon: Vec2[];
  neighborhoods: Neighborhood[];
}

export const MAP_VIEWBOX = { width: 1000, height: 720 } as const;

export const cityOutline: Vec2[] = [
  [80, 150], [60, 80], [200, 55], [360, 45], [520, 45], [680, 70],
  [840, 110], [910, 210], [870, 320], [900, 440], [820, 560],
  [680, 590], [540, 500], [430, 560], [300, 520], [240, 600],
  [120, 570], [60, 470], [50, 260],
];

export const mashhadAreas: ValuationArea[] = [
  {
    id: "elia",
    label: "الهیه",
    labelPoint: [155, 130],
    polygon: [[80, 150], [60, 80], [200, 55], [260, 110], [240, 190], [130, 220]],
    neighborhoods: [
      { name: "الهیه", rate: 124, point: [175, 135] },
      { name: "شهرک غرب", rate: 115, point: [105, 175] },
      { name: "فرهنگ‌شهر", rate: 135, point: [210, 185] },
    ],
  },
  {
    id: "ghasemabad",
    label: "قاسم‌آباد",
    labelPoint: [320, 115],
    polygon: [[260, 110], [200, 55], [360, 45], [430, 90], [400, 170], [300, 200], [240, 190]],
    neighborhoods: [
      { name: "قاسم‌آباد", rate: 105, point: [330, 130] },
      { name: "اندیشه", rate: 118, point: [270, 90] },
      { name: "شهرک شهید رجایی", rate: 65, point: [380, 120] },
    ],
  },
  {
    id: "khajehrabi",
    label: "خواجه‌ربیع",
    labelPoint: [470, 110],
    polygon: [[430, 90], [360, 45], [520, 45], [590, 110], [560, 180], [400, 170]],
    neighborhoods: [
      { name: "خواجه‌ربیع", rate: 45, point: [470, 120] },
      { name: "مصلی", rate: 85, point: [520, 90] },
      { name: "عنصری", rate: 240, point: [430, 145] },
    ],
  },
  {
    id: "tabarsi",
    label: "طبرسی",
    labelPoint: [650, 145],
    polygon: [[590, 110], [520, 45], [680, 70], [740, 140], [700, 220], [560, 180]],
    neighborhoods: [
      { name: "طبرسی شمالی", rate: 55, point: [640, 130] },
      { name: "طبرسی جنوبی", rate: 85, point: [610, 190] },
      { name: "فارغ‌التحصیلان", rate: 170, point: [670, 170] },
    ],
  },
  {
    id: "panjtan",
    label: "پنجتن",
    labelPoint: [810, 215],
    polygon: [[740, 140], [680, 70], [840, 110], [910, 210], [870, 320], [760, 290], [700, 220]],
    neighborhoods: [
      { name: "پنجتن", rate: 58, point: [800, 200] },
      { name: "شهید آوینی", rate: 85, point: [820, 270] },
      { name: "گلشهر", rate: 75, point: [750, 250] },
    ],
  },
  {
    id: "vakilabad",
    label: "وکیل‌آباد",
    labelPoint: [165, 265],
    polygon: [[80, 150], [130, 220], [240, 190], [300, 200], [320, 330], [240, 400], [120, 360], [50, 260]],
    neighborhoods: [
      { name: "وکیل‌آباد", rate: 95, point: [170, 270] },
      { name: "هفت‌تپه", rate: 105, point: [210, 320] },
      { name: "مهرآباد", rate: 62, point: [110, 300] },
    ],
  },
  {
    id: "hashemiyeh",
    label: "هاشمیه",
    labelPoint: [380, 255],
    polygon: [[300, 200], [400, 170], [450, 250], [430, 340], [320, 330]],
    neighborhoods: [
      { name: "هاشمیه", rate: 200, point: [380, 250] },
      { name: "صیاد شیرازی", rate: 155, point: [350, 300] },
      { name: "معلم", rate: 145, point: [405, 300] },
    ],
  },
  {
    id: "ahmadabad",
    label: "احمدآباد",
    labelPoint: [515, 265],
    polygon: [[450, 250], [560, 180], [620, 260], [600, 350], [520, 380], [430, 340]],
    neighborhoods: [
      { name: "احمدآباد", rate: 275, point: [520, 270] },
      { name: "جنت", rate: 163, point: [560, 300] },
      { name: "هنرستان", rate: 200, point: [470, 300] },
    ],
  },
  {
    id: "haram",
    label: "حرم",
    labelPoint: [685, 290],
    polygon: [[620, 260], [700, 220], [760, 290], [780, 380], [700, 430], [600, 350]],
    neighborhoods: [
      { name: "حرم مطهر", rate: 227, point: [680, 300] },
      { name: "بازار مرکزی", rate: 200, point: [640, 320] },
      { name: "نوغان", rate: 160, point: [720, 350] },
    ],
  },
  {
    id: "kohsangi",
    label: "کوهسنگی",
    labelPoint: [415, 405],
    polygon: [[240, 400], [320, 330], [430, 340], [520, 380], [540, 500], [430, 560], [300, 520]],
    neighborhoods: [
      { name: "کوهسنگی", rate: 205, point: [400, 400] },
      { name: "پردیس", rate: 118, point: [470, 430] },
      { name: "قائم", rate: 110, point: [340, 460] },
    ],
  },
  {
    id: "sajjad",
    label: "سجاد",
    labelPoint: [175, 455],
    polygon: [[120, 360], [240, 400], [300, 520], [240, 600], [120, 570], [60, 470]],
    neighborhoods: [
      { name: "سجاد", rate: 240, point: [180, 450] },
      { name: "بلوار فردوسی", rate: 179, point: [240, 500] },
      { name: "وکیل‌آباد جنوبی", rate: 150, point: [210, 540] },
    ],
  },
  {
    id: "malekabad",
    label: "ملک‌آباد",
    labelPoint: [690, 465],
    polygon: [[600, 350], [700, 430], [780, 380], [870, 320], [900, 440], [820, 560], [680, 590], [540, 500], [520, 380]],
    neighborhoods: [
      { name: "ملک‌آباد", rate: 330, point: [680, 470] },
      { name: "رسالت", rate: 78, point: [740, 500] },
      { name: "کلات", rate: 60, point: [620, 530] },
    ],
  },
];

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
