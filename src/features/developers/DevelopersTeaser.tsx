import { motion, useReducedMotion } from "framer-motion";
import { toFa } from "@/config/site";
import { trackEvent } from "@/lib/track";
import { DEVELOPERS_PATH, developerHref } from "@/utils/routes";
import { Monogram } from "./CoverArt";
import { directoryStats, developerStats, featuredDevelopers } from "./selectors";

const EASE = [0.22, 1, 0.36, 1] as const;

const FEATURES = [
  "فهرست و جستجوی سازندگان",
  "پروفایل اختصاصی",
  "جزئیات پروژه",
  "آمار محاسبه‌شده از داده",
];

/**
 * بخش مستقل «سازندگان» در صفحهٔ اصلی —
 * برخلاف تیزرهای ابزارها (کارت تیره)، این بخش یک باند روشن تمام‌عرض
 * با هویت بصری و فضای اختصاصیِ خودش است.
 */
export function DevelopersTeaser() {
  const reduce = useReducedMotion();
  const stats = directoryStats();
  const featured = featuredDevelopers();

  const statItems = [
    { key: "developers", value: stats.developers, label: "سازندگان" },
    { key: "projects", value: stats.projects, label: "پروژه‌ها" },
    { key: "specialties", value: stats.specialties, label: "حوزه‌های تخصصی" },
  ];

  return (
    <section
      aria-labelledby="developers-teaser-title"
      className="relative overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f7f8fa_60%,var(--color-mist-100)_100%)] py-16 text-navy-850 sm:py-20 lg:py-24"
    >
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold-500/55 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-l from-transparent via-navy-850/20 to-transparent" />
      <div
        aria-hidden
        className="absolute inset-0 opacity-80"
        style={{
          background:
            "radial-gradient(52% 42% at 92% 4%, rgba(25,60,112,0.08), transparent 70%), radial-gradient(44% 40% at 4% 96%, rgba(233,197,46,0.14), transparent 72%)",
        }}
      />

      <div className="shell relative">
        <div className="grid items-start gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          {/* ── سرمقالهٔ بخش ── */}
          <motion.div
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <span className="eyebrow inline-flex items-center gap-2 text-navy-700">
              <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" />
              DEVELOPERS · سازندگان
            </span>
            <h2
              id="developers-teaser-title"
              className="mt-4 max-w-xl text-[26px] leading-[1.4] font-black text-navy-850 sm:text-[32px] lg:text-[36px]"
            >
              سوابق سازندگان و پروژه‌هایشان را قبل از تصمیم ببینید
            </h2>
            <p className="mt-4 max-w-xl text-[13.5px] leading-[2.15] text-mist-600 sm:text-[14.5px]">
              رزومه و حوزهٔ تخصصی هر گروه ساختمانی، همراه با پروژه‌های تکمیل‌شده، در حال اجرا و
              پیش‌فروش آنها؛ با جستجو بر اساس نام، شهر و حوزهٔ فعالیت.
            </p>

            <ul className="mt-6 flex flex-wrap gap-2">
              {FEATURES.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-navy-850/12 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-navy-700"
                >
                  <span className="h-1 w-1 rounded-full bg-gold-500" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-4">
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
              <span className="font-display text-[10.5px] tracking-[0.06em] text-mist-500" dir="ltr">
                tahanam.info/developers
              </span>
            </div>
          </motion.div>

          {/* ── پنل سازندگان منتخب ── */}
          {featured.length > 0 && (
            <motion.div
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
              className="relative overflow-hidden rounded-[26px] bg-[linear-gradient(155deg,#142443_0%,#101d38_45%,#0b1220_100%)] p-5 shadow-[0_50px_100px_-65px_rgba(16,29,56,0.85)] sm:p-6"
            >
              <div aria-hidden className="grain absolute inset-0" />
              <div
                aria-hidden
                className="pointer-events-none absolute -top-24 -left-20 h-64 w-64 rounded-full blur-3xl"
                style={{ background: "radial-gradient(circle, rgba(233,197,46,0.12), transparent 70%)" }}
              />

              <div className="relative flex items-center justify-between gap-3 border-b border-white/[0.1] pb-4">
                <h3 className="text-[13.5px] font-bold text-white">سازندگان منتخب</h3>
                <span className="rounded-full border border-gold-500/35 bg-gold-500/[0.08] px-2.5 py-1 text-[10px] font-bold text-gold-300">
                  {toFa(featured.length)} گروه
                </span>
              </div>

              <ul className="relative mt-3 space-y-2.5">
                {featured.map((developer, index) => {
                  const total = developerStats(developer).total;
                  return (
                    <li key={developer.slug}>
                      <a
                        href={developerHref(developer.slug)}
                        onClick={() =>
                          trackEvent("cta_developers", {
                            placement: "teaser-featured",
                            slug: developer.slug,
                          })
                        }
                        className="group flex items-center gap-3 rounded-2xl border border-white/[0.09] bg-white/[0.035] p-3.5 transition-colors hover:border-gold-500/45 hover:bg-white/[0.06]"
                      >
                        <span className="font-display text-[11px] tabular-nums text-mist-500">
                          {toFa(String(index + 1).padStart(2, "0"))}
                        </span>
                        <Monogram
                          name={developer.name}
                          className="h-11 w-11 shrink-0 rounded-xl text-[16px]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-bold text-white">
                            {developer.name}
                          </span>
                          <span className="mt-1 block truncate text-[11.5px] text-mist-400">
                            {developer.city} · {toFa(total)} پروژه ثبت‌شده
                          </span>
                        </span>
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4 shrink-0 text-mist-500 transition-all duration-300 group-hover:-translate-x-1 group-hover:text-gold-400"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M19 12H5M11 18l-6-6 6-6" />
                        </svg>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}
        </div>

        {/* ── نوار آمار (همیشه از دادهٔ ثبت‌شده محاسبه می‌شود) ── */}
        <motion.dl
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, delay: 0.16, ease: EASE }}
          className="mt-10 grid grid-cols-3 overflow-hidden rounded-2xl border border-navy-850/10 bg-white/80 backdrop-blur-sm sm:mt-12"
        >
          {statItems.map((item, index) => (
            <div
              key={item.key}
              className={`flex flex-col px-4 py-5 text-center sm:px-6 sm:py-6 ${
                index < statItems.length - 1 ? "border-l border-navy-850/10" : ""
              }`}
            >
              <dt className="order-2 mt-2.5 text-[11.5px] font-medium text-mist-600 sm:text-[12.5px]">
                {item.label}
              </dt>
              <dd className="order-1 font-display text-[26px] leading-none font-bold text-navy-850 tabular-nums sm:text-[32px]">
                {toFa(item.value)}
              </dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
