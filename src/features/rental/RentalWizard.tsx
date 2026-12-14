import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { toEnDigits, toFa } from "@/config/site";
import { isValidMobile, normalizeMobile, submitLead } from "@/lib/leads";
import { cn } from "@/utils/cn";
import { MashhadMap } from "@/features/valuation/MashhadMap";
import {
  getArea,
  getNeighborhood,
  mashhadAreas,
  type Neighborhood,
  type ValuationArea,
  type Vec2,
} from "@/features/valuation/areas";
import { trackEvent } from "@/lib/track";
import { RentalResultPanel } from "./RentalResultPanel";
import {
  cabinetOptions,
  constructionYearOptions,
  currentPersianYear,
  estimateRental,
  flooringOptions,
  formatShortToman,
  furnishingOptions,
  parkingOptions,
  rentalPropertyTypes,
  type Cabinet,
  type Flooring,
  type Furnishing,
  type Lighting,
  type ParkingType,
  type RentalForm,
  type RentalResult,
} from "./estimate";

const DRAFT_KEY = "at-rental-draft-v1";
const EASE = [0.22, 1, 0.36, 1] as const;
const TOTAL_STEPS = 5;

interface WizardState {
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

const emptyState: WizardState = {
  areaId: "",
  neighborhood: "",
  areaSqm: "",
  constructionYear: "",
  bedrooms: "",
  floor: "",
  unitsPerFloor: "",
  parking: "normal",
  elevator: true,
  storage: true,
  balcony: true,
  lighting: "direct",
  furnishing: "empty",
  flooring: "ceramic",
  cabinet: "mdf",
  phone: "",
};

const steps = [
  { n: 1, label: "موقعیت ملک" },
  { n: 2, label: "سال ساخت" },
  { n: 3, label: "مشخصات بنا" },
  { n: 4, label: "امکانات و تحویل" },
  { n: 5, label: "بازبینی" },
];

function loadDraft(): WizardState {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return emptyState;
    const parsed = JSON.parse(raw) as Partial<WizardState>;
    const area = getArea(parsed.areaId ?? "");
    const neighborhood =
      area && parsed.neighborhood && getNeighborhood(area, parsed.neighborhood)
        ? parsed.neighborhood
        : "";
    return {
      ...emptyState,
      ...parsed,
      areaId: area?.id ?? "",
      neighborhood,
      parking: parkingOptions.some((item) => item.id === parsed.parking) ? parsed.parking! : "normal",
      furnishing: furnishingOptions.some((item) => item.id === parsed.furnishing)
        ? parsed.furnishing!
        : "empty",
      flooring: flooringOptions.some((item) => item.id === parsed.flooring)
        ? parsed.flooring!
        : "ceramic",
      cabinet: cabinetOptions.some((item) => item.id === parsed.cabinet)
        ? parsed.cabinet!
        : "mdf",
      lighting: parsed.lighting === "patio" ? "patio" : "direct",
    };
  } catch {
    return emptyState;
  }
}

function numeric(value: string): number {
  const cleaned = toEnDigits(value).replace(/[^\d-]/g, "");
  if (cleaned === "" || cleaned === "-") return Number.NaN;
  return Number(cleaned);
}

function sanitizeNumeric(value: string, allowNegative = false): string {
  const latin = toEnDigits(value);
  const negative = allowNegative && latin.trim().startsWith("-");
  const digits = latin.replace(/[^\d]/g, "").slice(0, 4);
  return negative && digits ? `-${digits}` : digits;
}

function sanitizePhone(value: string): string {
  return toEnDigits(value).replace(/[^\d]/g, "").slice(0, 11);
}

function validateNumeric(
  value: string,
  min: number,
  max: number,
  unit: string,
): string | undefined {
  const n = numeric(value);
  if (!Number.isFinite(n)) return "این مقدار را وارد کنید.";
  if (n < min || n > max) return `مقدار باید بین ${toFa(min)} و ${toFa(max)} ${unit} باشد.`;
  return undefined;
}

export function RentalWizard() {
  const reduce = useReducedMotion();
  const [state, setState] = useState<WizardState>(loadDraft);
  const [mapPoint, setMapPoint] = useState<Vec2 | null>(null);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ data: RentalResult; form: RentalForm } | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const mounted = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
    } catch {
      /* حافظه مرورگر در دسترس نیست — فرم همچنان کار می‌کند */
    }
  }, [state]);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    trackEvent("wizard_step", { step });
    headingRef.current?.focus({ preventScroll: true });
    const timer = window.setTimeout(() => {
      cardRef.current?.scrollIntoView({
        block: "start",
        behavior: reduce ? "auto" : "smooth",
      });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [step, reduce]);

  useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(() => {
      resultRef.current?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [result, reduce]);

  const patch = <K extends keyof WizardState>(key: K, value: WizardState[K]) => {
    setState((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key as string]) return current;
      const next = { ...current };
      delete next[key as string];
      return next;
    });
  };

  const clearErrors = (...keys: string[]) => {
    setErrors((current) => {
      if (!keys.some((key) => current[key])) return current;
      const next = { ...current };
      keys.forEach((key) => delete next[key]);
      return next;
    });
  };

  const validateStep = (target: number): Record<string, string> => {
    const next: Record<string, string> = {};
    if (target >= 1) {
      if (!state.areaId) next.areaId = "محدوده ملک را انتخاب کنید.";
      if (!state.neighborhood) next.neighborhood = "محله ملک را انتخاب کنید.";
    }
    if (target >= 2) {
      if (!state.constructionYear) next.constructionYear = "سال ساخت را انتخاب کنید.";
    }
    if (target >= 3) {
      next.areaSqm = validateNumeric(state.areaSqm, 10, 2000, "متر") ?? "";
      next.bedrooms = validateNumeric(state.bedrooms, 0, 20, "خواب") ?? "";
      next.floor = validateNumeric(state.floor, -1, 100, "طبقه") ?? "";
      next.unitsPerFloor = validateNumeric(state.unitsPerFloor, 1, 20, "واحد") ?? "";
    }
    if (target >= 5) {
      if (!isValidMobile(state.phone)) {
        next.phone = "شماره موبایل معتبر وارد کنید؛ مثلاً ۰۹۱۲۳۴۵۶۷۸۹.";
      }
    }
    Object.keys(next).forEach((key) => {
      if (!next[key]) delete next[key];
    });
    return next;
  };

  const goNext = () => {
    const found = validateStep(step);
    setErrors(found);
    if (Object.keys(found).length) return;
    setStep((current) => Math.min(TOTAL_STEPS, current + 1));
  };

  const goBack = () => {
    setErrors({});
    setStep((current) => Math.max(1, current - 1));
  };

  const submit = () => {
    const found = validateStep(TOTAL_STEPS);
    setErrors(found);
    if (Object.keys(found).length) {
      const firstStep = found.areaId || found.neighborhood
        ? 1
        : found.constructionYear
          ? 2
          : found.phone
            ? 5
            : 3;
      setStep(firstStep);
      return;
    }
    const form: RentalForm = {
      areaId: state.areaId,
      neighborhood: state.neighborhood,
      areaSqm: state.areaSqm,
      constructionYear: state.constructionYear,
      bedrooms: state.bedrooms,
      floor: state.floor,
      unitsPerFloor: state.unitsPerFloor,
      parking: state.parking,
      elevator: state.elevator,
      storage: state.storage,
      balcony: state.balcony,
      lighting: state.lighting,
      furnishing: state.furnishing,
      flooring: state.flooring,
      cabinet: state.cabinet,
      phone: normalizeMobile(state.phone),
    };
    const data = estimateRental(form);
    if (!data) {
      setErrors({ areaId: "اطلاعات محدوده معتبر نیست؛ دوباره انتخاب کنید." });
      setStep(1);
      return;
    }
    const flooringLabel =
      flooringOptions.find((item) => item.id === form.flooring)?.label ?? "—";
    const cabinetLabel =
      cabinetOptions.find((item) => item.id === form.cabinet)?.label ?? "—";
    submitLead({
      tool: "rental",
      phone: form.phone,
      area: data.areaLabel,
      neighborhood: data.neighborhood,
      estimate: data.recommended.rahn,
      summary: [
        `${data.areaLabel}، ${data.neighborhood}`,
        `${toFa(form.areaSqm)} متر`,
        `سال ${toFa(form.constructionYear)}`,
        `${toFa(form.bedrooms)} خواب`,
        `کف ${flooringLabel}، کابینت ${cabinetLabel}`,
        `رهن کامل ${formatShortToman(data.rahnFull)}`,
        `پیشنهاد: رهن ${formatShortToman(data.recommended.rahn)} + اجاره ${formatShortToman(
          data.recommended.rent,
        )}`,
      ].join(" | "),
    });
    setResult({ data, form });
  };

  const recalculate = () => {
    setResult(null);
    setState(emptyState);
    setMapPoint(null);
    setErrors({});
    setStep(1);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* noop */
    }
    requestAnimationFrame(() => {
      cardRef.current?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    });
  };

  const onMapSelect = (area: ValuationArea, hood: Neighborhood, point: Vec2) => {
    trackEvent("hood_select", { hood: hood.name, area: area.label });
    setMapPoint(point);
    patch("areaId", area.id);
    patch("neighborhood", hood.name);
    clearErrors("areaId", "neighborhood");
  };

  const changeArea = (area: ValuationArea | null) => {
    setMapPoint(null);
    patch("areaId", area?.id ?? "");
    patch("neighborhood", "");
    clearErrors("areaId", "neighborhood");
  };

  const area = getArea(state.areaId);
  const currentYear = currentPersianYear();
  const years = constructionYearOptions();
  const oldestYear = years[years.length - 1];
  const age =
    state.constructionYear && Number.isFinite(numeric(state.constructionYear))
      ? currentYear - numeric(state.constructionYear)
      : null;

  if (result) {
    return (
      <div ref={resultRef} className="scroll-mt-28">
        <RentalResultPanel form={result.form} result={result.data} onRecalculate={recalculate} />
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      className="relative scroll-mt-28 overflow-hidden rounded-[26px] border border-white/[0.09] bg-[linear-gradient(160deg,rgba(20,36,67,0.88),rgba(11,18,32,0.95))] p-5 shadow-[0_50px_100px_-65px_rgba(0,0,0,0.95)] sm:p-8"
    >
      <div aria-hidden className="grain absolute inset-0" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-24 h-72 w-72 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(34,80,143,0.5), transparent 70%)" }}
      />

      <div className="relative">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="eyebrow text-gold-500">AMIR TAHAN · RENT &amp; DEPOSIT</span>
            <h2 className="mt-2 text-[21px] font-extrabold text-white sm:text-[24px]">
              محاسبه‌گر رهن و اجاره
            </h2>
          </div>
          <span className="rounded-full border border-gold-500/30 bg-gold-500/[0.08] px-3.5 py-1.5 text-[11.5px] font-semibold text-gold-300">
            مرحله {toFa(step)} از {toFa(TOTAL_STEPS)}
          </span>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-[11px] text-mist-400">
            <span>تکمیل اطلاعات</span>
            <span className="font-display">{toFa(step * 20)}٪</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#C8A417,#E9C52E,#F6E493)] transition-[width] duration-500 ease-out"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            />
          </div>
          <ol className="mt-3 hidden grid-cols-5 gap-2 sm:grid">
            {steps.map((item) => (
              <li
                key={item.n}
                className={cn(
                  "flex items-center gap-1.5 text-[10.5px] transition-colors",
                  item.n === step
                    ? "text-gold-300"
                    : item.n < step
                      ? "text-mist-300"
                      : "text-mist-500",
                )}
              >
                <span
                  className={cn(
                    "grid h-4 w-4 shrink-0 place-items-center rounded-full border text-[9px] font-bold",
                    item.n === step
                      ? "border-gold-500 bg-gold-500 text-navy-950"
                      : item.n < step
                        ? "border-success/60 bg-success/15 text-success"
                        : "border-white/15 text-mist-500",
                  )}
                >
                  {item.n < step ? "✓" : toFa(item.n)}
                </span>
                {item.label}
              </li>
            ))}
          </ol>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="mt-7"
          >
            <h3
              ref={headingRef}
              tabIndex={-1}
              className="text-[17px] font-extrabold text-white outline-none sm:text-[19px]"
            >
              {step === 1 && "ملک در کدام محدوده و محله است؟"}
              {step === 2 && "سال ساخت ملک چند است؟"}
              {step === 3 && "متراژ و مشخصات ساختمان را وارد کنید"}
              {step === 4 && "امکانات و وضعیت تحویل را مشخص کنید"}
              {step === 5 && "اطلاعات آماده محاسبه است"}
            </h3>
            <p className="mt-2 text-[12.5px] leading-[2] text-mist-400">
              {step === 1 && "نوع ملک را بررسی و محله را روی نقشهٔ مشهد انتخاب کنید."}
              {step === 2 && "سن بنا بر رهن و اجارهٔ واحد اثر می‌گذارد؛ نزدیک‌ترین سال را انتخاب کنید."}
              {step === 3 && "متراژ مفید، تعداد خواب و موقعیت واحد در ساختمان را وارد کنید."}
              {step === 4 && "امکانات و جنس متریال را دقیق انتخاب کنید؛ اگر امکانی وجود ندارد، تیک آن را بردارید."}
              {step === 5 && "اطلاعات را بررسی کنید و شماره تماس خود را وارد کنید."}
            </p>

            <div className="mt-6">
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <FieldLabel>نوع ملک</FieldLabel>
                    <div role="radiogroup" aria-label="نوع ملک" className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {rentalPropertyTypes.map((type) => {
                        const active = type.id === "apartment";
                        return (
                          <button
                            key={type.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            disabled={type.disabled}
                            className={cn(
                              "relative flex flex-col items-center gap-2 rounded-xl border px-3 py-3.5 text-[12.5px] font-semibold transition-all",
                              active
                                ? "border-gold-500 bg-gold-500/10 text-gold-300 shadow-[0_12px_28px_-18px_rgba(233,197,46,0.9)]"
                                : "border-white/10 bg-white/[0.03] text-mist-400",
                              type.disabled && "cursor-not-allowed opacity-60",
                            )}
                          >
                            {type.disabled && (
                              <span className="absolute top-1.5 left-1.5 rounded bg-white/10 px-1 py-0.5 text-[8.5px] font-medium text-mist-400">
                                به‌زودی
                              </span>
                            )}
                            <PropertyIcon kind={type.icon} />
                            {type.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <FieldLabel htmlFor="rent-area">محدوده</FieldLabel>
                      <div className="relative mt-2.5">
                        <select
                          id="rent-area"
                          className="field appearance-none pl-10"
                          value={state.areaId}
                          aria-invalid={Boolean(errors.areaId)}
                          onChange={(event) => {
                            changeArea(getArea(event.target.value) ?? null);
                          }}
                        >
                          <option value="" className="bg-navy-900">
                            همهٔ مناطق مشهد
                          </option>
                          {mashhadAreas.map((item) => (
                            <option key={item.id} value={item.id} className="bg-navy-900">
                              {item.id === "ghasemabad" ? "قاسم‌آباد (شهرک غرب)" : item.label}
                            </option>
                          ))}
                        </select>
                        <SelectCaret />
                      </div>
                      <FieldError msg={errors.areaId} />
                      <p className="mt-2 text-[10.5px] leading-[1.9] text-mist-500">
                        ۱۳ منطقهٔ شهرداری مشهد؛ منطقه را روی نقشه یا از این فهرست انتخاب کنید.
                      </p>
                    </div>
                    <div>
                      <FieldLabel htmlFor="rent-hood">محله</FieldLabel>
                      <div className="relative mt-2.5">
                        <select
                          id="rent-hood"
                          className="field appearance-none pl-10 disabled:cursor-not-allowed disabled:opacity-55"
                          value={state.neighborhood}
                          disabled={!area}
                          aria-invalid={Boolean(errors.neighborhood)}
                          onChange={(event) => {
                            setMapPoint(null);
                            patch("neighborhood", event.target.value);
                          }}
                        >
                          <option value="" className="bg-navy-900">
                            {area ? "محله را انتخاب کنید" : "ابتدا محدوده را انتخاب کنید"}
                          </option>
                          {area?.neighborhoods.map((hood) => (
                            <option key={hood.name} value={hood.name} className="bg-navy-900">
                              {hood.name}
                            </option>
                          ))}
                        </select>
                        <SelectCaret />
                      </div>
                      <FieldError msg={errors.neighborhood} />
                    </div>
                  </div>

                  <MashhadMap
                    areaId={state.areaId}
                    neighborhood={state.neighborhood}
                    point={mapPoint}
                    onSelect={onMapSelect}
                    onAreaChange={changeArea}
                  />
                </div>
              )}

              {step === 2 && (
                <div className="max-w-md">
                  <FieldLabel htmlFor="rent-year">سال ساخت</FieldLabel>
                  <div className="relative mt-2.5">
                    <select
                      id="rent-year"
                      className="field appearance-none pl-10"
                      value={state.constructionYear}
                      aria-invalid={Boolean(errors.constructionYear)}
                      onChange={(event) => patch("constructionYear", event.target.value)}
                    >
                      <option value="" className="bg-navy-900">
                        سال ساخت را انتخاب کنید
                      </option>
                      {years.map((year) => (
                        <option key={year} value={String(year)} className="bg-navy-900">
                          {year === currentYear ? `${toFa(year)} (نوساز)` : toFa(year)}
                        </option>
                      ))}
                      <option value={String(oldestYear - 10)} className="bg-navy-900">
                        قبل از {toFa(oldestYear)}
                      </option>
                    </select>
                    <SelectCaret />
                  </div>
                  <FieldError msg={errors.constructionYear} />
                  {age !== null && age >= 0 && (
                    <p className="mt-3 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[11.5px] text-mist-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
                      عمر تقریبی بنا: {toFa(age)} سال
                    </p>
                  )}
                  <p className="mt-4 text-[11.5px] leading-[2] text-mist-400/85">
                    اگر سال دقیق ساخت را نمی‌دانید، نزدیک‌ترین سال را انتخاب کنید؛ در محاسبهٔ نهایی
                    بازهٔ رهن و اجاره این اختلاف را پوشش می‌دهد.
                  </p>
                </div>
              )}

              {step === 3 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <NumberField
                    id="rent-sqm"
                    label="متراژ مفید"
                    unit="متر مربع"
                    value={state.areaSqm}
                    min={10}
                    max={2000}
                    step={5}
                    onChange={(value) => patch("areaSqm", value)}
                    error={errors.areaSqm}
                  />
                  <NumberField
                    id="rent-bedrooms"
                    label="تعداد خواب"
                    unit="خواب"
                    value={state.bedrooms}
                    min={0}
                    max={20}
                    step={1}
                    onChange={(value) => patch("bedrooms", value)}
                    error={errors.bedrooms}
                  />
                  <NumberField
                    id="rent-floor"
                    label="طبقه واحد"
                    unit="طبقه"
                    hint="همکف = ۰ و زیرهمکف = ۱-"
                    value={state.floor}
                    min={-1}
                    max={100}
                    step={1}
                    allowNegative
                    onChange={(value) => patch("floor", value)}
                    error={errors.floor}
                  />
                  <NumberField
                    id="rent-units"
                    label="تعداد واحد در طبقه"
                    unit="واحد"
                    value={state.unitsPerFloor}
                    min={1}
                    max={20}
                    step={1}
                    onChange={(value) => patch("unitsPerFloor", value)}
                    error={errors.unitsPerFloor}
                  />
                </div>
              )}

              {step === 4 && (
                <div className="space-y-6">
                  <div>
                    <FieldLabel>وضعیت تحویل واحد</FieldLabel>
                    <div role="radiogroup" aria-label="وضعیت تحویل واحد" className="mt-2.5 grid gap-2 sm:grid-cols-3">
                      {furnishingOptions.map((option) => (
                        <ChoiceCard
                          key={option.id}
                          label={option.label}
                          hint={option.hint}
                          active={state.furnishing === option.id}
                          onClick={() => patch("furnishing", option.id)}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <FieldLabel>نوع پارکینگ</FieldLabel>
                    <div role="radiogroup" aria-label="نوع پارکینگ" className="mt-2.5 grid gap-2 sm:grid-cols-3">
                      {parkingOptions.map((option) => (
                        <ChoiceCard
                          key={option.id}
                          label={option.label}
                          hint={option.hint}
                          active={state.parking === option.id}
                          onClick={() => patch("parking", option.id)}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <FieldLabel>امکانات ساختمان</FieldLabel>
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                      <ToggleRow label="آسانسور" checked={state.elevator} onChange={(v) => patch("elevator", v)} />
                      <ToggleRow label="انباری" checked={state.storage} onChange={(v) => patch("storage", v)} />
                      <ToggleRow label="بالکن" checked={state.balcony} onChange={(v) => patch("balcony", v)} />
                    </div>
                  </div>

                  <div>
                    <FieldLabel>جنس کف واحد</FieldLabel>
                    <div role="radiogroup" aria-label="جنس کف واحد" className="mt-2.5 grid gap-2 sm:grid-cols-3">
                      {flooringOptions.map((option) => (
                        <ChoiceCard
                          key={option.id}
                          label={option.label}
                          hint={option.hint}
                          active={state.flooring === option.id}
                          onClick={() => patch("flooring", option.id)}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <FieldLabel>جنس کابینت آشپزخانه</FieldLabel>
                    <div role="radiogroup" aria-label="جنس کابینت آشپزخانه" className="mt-2.5 grid gap-2 sm:grid-cols-3">
                      {cabinetOptions.map((option) => (
                        <ChoiceCard
                          key={option.id}
                          label={option.label}
                          hint={option.hint}
                          active={state.cabinet === option.id}
                          onClick={() => patch("cabinet", option.id)}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <FieldLabel>نورگیری ملک</FieldLabel>
                    <div role="radiogroup" aria-label="نورگیری ملک" className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      <ChoiceCard
                        label="نور مستقیم"
                        hint="پنجره‌ها به حیاط یا فضای باز"
                        active={state.lighting === "direct"}
                        onClick={() => patch("lighting", "direct")}
                      />
                      <ChoiceCard
                        label="نور از پاسیو"
                        hint="نور غیرمستقیم از راهرو یا پاسیو"
                        active={state.lighting === "patio"}
                        onClick={() => patch("lighting", "patio")}
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-white/[0.08] bg-navy-950/45 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <FieldLabel htmlFor="rent-phone">شماره تماس شما</FieldLabel>
                      <span className="text-[10.5px] text-mist-500">برای پیگیری نتیجه</span>
                    </div>
                    <div className="mt-2.5 flex items-stretch overflow-hidden rounded-xl border border-white/12 bg-navy-950/55 focus-within:border-gold-500/70">
                      <span className="grid w-11 shrink-0 place-items-center text-gold-500/80">
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6.5 3h3l1.5 5-2 1.5a12 12 0 005.5 5.5l1.5-2 5 1.5v3a2 2 0 01-2 2A16 16 0 014.5 5a2 2 0 012-2z" />
                        </svg>
                      </span>
                      <input
                        id="rent-phone"
                        type="tel"
                        inputMode="tel"
                        dir="ltr"
                        autoComplete="tel"
                        placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                        className="min-w-0 flex-1 border-0 bg-transparent py-3 text-center font-display text-[15px] font-semibold tracking-[0.06em] text-white outline-none placeholder:text-mist-500/60"
                        value={toFa(state.phone)}
                        aria-invalid={Boolean(errors.phone)}
                        onChange={(event) => patch("phone", sanitizePhone(event.target.value))}
                      />
                    </div>
                    <FieldError msg={errors.phone} />
                    <p className="mt-2 text-[10.5px] leading-[1.9] text-mist-500">
                      فقط برای تماس کارشناس دربارهٔ همین محاسبه استفاده می‌شود.
                    </p>
                  </div>
                  <Summary state={state} onEdit={(target) => setStep(target)} />
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 1}
            className="btn btn-navy !px-5 !py-3 !text-[13px] disabled:cursor-not-allowed disabled:opacity-40"
          >
            بازگشت
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={step === TOTAL_STEPS ? submit : goNext}
              className="btn btn-gold !px-6 !py-3 !text-[13.5px]"
            >
              {step === TOTAL_STEPS ? "مشاهده رهن و اجاره" : "ادامه"}
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {step === TOTAL_STEPS ? (
                  <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
                ) : (
                  <path d="M19 12H5M11 18l-6-6 6-6" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Summary({ state, onEdit }: { state: WizardState; onEdit: (step: number) => void }) {
  const area = getArea(state.areaId);
  const furnishing = furnishingOptions.find((item) => item.id === state.furnishing)?.label ?? "—";
  const parking = parkingOptions.find((item) => item.id === state.parking)?.label ?? "—";
  const flooring = flooringOptions.find((item) => item.id === state.flooring)?.label ?? "—";
  const cabinet = cabinetOptions.find((item) => item.id === state.cabinet)?.label ?? "—";
  const amenities = [
    state.elevator ? "آسانسور" : null,
    state.storage ? "انباری" : null,
    state.balcony ? "بالکن" : null,
  ].filter(Boolean) as string[];

  const groups: { title: string; step: number; rows: [string, string][] }[] = [
    {
      title: "موقعیت ملک",
      step: 1,
      rows: [
        ["نوع ملک", "آپارتمان"],
        ["محدوده", area?.label ?? "—"],
        ["محله", state.neighborhood || "—"],
      ],
    },
    {
      title: "مشخصات بنا",
      step: 3,
      rows: [
        ["سال ساخت", state.constructionYear ? toFa(state.constructionYear) : "—"],
        ["متراژ مفید", `${toFa(state.areaSqm)} متر مربع`],
        ["تعداد خواب", toFa(state.bedrooms)],
        ["طبقه", state.floor === "-1" ? "زیرهمکف" : toFa(state.floor)],
        ["واحد در طبقه", toFa(state.unitsPerFloor)],
      ],
    },
    {
      title: "امکانات و تحویل",
      step: 4,
      rows: [
        ["وضعیت تحویل", furnishing],
        ["پارکینگ", parking],
        ["جنس کف", flooring],
        ["کابینت", cabinet],
        ["امکانات", amenities.length ? amenities.join("، ") : "بدون امکانات اضافه"],
        ["نورگیری", state.lighting === "direct" ? "نور مستقیم" : "نور از پاسیو"],
      ],
    },
    {
      title: "تماس با شما",
      step: 5,
      rows: [["شماره تماس", state.phone ? toFa(normalizeMobile(state.phone)) : "—"]],
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {groups.map((group) => (
        <div key={group.title} className="rounded-2xl border border-white/[0.08] bg-navy-950/45 p-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-[12.5px] font-bold text-gold-300">{group.title}</h4>
            {group.step !== 5 && (
              <button
                type="button"
                onClick={() => onEdit(group.step)}
                className="text-[11px] text-mist-400 underline-offset-4 transition-colors hover:text-gold-400 hover:underline"
              >
                ویرایش
              </button>
            )}
          </div>
          <dl className="mt-3 space-y-2.5">
            {group.rows.map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-3 text-[11.5px]">
                <dt className="shrink-0 text-mist-400">{label}</dt>
                <dd className="text-left font-medium text-mist-100">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      <p className="text-[11.5px] leading-[2] text-mist-400/85 sm:col-span-3">
        با زدن دکمهٔ «مشاهده رهن و اجاره»، ترکیب پیشنهادی و دو گزینهٔ دیگر بر پایهٔ نرخ محله و همین
        ویژگی‌ها محاسبه می‌شود. این عدد جایگزین بازدید و توافق نهایی نیست.
      </p>
    </div>
  );
}

function NumberField({
  id,
  label,
  unit,
  value,
  min,
  max,
  step,
  hint,
  allowNegative,
  error,
  onChange,
}: {
  id: string;
  label: string;
  unit: string;
  value: string;
  min: number;
  max: number;
  step: number;
  hint?: string;
  allowNegative?: boolean;
  error?: string;
  onChange: (value: string) => void;
}) {
  const stepBy = (direction: 1 | -1) => {
    const current = numeric(value);
    const base = Number.isFinite(current) ? current : direction > 0 ? min - step : min;
    onChange(String(Math.min(max, Math.max(min, base + direction * step))));
  };

  return (
    <div>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="mt-2.5 flex items-stretch overflow-hidden rounded-xl border border-white/12 bg-navy-950/55 focus-within:border-gold-500/70">
        <button
          type="button"
          onClick={() => stepBy(-1)}
          aria-label={`کاهش ${label}`}
          className="grid w-11 shrink-0 place-items-center text-[18px] text-mist-300 transition-colors hover:bg-white/[0.05] hover:text-white"
        >
          −
        </button>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          dir="ltr"
          className="min-w-0 flex-1 border-0 bg-transparent py-3 text-center font-display text-[15px] font-semibold text-white outline-none"
          value={toFa(value)}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(sanitizeNumeric(event.target.value, allowNegative))}
        />
        <span className="grid w-12 shrink-0 place-items-center border-x border-white/[0.08] text-[10px] text-mist-400">
          {unit.split(" ")[0]}
        </span>
        <button
          type="button"
          onClick={() => stepBy(1)}
          aria-label={`افزایش ${label}`}
          className="grid w-11 shrink-0 place-items-center text-[18px] text-mist-300 transition-colors hover:bg-white/[0.05] hover:text-white"
        >
          +
        </button>
      </div>
      {hint && <p className="mt-1.5 text-[10.5px] text-mist-500">{hint}</p>}
      <FieldError msg={error} />
    </div>
  );
}

function ChoiceCard({
  label,
  hint,
  active,
  onClick,
}: {
  label: string;
  hint: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "rounded-xl border px-3.5 py-3 text-right transition-all duration-300 active:scale-[0.98]",
        active
          ? "border-gold-500/80 bg-gold-500/[0.09] text-white shadow-[0_12px_30px_-22px_rgba(233,197,46,0.9)]"
          : "border-white/10 bg-white/[0.03] text-mist-300 hover:border-white/25 hover:text-white",
      )}
    >
      <span className={cn("block text-[12.5px] font-bold", active && "text-gold-300")}>{label}</span>
      <span className="mt-1 block text-[10.5px] leading-relaxed text-mist-400">{hint}</span>
    </button>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-[12.5px] font-semibold transition-colors",
        checked
          ? "border-gold-500/45 bg-gold-500/[0.07] text-mist-100"
          : "border-white/10 bg-white/[0.03] text-mist-400 hover:border-white/25",
      )}
    >
      {label}
      <span
        className={cn(
          "relative inline-flex h-5.5 w-10 shrink-0 rounded-full transition-colors duration-300",
          checked ? "bg-gold-500" : "bg-white/15",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 right-0.5 h-4.5 w-4.5 rounded-full bg-navy-950 shadow transition-transform duration-300",
            checked && "-translate-x-[18px]",
          )}
        />
      </span>
    </button>
  );
}

function FieldLabel({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="block text-[12px] font-semibold text-mist-100">
      {children}
    </label>
  );
}

function FieldError({ msg }: { msg?: string }) {
  return (
    <AnimatePresence>
      {msg && (
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          role="alert"
          className="mt-2 text-[11.5px] font-medium text-danger"
        >
          {msg}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function SelectCaret() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mist-400"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function PropertyIcon({ kind }: { kind: (typeof rentalPropertyTypes)[number]["icon"] }) {
  const paths: Record<(typeof rentalPropertyTypes)[number]["icon"], ReactNode> = {
    home: <path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" />,
    shop: <path d="M4 9h16l-1-5H5L4 9zm1 0v10h14V9M9 19v-6h6v6" />,
    building: <path d="M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3" />,
    hammer: <path d="M14 4l6 6-3 3-6-6 3-3zM11 9l-7 7 3 3 7-7" />,
    plot: <path d="M4 20V6l8-3 8 3v14H4zm4-8h8M8 16h8" />,
  };
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[kind]}
    </svg>
  );
}
