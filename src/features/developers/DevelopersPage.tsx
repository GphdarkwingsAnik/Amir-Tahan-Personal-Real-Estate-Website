import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { trackEvent } from "@/lib/track";
import { toFa } from "@/config/site";
import { DEVELOPERS_PATH } from "@/utils/routes";
import { Breadcrumbs } from "./Breadcrumbs";
import { ContactCTA } from "./ContactCTA";
import { DeveloperCard } from "./DeveloperCard";
import {
  developerCities,
  developerSpecialties,
  featuredDevelopers,
  filterDevelopers,
  getDevelopers,
  hasActiveFilter,
} from "./selectors";
import { usePageMeta } from "./usePageMeta";

const EASE = [0.22, 1, 0.36, 1] as const;

export function DevelopersPage() {
  const reduce = useReducedMotion();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [specialty, setSpecialty] = useState("");

  usePageMeta({
    title: "سازندگان و گروه‌ها ساختمانی | امیر طهان",
    description:
      "فهرست سازندگان و گروه‌ها ساختمانی با رزومه، سوابق فعالیت و پروژه‌های تکمیل‌شده، در حال اجرا و پیش‌فروش؛ همراه با جستجو و فیلتر بر اساس شهر و حوزهٔ تخصصی.",
    path: DEVELOPERS_PATH,
  });

  const cities = developerCities();
  const specialties = developerSpecialties();
  const featured = featuredDevelopers();
  const results = useMemo(
    () => filterDevelopers({ q, city, specialty }),
    [q, city, specialty],
  );
  const filtered = hasActiveFilter({ q, city, specialty });

  /** آمار صفحهٔ فهرست — مستقیم از روی داده محاسبه می‌شود. */
  const stats = useMemo(() => {
    const all = getDevelopers();
    return {
      developers: all.length,
      projects: all.reduce((sum, item) => sum + item.projects.length, 0),
      cities: new Set(all.map((item) => item.city)).size,
    };
  }, []);

  const reset = () => {
    setQ("");
    setCity("");
    setSpecialty("");
  };

  const reportFilter = () => {
    trackEvent("developer_filter", {
      q: q || "-",
      city: city || "-",
      specialty: specialty || "-",
    });
  };

  return (
    <div className="min-h-screen bg-navy-950">
      <a
        href="#developers-list"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:z-[60] focus:rounded-lg focus:bg-gold-500 focus:px-4 focus:py-2 focus:text-[13px] focus:font-bold focus:text-navy-950"
      >
        پرش به فهرست سازندگان
      </a>

      <Header />

      <main>
        {/* ── هدر اختصاصی صفحه ── */}
        <section className="relative isolate overflow-hidden pt-[calc(var(--header-h)+34px)] pb-10 sm:pb-14">
          <div
            aria-hidden
            className="absolute inset-0 -z-20 bg-[linear-gradient(165deg,#0E1A31_0%,#101D38_42%,#0B1220_100%)]"
          />
          <div
            aria-hidden
            className="absolute inset-0 -z-20 opacity-60"
            style={{
              backgroundImage:
                "linear-gradient(to left, rgba(143,178,224,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(143,178,224,0.07) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              maskImage: "radial-gradient(75% 70% at 55% 30%, #000 20%, transparent 78%)",
              WebkitMaskImage: "radial-gradient(75% 70% at 55% 30%, #000 20%, transparent 78%)",
            }}
          />
          <div
            aria-hidden
            className="anim-glow pointer-events-none absolute -top-32 -left-24 -z-10 h-[420px] w-[420px] rounded-full blur-[120px]"
            style={{ background: "radial-gradient(circle, rgba(25,60,112,0.8), transparent 68%)" }}
          />
          <div aria-hidden className="grain absolute inset-0 -z-10" />

          <div className="shell">
            <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "سازندگان" }]} />

            <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
              <motion.div
                initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: EASE, delay: 0.05 }}
              >
                <div className="inline-flex items-center gap-2.5 rounded-full border border-gold-500/30 bg-gold-500/[0.07] py-1.5 pr-3 pl-4">
                  <span className="relative flex h-2 w-2">
                    <span className="anim-ring absolute inline-flex h-full w-full rounded-full bg-gold-500" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-500" />
                  </span>
                  <span className="text-[11.5px] font-semibold text-gold-300">
                    مرجع معرفی سازندگان
                  </span>
                </div>

                <h1 className="mt-4 text-[23px] leading-[1.35] font-black tracking-[-0.01em] text-white sm:text-[clamp(27px,3.2vw,40px)]">
                  سازندگان و گروه‌ها ساختمانی
                </h1>

                <p className="mt-4 max-w-xl text-[13.5px] leading-[2.15] text-mist-400">
                  رزومه و سوابق فعالیت گروه‌ها ساختمانی را بررسی کنید و پروژه‌های
                  تکمیل‌شده، در حال اجرا و پیش‌فروش هر سازنده را در یک نگاه ببینید.
                  این بخش برای شناخت سازنده و مقایسهٔ سوابق طراحی شده است.
                </p>

                <dl className="mt-6 flex flex-wrap gap-3">
                  {[
                    { label: "سازندهٔ ثبت‌شده", value: toFa(stats.developers) },
                    { label: "پروژهٔ ثبت‌شده", value: toFa(stats.projects) },
                    { label: "شهر فعالیت", value: toFa(stats.cities) },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2.5"
                    >
                      <dt className="text-[10.5px] text-mist-500">{item.label}</dt>
                      <dd className="mt-0.5 font-display text-[17px] font-bold text-gold-300">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </motion.div>

              <motion.div
                initial={reduce ? { opacity: 1 } : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
                className="relative"
                aria-hidden="true"
              >
                <HeroArchitectureArt />
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── جستجو و فیلترها ── */}
        <section aria-labelledby="developers-filter-title" className="relative py-6 sm:py-8">
          <div className="shell">
            <div className="rounded-2xl border border-white/[0.09] bg-[linear-gradient(160deg,rgba(16,29,56,0.7),rgba(11,18,32,0.92))] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="developers-filter-title" className="text-[14px] font-bold text-white">
                  جستجو و فیلتر سازندگان
                </h2>
                <p aria-live="polite" className="text-[11.5px] text-mist-400">
                  {filtered ? `${toFa(results.length)} نتیجه` : `${toFa(results.length)} سازنده`}
                </p>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_auto]">
                <label className="block">
                  <span className="mb-1.5 block text-[11px] text-mist-400">نام سازنده</span>
                  <input
                    type="search"
                    value={q}
                    onChange={(event) => setQ(event.target.value)}
                    onBlur={reportFilter}
                    placeholder="جستجو بر اساس نام گروه ساختمانی…"
                    className="field"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[11px] text-mist-400">شهر</span>
                  <select
                    value={city}
                    onChange={(event) => {
                      setCity(event.target.value);
                      reportFilter();
                    }}
                    className="field"
                  >
                    <option value="">همهٔ شهرها</option>
                    {cities.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[11px] text-mist-400">حوزهٔ تخصصی</span>
                  <select
                    value={specialty}
                    onChange={(event) => {
                      setSpecialty(event.target.value);
                      reportFilter();
                    }}
                    className="field"
                  >
                    <option value="">همهٔ حوزه‌ها</option>
                    {specialties.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => {
                      reset();
                      trackEvent("developer_filter", { q: "reset", city: "-", specialty: "-" });
                    }}
                    disabled={!filtered}
                    className="btn btn-navy w-full px-4 text-[13px] md:w-auto disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    پاک کردن فیلترها
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── سازندگان منتخب ── */}
        {!filtered && featured.length > 0 && (
          <section aria-labelledby="featured-developers-title" className="py-8 sm:py-10">
            <div className="shell">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="eyebrow text-gold-500">FEATURED</span>
                  <h2
                    id="featured-developers-title"
                    className="mt-2 text-[19px] leading-[1.5] font-black text-white sm:text-[24px]"
                  >
                    سازندگان منتخب
                  </h2>
                </div>
                <span className="hidden text-[11.5px] text-mist-500 sm:block">
                  حداکثر ۳ پروفایل
                </span>
              </div>

              <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {featured.map((developer, index) => (
                  <DeveloperCard key={developer.id} developer={developer} index={index} large />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── فهرست همهٔ سازندگان ── */}
        <section id="developers-list" aria-labelledby="developers-list-title" className="py-8 sm:py-10">
          <div className="shell">
            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="eyebrow text-gold-500">DIRECTORY</span>
                <h2
                  id="developers-list-title"
                  className="mt-2 text-[19px] leading-[1.5] font-black text-white sm:text-[24px]"
                >
                  {filtered ? "نتایج جستجو" : "همهٔ سازندگان"}
                </h2>
              </div>
            </div>

            {results.length > 0 ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((developer, index) => (
                  <DeveloperCard key={developer.id} developer={developer} index={index} />
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
                <p className="text-[13.5px] font-bold text-white">
                  سازنده‌ای با این مشخصات پیدا نشد
                </p>
                <p className="mx-auto mt-2 max-w-md text-[12px] leading-[2] text-mist-400">
                  عبارت جستجو را کوتاه‌تر کنید یا فیلتر شهر و حوزهٔ تخصصی را بردارید.
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="btn btn-navy mt-5 px-5 text-[13px]"
                >
                  نمایش همهٔ سازندگان
                </button>
              </div>
            )}
          </div>
        </section>

        <ContactCTA />
      </main>

      <Footer />
    </div>
  );
}

/** تصویر شاخص معماری — ترکیب گرافیکی انتزاعی، نه عکس واقعی. */
function HeroArchitectureArt() {
  return (
    <div className="relative overflow-hidden rounded-[26px] border border-white/10 bg-navy-900/70 shadow-[0_50px_100px_-75px_rgba(0,0,0,1)]">
      <svg viewBox="0 0 520 380" className="block h-full w-full" role="presentation">
        <defs>
          <linearGradient id="dev-hero-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#16264a" />
            <stop offset="100%" stopColor="#0b1220" />
          </linearGradient>
          <linearGradient id="dev-hero-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f6e493" />
            <stop offset="100%" stopColor="#c8a417" />
          </linearGradient>
        </defs>
        <rect width="520" height="380" fill="url(#dev-hero-sky)" />
        <g stroke="rgba(143,178,224,0.14)" strokeWidth="1">
          <path d="M0 76H520M0 152H520M0 228H520M0 304H520" />
          <path d="M87 0V380M174 0V380M261 0V380M348 0V380M435 0V380" />
        </g>

        {/* سیلوئت ساختمان‌ها */}
        <g stroke="rgba(107,147,201,0.5)">
          <rect x="40" y="176" width="86" height="204" fill="rgba(16,29,56,0.96)" />
          <rect x="146" y="112" width="104" height="268" fill="rgba(34,80,143,0.75)" />
          <rect x="270" y="204" width="78" height="176" fill="rgba(16,29,56,0.96)" />
          <rect x="368" y="146" width="112" height="234" fill="rgba(20,36,67,0.96)" />
        </g>

        <g fill="rgba(246,228,147,0.75)">
          <rect x="164" y="136" width="12" height="16" />
          <rect x="192" y="136" width="12" height="16" />
          <rect x="220" y="136" width="12" height="16" />
          <rect x="164" y="176" width="12" height="16" />
          <rect x="220" y="176" width="12" height="16" />
          <rect x="392" y="170" width="12" height="16" />
          <rect x="428" y="170" width="12" height="16" />
          <rect x="392" y="214" width="12" height="16" />
          <rect x="464" y="214" width="12" height="16" />
        </g>
        <g fill="rgba(232,235,241,0.3)">
          <rect x="62" y="204" width="10" height="14" />
          <rect x="94" y="204" width="10" height="14" />
          <rect x="62" y="248" width="10" height="14" />
          <rect x="290" y="232" width="10" height="14" />
          <rect x="320" y="232" width="10" height="14" />
          <rect x="290" y="276" width="10" height="14" />
        </g>

        <path d="M0 352H520" stroke="url(#dev-hero-gold)" strokeWidth="2" strokeDasharray="10 9" />
        <circle cx="454" cy="72" r="30" fill="rgba(233,197,46,0.14)" />
        <circle cx="454" cy="72" r="14" fill="rgba(233,197,46,0.4)" />
      </svg>
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(11,18,32,0.75),transparent_55%)]" />
      <span className="absolute right-4 bottom-4 rounded-full border border-white/15 bg-navy-950/75 px-3 py-1 text-[10.5px] font-semibold text-mist-300 backdrop-blur">
        تصویر گرافیکی نمایشی
      </span>
    </div>
  );
}
