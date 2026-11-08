import { motion, useReducedMotion } from "framer-motion";
import { PortraitPlate } from "./PortraitPlate";
import { InstagramGlyph } from "@/components/ui/BrandIcon";
import { siteConfig, toFa } from "@/config/site";
import { scrollToSection } from "@/hooks/useSiteHooks";
import { expertise } from "@/data/content";

const EASE = [0.22, 1, 0.36, 1] as const;

const fade = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay: 0.12 + i * 0.09, ease: EASE },
  }),
};

export function Hero() {
  const reduce = useReducedMotion();
  const stats = [
    { value: toFa(siteConfig.brand.yearsOfExperience), label: "سال سابقه فعالیت" },
    { value: siteConfig.contact.areaFa, label: "محدوده تخصصی", wide: true },
    { value: toFa(expertise.length), label: "حوزه تخصصی" },
  ];

  return (
    <section
      id="hero"
      className="relative isolate overflow-hidden pt-[calc(var(--header-h)+26px)] pb-16 sm:pb-20 lg:pt-[calc(var(--header-h)+56px)] lg:pb-24"
    >
      {/* لایه‌های پس‌زمینه */}
      <div aria-hidden className="absolute inset-0 -z-20 bg-[linear-gradient(165deg,#0E1A31_0%,#101D38_38%,#0B1220_100%)]" />
      <div
        aria-hidden
        className="absolute inset-0 -z-20 opacity-[0.55]"
        style={{
          backgroundImage:
            "linear-gradient(to left, rgba(143,178,224,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(143,178,224,0.07) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(78% 62% at 62% 32%, #000 25%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(78% 62% at 62% 32%, #000 25%, transparent 78%)",
        }}
      />
      <div
        aria-hidden
        className="anim-glow absolute -top-40 -left-32 -z-10 h-[520px] w-[520px] rounded-full blur-[120px]"
        style={{ background: "radial-gradient(circle, rgba(25,60,112,0.85), transparent 68%)" }}
      />
      <div
        aria-hidden
        className="anim-glow absolute top-1/3 -right-24 -z-10 h-[420px] w-[420px] rounded-full blur-[130px]"
        style={{ background: "radial-gradient(circle, rgba(233,197,46,0.13), transparent 70%)", animationDelay: "3s" }}
      />
      <div aria-hidden className="grain absolute inset-0 -z-10" />

      <motion.div initial="hidden" animate="show" className="shell hero-grid">
        {/* هویت */}
        <div className="hero-identity flex flex-col items-start">
          <motion.div
            custom={0}
            variants={fade}
            className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.045] py-2 pr-3 pl-4 backdrop-blur"
          >
            <span className="relative flex h-2 w-2">
              <span className="anim-ring absolute inline-flex h-full w-full rounded-full bg-gold-500" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-500" />
            </span>
            <span className="text-[12.5px] font-medium text-mist-100">پذیرش درخواست مشاوره</span>
            <span className="h-3 w-px bg-white/15" />
            <span className="text-[12.5px] text-mist-400">{siteConfig.contact.areaFa}</span>
          </motion.div>

          <motion.h1
            custom={1}
            variants={fade}
            className="mt-5 text-[40px] leading-[1.15] font-black tracking-[-0.02em] text-white sm:text-[56px] lg:mt-6 lg:text-[68px]"
          >
            {siteConfig.brand.nameFa}
          </motion.h1>

          <motion.div custom={2} variants={fade} className="mt-3 flex items-center gap-3">
            <span className="h-px w-10 bg-gold-500" />
            <span className="font-display text-[11px] font-semibold tracking-[0.36em] text-gold-500">
              {siteConfig.brand.nameEn}
            </span>
          </motion.div>

          <motion.p
            custom={3}
            variants={fade}
            className="mt-4 text-[18px] font-bold text-mist-100 sm:text-[22px] lg:mt-5 lg:text-[23px]"
          >
            {siteConfig.brand.roleFa}
          </motion.p>
        </div>

        {/* قاب پرتره / نشان برند */}
        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, ease: EASE }}
          className="hero-plate mx-auto w-full max-w-[248px] sm:max-w-[320px] lg:max-w-[420px]"
        >
          <PortraitPlate />
        </motion.div>

        {/* ادامه معرفی */}
        <div className="hero-detail flex flex-col items-start">
          <motion.blockquote
            custom={4}
            variants={fade}
            className="border-r-2 border-gold-500/70 pr-5 text-[15.5px] leading-[2.1] text-mist-200 sm:text-[17px] lg:mt-6"
          >
            «{siteConfig.brand.quote}»
          </motion.blockquote>

          <motion.p
            custom={5}
            variants={fade}
            className="mt-5 max-w-xl text-[14.5px] leading-[2.15] text-mist-400 sm:text-[15.5px]"
          >
            {siteConfig.brand.intro}
          </motion.p>

          <motion.div custom={6} variants={fade} className="mt-8 flex w-full flex-wrap gap-3">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("contact");
              }}
              className="btn btn-gold grow sm:grow-0"
            >
              دریافت مشاوره
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M11 18l-6-6 6-6" />
              </svg>
            </a>
            <a
              href="#expertise"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("expertise");
              }}
              className="btn btn-navy grow sm:grow-0"
            >
              مشاهده تخصص‌ها
            </a>
            <a
              href={siteConfig.contact.instagramDmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-navy !px-4"
              aria-label="ارسال دایرکت در اینستاگرام"
            >
              <InstagramGlyph className="h-5 w-5 text-gold-500" />
            </a>
          </motion.div>

          <motion.dl
            custom={7}
            variants={fade}
            className="mt-9 grid w-full grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] lg:mt-10"
          >
            {stats.map((s) => (
              <div key={s.label} className="bg-navy-950/55 px-3 py-4 text-center backdrop-blur sm:px-4">
                <dt
                  className={
                    s.wide
                      ? "text-[13.5px] font-bold text-white sm:text-[15px]"
                      : "font-display text-[24px] leading-none font-bold text-gold-500 sm:text-[28px]"
                  }
                >
                  {s.value}
                </dt>
                <dd className="mt-2 text-[11.5px] leading-tight text-mist-400 sm:text-[12.5px]">
                  {s.label}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </motion.div>

      <button
        type="button"
        onClick={() => scrollToSection("about")}
        aria-label="رفتن به بخش درباره من"
        className="mx-auto mt-14 hidden flex-col items-center gap-2 text-mist-400 transition-colors hover:text-gold-500 lg:flex"
      >
        <span className="font-display text-[10px] tracking-[0.3em]">SCROLL</span>
        <svg viewBox="0 0 24 24" className="anim-bob h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5v14M6 13l6 6 6-6" />
        </svg>
      </button>
    </section>
  );
}

export function KeywordTicker() {
  const words = [
    "قرارداد اجاره",
    "مبایعه‌نامه",
    "خرید و فروش",
    "سرمایه‌گذاری ملکی",
    "ارزش‌افزایی",
    "تحلیل بازار",
    "قاسم‌آباد مشهد",
  ];
  const group = (
    <ul className="flex shrink-0 items-center gap-10 pl-10" aria-hidden="true">
      {words.map((w) => (
        <li key={w} className="flex items-center gap-10 text-[13px] font-medium text-mist-400">
          <span className="whitespace-nowrap">{w}</span>
          <span className="h-1.5 w-1.5 rotate-45 bg-gold-500/70" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="relative overflow-hidden border-y border-white/[0.07] bg-navy-900/70 py-4">
      <div className="anim-ticker flex w-max">
        {group}
        {group}
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-navy-950 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-navy-950 to-transparent" />
    </div>
  );
}
