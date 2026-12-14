import { toEnDigits, toFa } from "@/config/site";
import { getArea, getNeighborhood } from "./areas";

export type DeedStatus = "owned" | "endowment" | "pending";
export type ParkingType = "normal" | "obstructed" | "none";
export type Lighting = "direct" | "patio";

export interface ValuationForm {
  areaId: string;
  neighborhood: string;
  areaSqm: string;
  constructionYear: string;
  bedrooms: string;
  floor: string;
  unitsPerFloor: string;
  deed: DeedStatus;
  parking: ParkingType;
  elevator: boolean;
  storage: boolean;
  balcony: boolean;
  lighting: Lighting;
  phone: string;
}

export interface AppliedFactor {
  key: string;
  label: string;
  pct: number;
}

export interface ValuationResult {
  estimate: number;
  low: number;
  high: number;
  perSqm: number;
  rate: number;
  areaLabel: string;
  neighborhood: string;
  approx: boolean;
  samples: number;
  factors: AppliedFactor[];
}

export const propertyTypes = [
  { id: "apartment", label: "آپارتمان", icon: "home" as const },
  { id: "commercial", label: "تجاری", icon: "shop" as const, disabled: true },
  { id: "office", label: "اداری", icon: "building" as const, disabled: true },
  { id: "old-house", label: "کلنگی", icon: "hammer" as const, disabled: true },
  { id: "land", label: "مستقلات", icon: "plot" as const, disabled: true },
];

export const deedOptions: { id: DeedStatus; label: string; hint: string }[] = [
  { id: "owned", label: "دارای سند", hint: "سند رسمی و قابل انتقال" },
  { id: "endowment", label: "سند اوقافی", hint: "با شرایط و اجاره‌بهای مشخص" },
  { id: "pending", label: "سند در دست اقدام", hint: "نوساز یا در حال اداری" },
];

export const parkingOptions: { id: ParkingType; label: string; hint: string }[] = [
  { id: "normal", label: "پارکینگ غیرمزاحم", hint: "دسترسی مستقل و راحت" },
  { id: "obstructed", label: "پارکینگ مزاحم", hint: "نیازمند جابه‌جایی خودرو" },
  { id: "none", label: "بدون پارکینگ", hint: "فاقد جای پارک اختصاصی" },
];

export function currentPersianYear(): number {
  try {
    const formatted = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric" }).format(
      new Date(),
    );
    const year = Number(toEnDigits(formatted).replace(/[^\d]/g, ""));
    return year >= 1300 && year <= 1500 ? year : 1405;
  } catch {
    return 1405;
  }
}

export function constructionYearOptions(): number[] {
  const current = currentPersianYear();
  return Array.from({ length: 46 }, (_, index) => current - index);
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

function factor(key: string, label: string, multiplier: number): { key: string; label: string; multiplier: number } {
  return { key, label, multiplier };
}

export function estimateValuation(form: ValuationForm): ValuationResult | null {
  const area = getArea(form.areaId);
  if (!area) return null;
  const neighborhood = getNeighborhood(area, form.neighborhood) ?? area.neighborhoods[0];
  const sqm = Number(toEnDigits(form.areaSqm));
  if (!Number.isFinite(sqm) || sqm <= 0) return null;

  const year = Number(toEnDigits(form.constructionYear));
  const current = currentPersianYear();
  const age = Number.isFinite(year) && year > 0 ? clamp(current - year, 0, 60) : 25;
  const floor = clamp(Number(toEnDigits(form.floor)) || 0, -1, 40);
  const units = clamp(Number(toEnDigits(form.unitsPerFloor)) || 1, 1, 30);

  const factors = [
    factor("age", "سن بنا", clamp(1.03 - age * 0.0075, 0.6, 1.03)),
    factor("area", "متراژ مفید", 1 - clamp((sqm - 90) * 0.00035, -0.015, 0.05)),
    factor("floor", "طبقه واحد", 1 + floor * 0.005),
    factor("units", "تعداد واحد در طبقه", 1 - (units - 1) * 0.01),
    factor(
      "parking",
      "پارکینگ",
      form.parking === "normal" ? 1 : form.parking === "obstructed" ? 0.96 : 0.92,
    ),
    factor("elevator", "آسانسور", form.elevator ? 1.02 : 1),
    factor("storage", "انباری", form.storage ? 1.015 : 1),
    factor("balcony", "بالکن", form.balcony ? 1.015 : 1),
    factor("lighting", "نورگیری", form.lighting === "direct" ? 1.02 : 0.98),
    factor("deed", "نوع سند", form.deed === "owned" ? 1 : form.deed === "endowment" ? 0.93 : 0.96),
  ];

  const totalFactor = factors.reduce((product, item) => product * item.multiplier, 1);
  const raw = neighborhood.rate * 1_000_000 * sqm * totalFactor;
  const estimate = roundTo(raw, 10_000_000);
  const low = roundTo(estimate * 0.93, 50_000_000);
  const high = roundTo(estimate * 1.07, 50_000_000);

  return {
    estimate,
    low,
    high,
    perSqm: Math.round(estimate / sqm),
    rate: neighborhood.rate,
    areaLabel: area.label,
    neighborhood: neighborhood.name,
    approx: Boolean(neighborhood.approx),
    samples: neighborhood.samples ?? 0,
    factors: factors
      .filter((item) => Math.abs(item.multiplier - 1) >= 0.001)
      .map((item) => ({
        key: item.key,
        label: item.label,
        pct: Math.round((item.multiplier - 1) * 1000) / 10,
      })),
  };
}

export function formatNumber(value: number): string {
  return toFa(Math.round(value).toLocaleString("en-US"));
}

export function formatPercent(pct: number): string {
  const sign = pct > 0 ? "+" : pct < 0 ? "−" : "";
  return `${sign}${toFa(Math.abs(pct).toLocaleString("fa-IR", { maximumFractionDigits: 1 }))}٪`;
}

export function formatMillions(value: number): string {
  const millions = value / 1_000_000;
  return `${toFa(millions.toLocaleString("fa-IR", { maximumFractionDigits: 1 }))} میلیون`;
}

export function formatCompactToman(value: number): string {
  if (value >= 1_000_000_000) {
    const billions = Math.round((value / 1_000_000_000) * 100) / 100;
    return `${toFa(billions.toLocaleString("fa-IR"))} میلیارد تومان`;
  }
  return `${formatNumber(value)} تومان`;
}
