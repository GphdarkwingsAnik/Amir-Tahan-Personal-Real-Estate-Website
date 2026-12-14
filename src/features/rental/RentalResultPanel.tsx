import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { siteConfig, toFa, whatsappHref } from "@/config/site";
import { useCopy } from "@/hooks/useSiteHooks";
import { InstagramGlyph, WhatsappGlyph } from "@/components/ui/BrandIcon";
import { getArea } from "@/features/valuation/areas";
import { normalizeMobile } from "@/lib/leads";
import { RENTAL_PATH } from "@/utils/routes";
import { cn } from "@/utils/cn";
import { trackEvent } from "@/lib/track";
import {
  cabinetOptions,
  flooringOptions,
  formatNumber,
  formatPercent,
  formatRent,
  formatShortToman,
  formatToman,
  furnishingOptions,
  parkingOptions,
  shortTomanParts,
  type RentalForm,
  type RentalResult,
} from "./estimate";
import { RENTAL_MONTH_FA, RENTAL_SOURCE_FA, RENT_TO_RAHN_RATIO } from "./rentalData";

const EASE = [0.22, 1, 0.36, 1] as const;

interface ResultPanelProps {
  form: RentalForm;
  result: RentalResult;
  onRecalculate: () => void;
}

function useCountUp(value: number, duration = 750) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce) {
      setDisplay(value);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (time: number) => {
      const progress = Math.min(1, (time - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration, reduce]);

  return display;
}

function buildSummary(form: RentalForm, result: RentalResult): string {
  const area = getArea(form.areaId);
  const furnishing = furnishingOptions.find((item) => item.id === form.furnishing)?.label ?? "—";
  const parking = parkingOptions.find((item) => item.id === form.parking)?.label ?? "—";
  const flooring = flooringOptions.find((item) => item.id === form.flooring)?.label ?? "—";
  const cabinet = cabinetOptions.find((item) => item.id === form.cabinet)?.label ?? "—";
  const location =
    area && result.neighborhood && result.neighborhood !== area.label
      ? `${area.label}، ${result.neighborhood}`
      : (area?.label ?? "—");
  const recommended = result.recommended;
  const full = result.scenarios.find((item) => item.id === "full");
  const light = result.scenarios.find((item) => item.id === "light");

  return [
    "محاسبه رهن و اجاره — وب‌سایت امیر طهان",
    "————————————",
    `محدوده: ${location}`,
    `شماره تماس: ${toFa(normalizeMobile(form.phone))}`,
    `نوع ملک: آپارتمان`,
    `متراژ مفید: ${formatNumber(Number(form.areaSqm))} متر مربع`,
    `سال ساخت: ${toFa(form.constructionYear)}`,
    `تعداد خواب: ${formatNumber(Number(form.bedrooms))}`,
    `طبقه: ${form.floor === "-1" ? "زیرهمکف" : formatNumber(Number(form.floor))} | واحد در طبقه: ${formatNumber(Number(form.unitsPerFloor))}`,
    `پارکینگ: ${parking} | وضعیت تحویل: ${furnishing}`,
    `کف: ${flooring} | کابینت: ${cabinet}`,
    `آسانسور: ${form.elevator ? "دارد" : "ندارد"} | انباری: ${form.storage ? "دارد" : "ندارد"} | بالکن: ${form.balcony ? "دارد" : "ندارد"}`,
    `نورگیری: ${form.lighting === "direct" ? "مستقیم" : "از پاسیو"}`,
    "————————————",
    `رهن کامل برآوردی: ${formatToman(result.rahnFull)}`,
    `بازهٔ رهن کامل: ${formatToman(result.rahnFullLow)} تا ${formatToman(result.rahnFullHigh)}`,
    `ترکیب پیشنهادی: رهن ${formatToman(recommended.rahn)} + اجارهٔ ماهانه ${formatToman(recommended.rent)}`,
    full ? `رهن کامل: ${formatToman(full.rahn)} بدون اجارهٔ ماهانه` : "",
    light ? `کمودیعه: رهن ${formatToman(light.rahn)} + اجارهٔ ماهانه ${formatToman(light.rent)}` : "",
    `نرخ تبدیل: هر ۱۰۰ میلیون رهن ≈ ۳ میلیون اجاره`,
    "",
    "این محاسبه تقریبی است و مبلغ نهایی به بازدید، توافق طرفین و شرایط قرارداد بستگی دارد.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function RentalResultPanel({ form, result, onRecalculate }: ResultPanelProps) {
  const recommended = result.recommended;
  const rahnDisplay = useCountUp(recommended.rahn);
  const rentDisplay = useCountUp(recommended.rent);
  const rahnParts = shortTomanParts(rahnDisplay);
  const rentParts = shortTomanParts(rentDisplay > 0 ? rentDisplay : recommended.rent);
  const summary = useMemo(() => buildSummary(form, result), [form, result]);
  const { copied, copy } = useCopy();
  const [linkCopied, setLinkCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const reduce = useReducedMotion();

  const toolUrl = `${window.location.origin}${RENTAL_PATH}`;

  const flash = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  };

  const shareTool = async () => {
    trackEvent("copy_link", { placement: "result", method: "share" });
    const data = {
      title: "محاسبه‌گر رهن و اجاره — امیر طهان",
      text: "رهن و اجارهٔ منصفانهٔ واحد خود در مشهد را با نقشهٔ محله‌ها محاسبه کنید.",
      url: toolUrl,
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
    } catch {
      /* کاربر اشتراک‌گذاری را لغو کرد */
    }
    const ok = await copy(toolUrl);
    setLinkCopied(ok);
    flash(ok ? "لینک ابزار کپی شد." : "کپی خودکار ممکن نشد؛ لینک را دستی انتخاب کنید.");
    window.setTimeout(() => setLinkCopied(false), 2200);
  };

  const openInstagram = async () => {
    trackEvent("instagram_click", { placement: "result", method: "dm" });
    await copy(summary);
    window.open(siteConfig.contact.instagramDmUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE }}
      className="relative overflow-hidden rounded-[26px] border border-gold-500/30 bg-[linear-gradient(160deg,rgba(20,36,67,0.92),rgba(11,18,32,0.96))] p-5 shadow-[0_50px_100px_-60px_rgba(0,0,0,0.95)] sm:p-8"
    >
      <div aria-hidden className="grain absolute inset-0" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 -left-20 h-72 w-72 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(233,197,46,0.16), transparent 70%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -right-24 h-80 w-80 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(34,80,143,0.55), transparent 70%)" }}
      />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-success/35 bg-success/10 px-3 py-1.5 text-[11.5px] font-semibold text-success">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            محاسبه آماده شد
          </span>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11.5px] text-mist-400">
            {result.areaLabel === result.neighborhood
              ? result.areaLabel
              : `${result.areaLabel} · ${result.neighborhood}`}
          </span>
          {result.approx && (
            <span
              title="نمونهٔ کافی برای این محله نبود؛ از میانهٔ منطقه یا نسبت قیمت فروش برآورد شده است"
              className="rounded-full border border-warning/25 bg-warning/[0.08] px-2.5 py-1 text-[10.5px] font-semibold text-warning"
            >
              نرخ تقریبی
            </span>
          )}
        </div>

        <p className="mt-6 text-[13px] font-medium tracking-wide text-mist-400">
          ترکیب پیشنهادی رهن و اجاره برای واحد شما
        </p>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-gold-500/30 bg-gold-500/[0.06] px-4 py-4">
            <p className="text-[11.5px] text-gold-200/90">ودیعه (رهن)</p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
              <span className="font-display text-[30px] leading-none font-bold text-white sm:text-[36px]" dir="ltr">
                {rahnParts.number}
              </span>
              <span className="text-[12.5px] font-semibold text-gold-400">{rahnParts.unit}</span>
            </div>
          </div>
          <div className="rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-4">
            <p className="text-[11.5px] text-mist-300">اجارهٔ ماهانه</p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
              <span className="font-display text-[30px] leading-none font-bold text-white sm:text-[36px]" dir="ltr">
                {rentParts.number}
              </span>
              <span className="text-[12.5px] font-semibold text-gold-400">{rentParts.unit}</span>
            </div>
          </div>
        </div>
        <p className="mt-3 text-[12px] leading-[2] text-mist-400">
          بازهٔ پیشنهادی: رهن {formatShortToman(recommended.rahnLow)} تا{" "}
          {formatShortToman(recommended.rahnHigh)} · اجاره{" "}
          {formatRent(recommended.rentLow)} تا {formatRent(recommended.rentHigh)}
        </p>
        <p className="mt-2 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-mist-300">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
          نرخ تبدیل: هر ۱۰۰ میلیون رهن ≈ {toFa(Math.round(100 * RENT_TO_RAHN_RATIO))} میلیون اجاره
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {result.scenarios.map((scenario) => (
            <div
              key={scenario.id}
              className={cn(
                "rounded-2xl border p-4",
                scenario.recommended
                  ? "border-gold-500/45 bg-gold-500/[0.07]"
                  : "border-white/[0.09] bg-navy-950/45",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className={cn("text-[12.5px] font-bold", scenario.recommended ? "text-gold-300" : "text-mist-100")}>
                  {scenario.label}
                </h4>
                {scenario.recommended && (
                  <span className="rounded bg-gold-500 px-1.5 py-0.5 text-[9px] font-bold text-navy-950">
                    پیشنهادی
                  </span>
                )}
              </div>
              <dl className="mt-3 space-y-2">
                <div>
                  <dt className="text-[10.5px] text-mist-400">رهن</dt>
                  <dd className="mt-0.5 text-[12.5px] font-bold text-mist-100">
                    {formatShortToman(scenario.rahn)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10.5px] text-mist-400">اجارهٔ ماهانه</dt>
                  <dd className="mt-0.5 text-[12.5px] font-bold text-mist-100">
                    {formatRent(scenario.rent)}
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-[10.5px] leading-[1.9] text-mist-400/85">{scenario.hint}</p>
            </div>
          ))}
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat label="رهن کامل برآوردی" value={formatShortToman(result.rahnFull)} />
          <Stat label="رهن کامل هر متر مربع" value={`${formatShortToman(result.perSqmRahn)}`} />
          <Stat label="متراژ مفید" value={`${formatNumber(result.sqm)} متر`} />
        </dl>

        {result.factors.length > 0 && (
          <div className="mt-5 rounded-2xl border border-white/[0.08] bg-navy-950/50 p-4">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-[12.5px] font-bold text-mist-100">ضرایب اثرگذار بر محاسبه</h4>
              <span className="font-display text-[9.5px] tracking-[0.22em] text-mist-400/70">FACTORS</span>
            </div>
            <ul className="mt-3 flex flex-wrap gap-2">
              {result.factors.map((item) => (
                <li
                  key={item.key}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11.5px] text-mist-300"
                >
                  {item.label}
                  <span className={item.pct >= 0 ? "font-semibold text-success" : "font-semibold text-warning"}>
                    {formatPercent(item.pct)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={whatsappHref(summary)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("whatsapp_click", { placement: "result" })}
            className="btn btn-gold grow sm:grow-0"
          >
            <WhatsappGlyph className="h-4.5 w-4.5" />
            ارسال نتیجه به کارشناس
          </a>
          <button
            type="button"
            onClick={async () => {
              trackEvent("copy_summary", { placement: "result" });
              const ok = await copy(summary);
              flash(ok ? "خلاصهٔ محاسبه کپی شد." : "کپی خودکار ممکن نشد؛ متن را دستی انتخاب کنید.");
            }}
            className="btn btn-navy grow sm:grow-0"
          >
            {copied ? "کپی شد" : "کپی خلاصه"}
          </button>
          <button type="button" onClick={openInstagram} className="btn btn-navy grow sm:grow-0">
            <InstagramGlyph className="h-4.5 w-4.5 text-gold-500" />
            دایرکت اینستاگرام
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-mist-400">
          <button
            type="button"
            onClick={() => {
              trackEvent("recalculate", { placement: "result" });
              onRecalculate();
            }}
            className="inline-flex items-center gap-1.5 text-mist-300 transition-colors hover:text-gold-400"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 4v6h6M20 20v-6h-6" />
              <path d="M20 9a8 8 0 00-14.5-3M4 15a8 8 0 0014.5 3" />
            </svg>
            محاسبهٔ دوباره
          </button>
          <span className="h-3 w-px bg-white/10" />
          <button
            type="button"
            onClick={shareTool}
            className="inline-flex items-center gap-1.5 text-mist-300 transition-colors hover:text-gold-400"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7" />
              <path d="M12 3v12M7 8l5-5 5 5" />
            </svg>
            {linkCopied ? "لینک کپی شد" : "اشتراک‌گذاری ابزار"}
          </button>
        </div>

        <p className="mt-6 border-t border-white/[0.07] pt-4 text-[11.5px] leading-[2] text-mist-400/85">
          این محاسبه بر پایهٔ {RENTAL_SOURCE_FA} {RENTAL_MONTH_FA} محله‌های مشهد (
          {toFa(result.samples)} آگهی برای این محله){result.approx ? " با برآورد از میانهٔ منطقه" : ""} و
          نرخ تبدیل ۳٪ انجام شده است؛ سند ارزیابی رسمی یا تعهد اجاره نیست. برای توافق قطعی،
          بازدید حضوری و بررسی شرایط قرارداد ضروری است.
        </p>
      </div>

      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          role="status"
          className={cn(
            "pointer-events-none absolute inset-x-5 bottom-5 z-10 rounded-xl border border-gold-500/35 bg-navy-950/95 px-4 py-3 text-center text-[12.5px] font-medium text-mist-100 shadow-[0_20px_45px_-25px_rgba(0,0,0,1)] backdrop-blur",
          )}
        >
          {toast}
        </motion.div>
      )}
    </motion.div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-3">
      <dt className="text-[10.5px] text-mist-400">{label}</dt>
      <dd className="mt-1.5 text-[12.5px] font-bold leading-snug text-mist-100">{value}</dd>
    </div>
  );
}
