import { motion, useReducedMotion } from "framer-motion";
import { cityOutline, polygonPath, polygonPoints } from "./areas";
import { VALUATION_PATH } from "@/utils/routes";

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
                کافی است محله را روی نقشهٔ مشهد انتخاب کنید و مشخصات واحد را وارد کنید؛ در پنج
                مرحله کوتاه، برآورد تقریبی قیمت به‌همراه اثر هر ویژگی روی عدد را می‌بینید.
              </p>

              <ul className="mt-5 flex flex-wrap gap-2">
                {["نقشهٔ محله‌های مشهد", "۵ مرحله کوتاه", "بدون هزینه", "اطلاعات محلی"].map((item) => (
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
                <a href={VALUATION_PATH} className="btn btn-gold">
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
                  viewBox="0 0 1000 640"
                  aria-hidden="true"
                  className="block w-full"
                  style={{ aspectRatio: "1000 / 640" }}
                >
                  <defs>
                    <pattern id="teaser-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M40 0H0V40" fill="none" stroke="rgba(143,178,224,0.08)" strokeWidth="1" />
                    </pattern>
                    <radialGradient id="teaser-glow" cx="48%" cy="42%" r="62%">
                      <stop offset="0%" stopColor="#142443" />
                      <stop offset="100%" stopColor="#0B1220" />
                    </radialGradient>
                  </defs>
                  <rect width="1000" height="640" fill="url(#teaser-glow)" />
                  <rect width="1000" height="640" fill="url(#teaser-grid)" />
                  <g transform="translate(0 20)">
                    <polygon
                      points={polygonPoints(cityOutline)}
                      fill="rgba(16,29,56,0.4)"
                      stroke="rgba(233,197,46,0.3)"
                      strokeWidth="2.5"
                    />
                    <path d={polygonPath([[300, 200], [400, 170], [450, 250], [430, 340], [320, 330]])} fill="rgba(233,197,46,0.16)" stroke="#E9C52E" strokeWidth="2.5" strokeLinejoin="round" />
                    <path d="M370 262c-8 0-14 6-14 14 0 10 14 23 14 23s14-13 14-23c0-8-6-14-14-14z" fill="#E9C52E" stroke="#0B1220" strokeWidth="2" />
                    <circle cx="370" cy="276" r="4.5" fill="#0B1220" />
                    <circle cx="370" cy="262" r="22" fill="none" stroke="rgba(233,197,46,0.35)" strokeWidth="2" className="anim-ring pin-ring" />
                    <path d="M170 120C260 250 300 380 285 560" fill="none" stroke="rgba(107,147,201,0.28)" strokeWidth="2.5" />
                    <path d="M110 400C300 370 520 360 800 400" fill="none" stroke="rgba(107,147,201,0.28)" strokeWidth="2.5" />
                    <path d="M600 110C610 260 640 400 705 560" fill="none" stroke="rgba(107,147,201,0.2)" strokeWidth="2" />
                  </g>
                </svg>
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-navy-950/85 px-3.5 py-2.5 backdrop-blur">
                  <span className="flex items-center gap-2 text-[11px] text-mist-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
                    انتخاب محدوده از روی نقشه
                  </span>
                  <span className="font-display text-[9.5px] tracking-[0.2em] text-gold-400">MASHHAD</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
