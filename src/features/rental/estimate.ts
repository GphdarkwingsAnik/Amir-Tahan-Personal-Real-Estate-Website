import { toEnDigits, toFa } from "@/config/site";
import { getArea, getNeighborhood } from "@/features/valuation/areas";
import { getRentalAnchor, RENT_TO_RAHN_RATIO } from "./rentalData";

export type ParkingType = "normal" | "obstructed" | "none";
export type Lighting = "direct" | "patio";
export type Furnishing = "empty" | "semi" | "full";
export type Flooring = "ceramic" | "parquet" | "moquette";
export type Cabinet = "mdf" | "wood" | "metal";
export type RentalScenarioId = "full" | "balanced" | "light";

export interface RentalForm {
  areaId: string;
  neighborhood: string;
  areaSqm: string;
  constructionYear: string;
  bedrooms: string;
  floor: string;
  unitsPerFloor: string;
  parking: ParkingType;
  elevator: boolean;
  storage: boolean;
  balcony: boolean;
  lighting: Lighting;
  furnishing: Furnishing;
  flooring: Flooring;
  cabinet: Cabinet;
  phone: string;
}

export interface AppliedFactor {
  key: string;
  label: string;
  pct: number;
}

export interface RentalScenario {
  id: RentalScenarioId;
  label: string;
  hint: string;
  rahn: number;
  rent: number;
  rahnLow: number;
  rahnHigh: number;
  rentLow: number;
  rentHigh: number;
  recommended: boolean;
}

export interface RentalResult {
  rahnFull: number;
  rahnFullLow: number;
  rahnFullHigh: number;
  perSqmRahn: number;
  rate: number;
  samples: number;
  areaLabel: string;
  neighborhood: string;
  approx: boolean;
  sqm: number;
  factors: AppliedFactor[];
  scenarios: RentalScenario[];
  recommended: RentalScenario;
}

export const rentalPropertyTypes = [
  { id: "apartment", label: "آپارتمان", icon: "home" as const },
  { id: "commercial", label: "تجاری", icon: "shop" as const, disabled: true },
  { id: "office", label: "اداری", icon: "building" as const, disabled: true },
  { id: "old-house", label: "کلنگی", icon: "hammer" as const, disabled: true },
  { id: "land", label: "مستقلات", icon: "plot" as const, disabled: true },
];

export const furnishingOptions: { id: Furnishing; label: string; hint: string }[] = [
  { id: "empty", label: "خالی", hint: "بدون مبلمان و لوازم" },
  { id: "semi", label: "نیمه‌مبله", hint: "لوازم اصلی زندگی" },
  { id: "full", label: "مبله", hint: "آمادهٔ سکونت کامل" },
];

export const parkingOptions: { id: ParkingType; label: string; hint: string }[] = [
  { id: "normal", label: "پارکینگ غیرمزاحم", hint: "دسترسی مستقل و راحت" },
  { id: "obstructed", label: "پارکینگ مزاحم", hint: "نیازمند جابه‌جایی خودرو" },
  { id: "none", label: "بدون پارکینگ", hint: "فاقد جای پارک اختصاصی" },
];

export const flooringOptions: { id: Flooring; label: string; hint: string }[] = [
  { id: "ceramic", label: "سرامیک", hint: "نگهداری آسان و مقاوم" },
  { id: "parquet", label: "پارکت", hint: "پوشش چوبی و حس گرم‌تر" },
  { id: "moquette", label: "موکت", hint: "پوشش نرم و کم‌صدا" },
];

export const cabinetOptions: { id: Cabinet; label: string; hint: string }[] = [
  { id: "mdf", label: "ام‌دی‌اف", hint: "پوشش پرکاربرد و اقتصادی" },
  { id: "wood", label: "چوب", hint: "ساختار طبیعی و بادوام" },
  { id: "metal", label: "فلز", hint: "مقاوم در برابر رطوبت" },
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

function factor(
  key: string,
  label: string,
  multiplier: number,
): { key: string; label: string; multiplier: number } {
  return { key, label, multiplier };
}

const scenarioShares: { id: RentalScenarioId; label: string; hint: string; share: number }[] = [
  {
    id: "full",
    label: "رهن کامل",
    hint: "بدون اجارهٔ ماهانه؛ مناسب سرمایه‌گذار",
    share: 1,
  },
  {
    id: "balanced",
    label: "ترکیب پیشنهادی",
    hint: "۶۰٪ رهن + ۴۰٪ اجاره؛ تعادل نقدینگی و هزینهٔ ماهانه",
    share: 0.6,
  },
  {
    id: "light",
    label: "کمودیعه",
    hint: "۲۰٪ رهن + ۸۰٪ اجاره؛ مناسب نقدینگی محدود",
    share: 0.2,
  },
];

export function estimateRental(form: RentalForm): RentalResult | null {
  const area = getArea(form.areaId);
  if (!area) return null;
  const neighborhood = getNeighborhood(area, form.neighborhood) ?? area.neighborhoods[0];
  const sqm = Number(toEnDigits(form.areaSqm));
  if (!Number.isFinite(sqm) || sqm <= 0) return null;

  const anchor = getRentalAnchor(
    neighborhood.name,
    neighborhood.rate,
    neighborhood.rentRate,
    neighborhood.rentSamples,
    area.id === "ghasemabad",
  );
  const year = Number(toEnDigits(form.constructionYear));
  const current = currentPersianYear();
  const age = Number.isFinite(year) && year > 0 ? clamp(current - year, 0, 60) : 25;
  const floor = clamp(Number(toEnDigits(form.floor)) || 0, -1, 40);
  const units = clamp(Number(toEnDigits(form.unitsPerFloor)) || 1, 1, 30);

  const factors = [
    factor("age", "سن بنا", clamp(1.02 - age * 0.006, 0.68, 1.02)),
    factor("area", "متراژ مفید", 1 - clamp((sqm - 85) * 0.0003, -0.015, 0.035)),
    factor("floor", "طبقه واحد", 1 + clamp(floor, -1, 15) * 0.004),
    factor("units", "تعداد واحد در طبقه", 1 - (units - 1) * 0.008),
    factor(
      "parking",
      "پارکینگ",
      form.parking === "normal" ? 1 : form.parking === "obstructed" ? 0.96 : 0.9,
    ),
    factor("elevator", "آسانسور", form.elevator ? 1.02 : 1),
    factor("storage", "انباری", form.storage ? 1.01 : 1),
    factor("balcony", "بالکن", form.balcony ? 1.01 : 1),
    factor("lighting", "نورگیری", form.lighting === "direct" ? 1.015 : 0.985),
    factor(
      "furnishing",
      "وضعیت تحویل",
      form.furnishing === "full" ? 1.09 : form.furnishing === "semi" ? 1.04 : 1,
    ),
    // جزئی از پریمیوم تعمیرات (۵ تا ۱۵ درصد اجاره) — پارکت و کابینت چوبی
    // رو به بالا، موکت و کابینت فلزی رو به پایین؛ سرامیک و ام‌دی‌اف مبنا.
    factor(
      "flooring",
      "جنس کف",
      form.flooring === "parquet" ? 1.04 : form.flooring === "moquette" ? 0.96 : 1,
    ),
    factor(
      "cabinet",
      "جنس کابینت",
      form.cabinet === "wood" ? 1.03 : form.cabinet === "metal" ? 0.97 : 1,
    ),
  ];

  const totalFactor = factors.reduce((product, item) => product * item.multiplier, 1);
  const raw = anchor.rahnFullPerSqm * 1_000_000 * sqm * totalFactor;
  const rahnFull = roundTo(raw, 5_000_000);
  const lowBase = raw * 0.92;
  const highBase = raw * 1.08;

  const scenarios: RentalScenario[] = scenarioShares.map((definition) => {
    const rahn = roundTo(rahnFull * definition.share, 5_000_000);
    const rahnLow = roundTo(lowBase * definition.share, 5_000_000);
    const rahnHigh = roundTo(highBase * definition.share, 5_000_000);
    const rent =
      definition.share === 1
        ? 0
        : roundTo((rahnFull - rahn) * RENT_TO_RAHN_RATIO, 500_000);
    const rentLow =
      definition.share === 1
        ? 0
        : Math.max(0, roundTo((lowBase - rahnLow) * RENT_TO_RAHN_RATIO, 500_000));
    const rentHigh =
      definition.share === 1
        ? 0
        : roundTo((highBase - rahnHigh) * RENT_TO_RAHN_RATIO, 500_000);
    return {
      id: definition.id,
      label: definition.label,
      hint: definition.hint,
      rahn,
      rent,
      rahnLow,
      rahnHigh,
      rentLow,
      rentHigh,
      recommended: definition.id === "balanced",
    };
  });

  return {
    rahnFull,
    rahnFullLow: roundTo(lowBase, 5_000_000),
    rahnFullHigh: roundTo(highBase, 5_000_000),
    perSqmRahn: Math.round(rahnFull / sqm),
    rate: anchor.rahnFullPerSqm,
    samples: anchor.samples,
    approx: Boolean(neighborhood.rentApprox),
    areaLabel: area.label,
    neighborhood: neighborhood.name,
    sqm,
    factors: factors
      .filter((item) => Math.abs(item.multiplier - 1) >= 0.001)
      .map((item) => ({
        key: item.key,
        label: item.label,
        pct: Math.round((item.multiplier - 1) * 1000) / 10,
      })),
    scenarios,
    recommended:
      scenarios.find((item) => item.recommended) ??
      scenarios[0],
  };
}

export function formatNumber(value: number): string {
  return toFa(Math.round(value).toLocaleString("en-US"));
}

export function formatPercent(pct: number): string {
  const sign = pct > 0 ? "+" : pct < 0 ? "−" : "";
  return `${sign}${toFa(Math.abs(pct).toLocaleString("fa-IR", { maximumFractionDigits: 1 }))}٪`;
}

export function formatToman(value: number): string {
  return `${formatNumber(value)} تومان`;
}

export function formatShortToman(value: number): string {
  const parts = shortTomanParts(value);
  return `${parts.number} ${parts.unit}`;
}

export function shortTomanParts(value: number): { number: string; unit: string } {
  if (value >= 1_000_000_000) {
    const billions = Math.round((value / 1_000_000_000) * 100) / 100;
    return {
      number: toFa(billions.toLocaleString("fa-IR", { maximumFractionDigits: 2 })),
      unit: "میلیارد تومان",
    };
  }
  const millions = Math.round((value / 1_000_000) * 10) / 10;
  return {
    number: toFa(millions.toLocaleString("fa-IR", { maximumFractionDigits: 1 })),
    unit: "میلیون تومان",
  };
}

export function formatRent(value: number): string {
  if (value <= 0) return "بدون اجاره";
  return formatShortToman(value);
}
