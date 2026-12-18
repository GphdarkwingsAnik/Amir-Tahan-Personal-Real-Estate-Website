import { motion, useReducedMotion } from "framer-motion";
import { trackEvent } from "@/lib/track";
import { DEVELOPERS_PATH } from "@/utils/routes";

const EASE = [0.22, 1, 0.36, 1] as const;

/** کارت معرفی بخش سازندگان در صفحهٔ اصلی. */
export function DevelopersTeaser() {
  const reduce = useReducedMotion();

  return (
    <section aria-labelledby="developers-teaser-title" className="relative pb-14 sm:pb-16 lg:pb-20">
      <div className="shell">
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative overflow-hidden rounded-[28px] border border-white/[0.09] bg-[linear-gradient(150deg,rgba(20,36,67,0.92),rgba(11,18,32,0.97))] p-6 shadow-[0_50px_100px_-70px_rgba(0,0,0,1)] sm:p-9 lg:p-11"
        >
          <div aria-hidden className="grain absolute inset-0" />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-28 -right-20 h-80 w-80 rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(233,197,46,0.11), transparent 70%)" }}
          />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="eyebrow inline-flex items-center gap-2 text-gold-500">
                <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" />
                DEVELOPERS · سازندگان
              </span>
              <h2
                id="developers-teaser-title"
                className="mt-3 max-w-xl text-[24px] leading-[1.4] font-black text-white sm:text-[30px]"
              >
                سوابق سازندگان و پروژه‌هایشان را قبل از تصمیم ببینید
              </h2>
              <p className="mt-3 max-w-xl text-[13px] leading-[2.1] text-mist-400 sm:text-[14px]">
                رزومه و حوزهٔ تخصصی هر گروه ساختمانی، همراه با پروژه‌های تکمیل‌شده، در حال اجرا و
                پیش‌فروش آنها؛ با جستجو بر اساس نام، شهر و حوزهٔ فعالیت.
              </p>

              <ul className="mt-5 flex flex-wrap gap-2">
                {["فهرست و جستجوی سازندگان", "پروفایل اختصاصی", "جزئیات پروژه", "نقشهٔ نمایشی"].map(
                  (item) => (
                    <li
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.035] px-2.5 py-1.5 text-[11px] text-mist-300"
                    >
                      <span className="h-1 w-1 rounded-full bg-gold-500" />
                      {item}
                    </li>
                  ),
                )}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={DEVELOPERS_PATH}
                  onClick={() => trackEvent("cta_developers", { placement: "teaser" })}
                  className="btn btn-gold"
                >
                  مشاهدهٔ فهرست سازندگان
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 12H5M11 18l-6-6 6-6" />
                  </svg>
                </a>
                <span className="font-display text-[10.5px] tracking-[0.06em] text-mist-400/80" dir="ltr">
                  tahanam.info/developers
                </span>
              </div>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-950/70 p-4 shadow-[0_30px_70px_-45px_rgba(0,0,0,1)]">
                <svg viewBox="0 0 420 240" className="block w-full" aria-hidden="true">
                  <defs>
                    <linearGradient id="teaser-developers-bg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#142443" />
                      <stop offset="100%" stopColor="#0b1220" />
                    </linearGradient>
                  </defs>
                  <rect width="420" height="240" rx="16" fill="url(#teaser-developers-bg)" />
                  <g stroke="rgba(143,178,224,0.1)" strokeWidth="1">
                    <path d="M0 60H420M0 120H420M0 180H420M70 0V240M140 0V240M210 0V240M280 0V240M350 0V240" />
                  </g>
                  <g fill="rgba(25,60,112,0.5)" stroke="rgba(233,197,46,0.28)" strokeWidth="1">
                    <rect x="32" y="112" width="54" height="92" rx="4" />
                    <rect x="96" y="76" width="62" height="128" rx="4" />
                    <rect x="170" y="132" width="48" height="72" rx="4" />
                    <rect x="232" y="54" width="72" height="150" rx="4" />
                    <rect x="318" y="98" width="62" height="106" rx="4" />
                  </g>
                  <g stroke="rgba(211,217,227,0.28)" strokeWidth="1">
                    <path d="M42 132h34M42 150h34M42 168h34" />
                    <path d="M108 96h42M108 116h42M108 136h42M108 156h42" />
                    <path d="M244 76h48M244 98h48M244 120h48M244 142h48M244 164h48" />
                    <path d="M330 118h38M330 138h38M330 158h38" />
                  </g>
                  <path
                    d="M268 42c-9 0-16 7-16 16 0 12 16 27 16 27s16-15 16-27c0-9-7-16-16-16z"
                    fill="#e9c52e"
                    stroke="#0b1220"
                    strokeWidth="2"
                  />
                  <circle cx="268" cy="58" r="5" fill="#0b1220" />
                  <path
                    d="M126 46c-9 0-16 7-16 16 0 12 16 27 16 27s16-15 16-27c0-9-7-16-16-16z"
                    fill="#6b93c9"
                    stroke="#0b1220"
                    strokeWidth="2"
                  />
                  <circle cx="126" cy="62" r="5" fill="#0b1220" />
                </svg>
                <div className="mt-3 flex items-center justify-between text-[10.5px] text-mist-400">
                  <span>سه وضعیت: تکمیل‌شده، در حال اجرا، پیش‌فروش</span>
                  <span className="font-display tracking-[0.18em] text-gold-400" dir="ltr">
                    DIRECTORY
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
