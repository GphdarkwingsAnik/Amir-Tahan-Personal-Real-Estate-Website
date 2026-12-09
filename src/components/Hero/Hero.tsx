import { motion, useReducedMotion } from "framer-motion";
import { PortraitPlate } from "./PortraitPlate";
import { InstagramGlyph, WhatsappGlyph } from "@/components/ui/BrandIcon";
import { hasPhone, hasWhatsapp, siteConfig, telHref, toFa, whatsappHref } from "@/config/site";
import { scrollToSection } from "@/hooks/useSiteHooks";
import { trackEvent, type TrackEvent } from "@/lib/track";
import { expertise } from "@/data/content";

const EASE = [0.22, 1, 0.36, 1] as const;

const QUICK_EVENTS: Record<string, TrackEvent> = {
  map: "maps_click",
  tel: "call_click",
  wa: "whatsapp_click",
  tg: "telegram_click",
};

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

  const quickContacts = [
    {
      key: "map",
      label: "لوکیشن روی گوگل مپ",
      href: siteConfig.contact.mapsUrl,
      external: true,
      icon: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z" />
          <circle cx="12" cy="10" r="2.6" />
        </svg>
      ),
    },
    ...(hasPhone
      ? [
          {
            key: "tel",
            label: "تماس تلفنی",
            href: telHref,
            external: false,
            icon: (
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2.2 2A16.5 16.5 0 014.5 5.7 2 2 0 016.5 3.5z" />
              </svg>
            ),
          },
        ]
      : []),
    ...(hasWhatsapp
      ? [
          {
            key: "wa",
            label: "واتساپ",
            href: whatsappHref(),
            external: true,
            icon: <WhatsappGlyph className="h-[18px] w-[18px]" />,
          },
        ]
      : []),
    ...(siteConfig.contact.telegram
      ? [
          {
            key: "tg",
            label: "تلگرام",
            href: siteConfig.contact.telegram,
            external: true,
            icon: (
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 4L3 11.2l5.4 2 2 6.3 3-3.6 4.8 3.6L21 4z" />
                <path d="M8.4 13.2L21 4l-10.6 9.3" />
              </svg>
            ),
          },
        ]
      : []),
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

          {/* راه‌های ارتباطی فشرده، زیر تصویر هیرو */}
          <motion.div
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.7, ease: EASE }}
            className="mt-8 sm:mt-9"
          >
            <div className="flex items-center justify-center gap-3">
              <span aria-hidden className="h-px w-8 bg-white/10" />
              <span className="text-[11px] font-medium text-mist-400">راه‌های ارتباطی</span>
              <span aria-hidden className="h-px w-8 bg-white/10" />
            </div>

            <ul aria-label="راه‌های ارتباطی" className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
              {quickContacts.map((c, i) => (
                <li key={c.key}>
                  <a
                    href={c.href}
                    {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    onClick={() => {
                      const event = QUICK_EVENTS[c.key];
                      if (event) trackEvent(event, { placement: "hero" });
                    }}
                    aria-label={c.label}
                    title={c.label}
                    className={
                      "grid h-11 w-11 place-items-center rounded-xl border backdrop-blur transition-all duration-300 hover:-translate-y-0.5 " +
                      (i === 0
                        ? "border-gold-500/40 bg-gold-500/[0.12] text-gold-500 hover:bg-gold-500/20"
                        : "border-white/10 bg-white/[0.045] text-mist-100 hover:border-gold-500/55 hover:text-gold-400")
                    }
                  >
                    {c.icon}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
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
              onClick={() => trackEvent("instagram_click", { placement: "hero" })}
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
