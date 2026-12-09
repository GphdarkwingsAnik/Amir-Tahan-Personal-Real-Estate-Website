import { motion, useReducedMotion } from "framer-motion";
import { RENTAL_PATH } from "@/utils/routes";
import { trackEvent } from "@/lib/track";
import { formatRent, formatShortToman } from "./estimate";

const EASE = [0.22, 1, 0.36, 1] as const;

const sample = {
  full: 1_350_000_000,
  balanced: { rahn: 810_000_000, rent: 16_200_000 },
  light: { rahn: 270_000_000, rent: 32_400_000 },
};

export function RentalTeaser() {
  const reduce = useReducedMotion();

  return (
    <section aria-labelledby="rental-teaser-title" className="relative pb-14 sm:pb-16 lg:pb-20">
      <div className="shell">
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative overflow-hidden rounded-[26px] border border-white/[0.09] bg-[linear-gradient(150deg,rgba(16,29,56,0.92),rgba(11,18,32,0.96))] p-6 shadow-[0_50px_100px_-75px_rgba(0,0,0,1)] sm:p-8 lg:p-9"
        >
          <div aria-hidden className="grain absolute inset-0" />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-32 right-1/4 h-72 w-72 rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(233,197,46,0.1), transparent 70%)" }}
          />

          <div className="relative grid items-center gap-7 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="eyebrow inline-flex items-center gap-2 text-gold-500">
                <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" />
                RENT &amp; DEPOSIT · ابزار جدید
              </span>
              <h2
                id="rental-teaser-title"
                className="mt-3 max-w-xl text-[22px] leading-[1.45] font-black text-white sm:text-[27px]"
              >
                رهن و اجارهٔ منصفانه را قبل از قرارداد بدانید
              </h2>
              <p className="mt-3 max-w-xl text-[13px] leading-[2.1] text-mist-400">
                متراژ، سن بنا و امکانات واحد را وارد کنید تا رهن کامل، ترکیب پیشنهادی و گزینهٔ
                کمودیعه را برای محلهٔ خود در قاسم‌آباد ببینید؛ با بازهٔ قیمت و نرخ تبدیل شفاف.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={RENTAL_PATH}
                  onClick={() => trackEvent("cta_rental", { placement: "teaser" })}
                  className="btn btn-gold"
                >
                  شروع محاسبهٔ رهن و اجاره
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 12H5M11 18l-6-6 6-6" />
                  </svg>
                </a>
                <span className="font-display text-[10.5px] tracking-[0.06em] text-mist-400/80" dir="ltr">
                  tahanam.info/ejare
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-navy-950/70 p-4 shadow-[0_30px_70px_-50px_rgba(0,0,0,1)] sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11.5px] font-semibold text-mist-200">نمونهٔ محاسبه</span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-mist-400">
                  ۱۰۰ متر · فرهنگیان
                </span>
              </div>
              <ul className="mt-4 space-y-2.5">
                <li className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
                  <span className="text-[11.5px] text-mist-300">رهن کامل</span>
                  <span className="font-display text-[12px] font-bold text-mist-100">
                    {formatShortToman(sample.full)}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-3 rounded-xl border border-gold-500/35 bg-gold-500/[0.07] px-3 py-2.5">
                  <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-gold-200">
                    ترکیب پیشنهادی
                    <span className="rounded bg-gold-500 px-1 py-0.5 text-[8px] font-bold text-navy-950">
                      پیشنهادی
                    </span>
                  </span>
                  <span className="font-display text-[11.5px] font-bold text-mist-100">
                    {formatShortToman(sample.balanced.rahn)} + {formatRent(sample.balanced.rent)}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
                  <span className="text-[11.5px] text-mist-300">کمودیعه</span>
                  <span className="font-display text-[11.5px] font-bold text-mist-100">
                    {formatShortToman(sample.light.rahn)} + {formatRent(sample.light.rent)}
                  </span>
                </li>
              </ul>
              <p className="mt-3 text-[10px] leading-[1.9] text-mist-500">
                نرخ تبدیل: هر ۱۰۰ میلیون رهن ≈ ۳ میلیون اجاره. اعداد نمونه تقریبی‌اند.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
