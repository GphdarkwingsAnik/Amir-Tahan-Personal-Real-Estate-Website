import { motion, useReducedMotion } from "framer-motion";
import { VALUATION_PATH } from "@/utils/routes";
import { trackEvent } from "@/lib/track";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ValuationTeaser() {
  const reduce = useReducedMotion();

  return (
    <section aria-labelledby="valuation-teaser-title" className="relative py-14 sm:py-16 lg:py-20">
      <div className="shell">
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative overflow-hidden rounded-[28px] border border-gold-500/25 bg-[linear-gradient(150deg,rgba(20,36,67,0.9),rgba(11,18,32,0.96))] p-6 shadow-[0_50px_100px_-70px_rgba(0,0,0,1)] sm:p-9 lg:p-11"
        >
          <div aria-hidden className="grain absolute inset-0" />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-32 -left-20 h-80 w-80 rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(233,197,46,0.13), transparent 70%)" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(34,80,143,0.5), transparent 70%)" }}
          />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="eyebrow inline-flex items-center gap-2 text-gold-500">
                <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" />
                SMART VALUATION · ابزار جدید
              </span>
              <h2
                id="valuation-teaser-title"
                className="mt-3 max-w-xl text-[24px] leading-[1.4] font-black text-white sm:text-[30px]"
              >
                قبل از معامله، برآورد اولیهٔ قیمت ملک را ببینید
              </h2>
              <p className="mt-3 max-w-xl text-[13px] leading-[2.1] text-mist-400 sm:text-[14px]">
                کافی است محله را روی نقشهٔ واقعی قاسم‌آباد (شهرک غرب) انتخاب کنید و مشخصات واحد را
                وارد کنید؛ در پنج مرحله کوتاه، برآورد تقریبی قیمت به‌همراه اثر هر ویژگی روی عدد را
                می‌بینید.
              </p>

              <ul className="mt-5 flex flex-wrap gap-2">
                {[
                  "نقشهٔ واقعی محله‌های قاسم‌آباد",
                  "۵ مرحله کوتاه",
                  "بدون هزینه",
                  "سایر محدوده‌ها به‌زودی",
                ].map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.035] px-2.5 py-1.5 text-[11px] text-mist-300"
                  >
                    <span className="h-1 w-1 rounded-full bg-gold-500" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={VALUATION_PATH}
                  onClick={() => trackEvent("cta_valuation", { placement: "teaser" })}
                  className="btn btn-gold"
                >
                  شروع برآورد قیمت
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 12H5M11 18l-6-6 6-6" />
                  </svg>
                </a>
                <span className="font-display text-[10.5px] tracking-[0.06em] text-mist-400/80" dir="ltr">
                  amirtahan.ir/arzyabi
                </span>
              </div>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-950/70 shadow-[0_30px_70px_-45px_rgba(0,0,0,1)]">
                <svg
                  viewBox="0 0 1000 645"
                  aria-hidden="true"
                  className="block w-full"
                  style={{ aspectRatio: "1000 / 645" }}
                >
                  <defs>
                    <pattern id="teaser-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M40 0H0V40" fill="none" stroke="rgba(143,178,224,0.08)" strokeWidth="1" />
                    </pattern>
                    <radialGradient id="teaser-glow" cx="48%" cy="42%" r="62%">
                      <stop offset="0%" stopColor="#142443" />
                      <stop offset="100%" stopColor="#0B1220" />
                    </radialGradient>
                    <clipPath id="teaser-clip">
                      <polygon points={TEASER_OUTLINE} />
                    </clipPath>
                  </defs>
                  <rect width="1000" height="645" fill="url(#teaser-glow)" />
                  <rect width="1000" height="645" fill="url(#teaser-grid)" />
                  <polygon
                    points={TEASER_OUTLINE}
                    fill="rgba(20,36,67,0.55)"
                    stroke="rgba(233,197,46,0.55)"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <g clipPath="url(#teaser-clip)" stroke="rgba(143,178,224,0.32)" strokeWidth="2" fill="none" strokeLinecap="round">
                    {TEASER_STREETS.map((d) => (
                      <path key={d} d={d} />
                    ))}
                  </g>
                  <g clipPath="url(#teaser-clip)" stroke="rgba(143,178,224,0.16)" strokeWidth="1.2" fill="none">
                    <path d="M235 120C330 250 350 400 300 560" />
                    <path d="M150 400C330 380 560 370 860 410" />
                  </g>
                  <path d="M500 310c-8 0-14 6-14 14 0 10 14 23 14 23s14-13 14-23c0-8-6-14-14-14z" fill="#E9C52E" stroke="#0B1220" strokeWidth="2" />
                  <circle cx="500" cy="324" r="4.5" fill="#0B1220" />
                  <circle cx="500" cy="310" r="22" fill="none" stroke="rgba(233,197,46,0.35)" strokeWidth="2" className="anim-ring pin-ring" />
                </svg>
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-navy-950/85 px-3.5 py-2.5 backdrop-blur">
                  <span className="flex items-center gap-2 text-[11px] text-mist-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
                    انتخاب محله از روی نقشه
                  </span>
                  <span className="font-display text-[9.5px] tracking-[0.2em] text-gold-400">QASEMABAD</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// مرز واقعی محدودهٔ قاسم‌آباد (منطقه ۱۰ مشهد) از OpenStreetMap — فقط خط دور برای پیش‌نمایش
const TEASER_OUTLINE =
  "23.4,579.9 45,599.4 59.6,607.5 81.3,612.5 254.5,613.7 304.5,616.3 375.1,624.9 402.3,627.3 489,629.7 782.3,631 912.4,630.5 931.7,629.1 946.6,600.4 974.5,490.3 976.6,474.3 966.2,439.2 962.6,434.6 930.3,404.2 925.7,398.7 921.7,392.4 916,375.5 905,358.9 874.5,307.7 872.4,301.5 871.9,294.8 864.1,281.9 859,276 851.7,271.3 737.9,208.4 710.4,192.7 696.3,183.2 679.5,170.3 623.3,119.4 588.2,89.5 505.2,14";

// چند معبر اصلی واقعی (نمونهٔ کوچک از نقشهٔ کامل برای پیش‌نمایش)
const TEASER_STREETS = [
  "M475.9 470L458.2 471.2L441.9 475L433.8 478.6L428.8 481.8L421.1 488.3L416.1 494.6L411.6 503.6L410 512.9L407.6 547.7",
  "M782.6 405.2L769.8 412.1L760.1 415.8L748.6 417L732.3 414.9L723.6 415.1L715 417.3L706.2 421.3",
  "M542.1 472.7L546 472.1L594.3 473.3L606 471.9L610.7 470.6L620.1 466.5L702.4 424.8",
];
