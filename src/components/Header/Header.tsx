import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Logo } from "@/components/brand/Logo";
import { InstagramGlyph } from "@/components/ui/BrandIcon";
import { navSections, navPages, siteConfig, hasPhone, telHref } from "@/config/site";
import { scrollToSection, useScrollSpy, useScrolled } from "@/hooks/useSiteHooks";
import {
  DEVELOPERS_PATH,
  isDevelopersRoute,
  isRentalRoute,
  isValuationRoute,
  sectionHref,
  RENTAL_PATH,
  VALUATION_PATH,
} from "@/utils/routes";
import { trackEvent } from "@/lib/track";
import { cn } from "@/utils/cn";

const ids = navSections.map((s) => s.id);
const EMPTY_IDS: readonly string[] = [];
const EASE = [0.22, 1, 0.36, 1] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(30);
  const isValuation = isValuationRoute();
  const isRental = isRentalRoute();
  const isDevelopers = isDevelopersRoute();
  const isTool = isValuation || isRental || isDevelopers;
  const active = useScrollSpy(isTool ? EMPTY_IDS : ids);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.3 });

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    window.setTimeout(() => scrollToSection(id), open ? 220 : 0);
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500",
          scrolled || open
            ? "bg-navy-950/88 shadow-[0_18px_40px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl"
            : "bg-transparent",
        )}
      >
        <div
          className={cn(
            "shell flex items-center justify-between gap-4 transition-all duration-500",
            scrolled ? "h-[64px]" : "h-[74px]",
          )}
        >
          <a
            href={isTool ? "/" : "#hero"}
            onClick={(e) => {
              if (isTool) return;
              e.preventDefault();
              go("hero");
            }}
            className="group shrink-0 rounded-lg"
            aria-label="امیر طهان — بازگشت به ابتدای صفحه"
          >
            <Logo className="transition-transform duration-500 group-hover:-translate-y-0.5" />
          </a>

          <nav aria-label="ناوبری اصلی" className="hidden items-center gap-1 lg:flex">
            {navSections.map((item) => {
              const isActive = active === item.id;
              return (
                <a
                  key={item.id}
                  href={sectionHref(item.id)}
                  aria-current={isActive ? "true" : undefined}
                  onClick={(e) => {
                    if (isTool) return;
                    e.preventDefault();
                    go(item.id);
                  }}
                  className={cn(
                    "relative whitespace-nowrap rounded-lg px-3.5 py-2 text-[14px] font-medium transition-colors duration-300",
                    isActive ? "text-white" : "text-mist-400 hover:text-white",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-lg border border-gold-500/25 bg-white/[0.06]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{item.label}</span>
                </a>
              );
            })}
            {navPages.map((page) => (
              <a
                key={page.key}
                href={page.href}
                className="relative whitespace-nowrap rounded-lg px-3.5 py-2 text-[14px] font-medium text-mist-400 transition-colors duration-300 hover:text-white"
              >
                {page.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2 md:flex">
              <a
                href={VALUATION_PATH}
                aria-current={isValuation ? "page" : undefined}
                onClick={() => trackEvent("cta_valuation", { placement: "header" })}
                className={cn(
                  "inline-flex items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2.5 text-[12.5px] font-semibold transition-colors",
                  isValuation
                    ? "border-gold-500/55 bg-gold-500/10 text-gold-300"
                    : "border-white/12 text-mist-100 hover:border-gold-500/50 hover:text-gold-400",
                )}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />
                </svg>
                برآورد قیمت
              </a>
              <a
                href={RENTAL_PATH}
                aria-current={isRental ? "page" : undefined}
                onClick={() => trackEvent("cta_rental", { placement: "header" })}
                className={cn(
                  "inline-flex items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2.5 text-[12.5px] font-semibold transition-colors",
                  isRental
                    ? "border-gold-500/55 bg-gold-500/10 text-gold-300"
                    : "border-white/12 text-mist-100 hover:border-gold-500/50 hover:text-gold-400",
                )}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="8.5" cy="8.5" r="4.5" />
                  <path d="M11.8 11.8L21 21M17.5 17.5l2-2M14.5 14.5l2-2" />
                </svg>
                رهن و اجاره
              </a>
              <a
                href={DEVELOPERS_PATH}
                aria-current={isDevelopers ? "page" : undefined}
                onClick={() => trackEvent("cta_developers", { placement: "header" })}
                className={cn(
                  "hidden items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2.5 text-[12.5px] font-semibold transition-colors lg:inline-flex",
                  isDevelopers
                    ? "border-gold-500/55 bg-gold-500/10 text-gold-300"
                    : "border-white/12 text-mist-100 hover:border-gold-500/50 hover:text-gold-400",
                )}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6" />
                </svg>
                سازندگان
              </a>
            </div>
            {hasPhone && (
              <a
                href={telHref}
                onClick={() => trackEvent("call_click", { placement: "header" })}
                className="hidden rounded-xl border border-white/12 px-4 py-2.5 text-[13px] font-semibold text-mist-100 transition-colors hover:border-gold-500/50 hover:text-gold-400 xl:inline-flex"
                dir="ltr"
              >
                {siteConfig.contact.phone}
              </a>
            )}
            <a
              href={sectionHref("contact")}
              onClick={(e) => {
                if (isTool) return;
                e.preventDefault();
                go("contact");
              }}
              className="btn btn-gold hidden whitespace-nowrap !px-5 !py-3 !text-[13.5px] sm:inline-flex"
            >
              درخواست مشاوره
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M11 18l-6-6 6-6" />
              </svg>
            </a>

            <a
              href={sectionHref("contact")}
              onClick={(e) => {
                if (isTool) return;
                e.preventDefault();
                go("contact");
              }}
              aria-label="درخواست مشاوره"
              className="grid h-11 w-11 place-items-center rounded-xl bg-[linear-gradient(135deg,#F2D75B,#E9C52E_60%,#D9B520)] text-navy-950 transition-transform active:scale-95 sm:hidden"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20.5 12.2c0 4-3.8 7.2-8.5 7.2a9.7 9.7 0 01-2.6-.35L4.2 20.5l1.2-3.6A6.9 6.9 0 013.5 12.2C3.5 8.2 7.3 5 12 5s8.5 3.2 8.5 7.2z" />
              </svg>
            </a>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "بستن منو" : "باز کردن منو"}
              className="relative grid h-11 w-11 place-items-center rounded-xl border border-white/12 bg-white/[0.04] transition-colors hover:border-gold-500/45 lg:hidden"
            >
              <span className="relative block h-3.5 w-5">
                <span
                  className={cn(
                    "absolute inset-x-0 top-0 h-[2px] rounded bg-mist-100 transition-transform duration-300",
                    open && "translate-y-[6px] rotate-45",
                  )}
                />
                <span
                  className={cn(
                    "absolute inset-x-0 top-[6px] h-[2px] rounded bg-mist-100 transition-opacity duration-200",
                    open && "opacity-0",
                  )}
                />
                <span
                  className={cn(
                    "absolute inset-x-0 top-[12px] h-[2px] rounded bg-mist-100 transition-transform duration-300",
                    open && "-translate-y-[6px] -rotate-45",
                  )}
                />
              </span>
            </button>
          </div>
        </div>

        <div className="relative h-px w-full bg-white/[0.07]">
          <motion.div
            style={{ scaleX: progress, transformOrigin: "right" }}
            className="h-px w-full bg-gradient-to-l from-gold-500 via-gold-400 to-navy-500"
          />
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="منوی سایت"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div
              className="absolute inset-0 bg-navy-950/95 backdrop-blur-xl"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ y: -18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.42, ease: EASE }}
              className="scroll-brand relative mt-[74px] max-h-[calc(100dvh-74px)] overflow-y-auto px-6 pt-6 pb-10"
            >
              <ul className="flex flex-col">
                {navSections.map((item, i) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 + i * 0.05, duration: 0.45, ease: EASE }}
                    className="border-b border-white/[0.07]"
                  >
                    <a
                      href={sectionHref(item.id)}
                      onClick={(e) => {
                        if (isTool) return;
                        e.preventDefault();
                        go(item.id);
                      }}
                      className="flex items-center justify-between py-4 text-[19px] font-bold text-mist-100 transition-colors active:text-gold-400"
                    >
                      <span className={cn(active === item.id && "text-gold-400")}>{item.label}</span>
                      <span className="font-display text-[11px] tracking-[0.2em] text-mist-400/60">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </a>
                  </motion.li>
                ))}
                {navPages.map((page, i) => (
                  <motion.li
                    key={page.key}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.06 + (navSections.length + i) * 0.05,
                      duration: 0.45,
                      ease: EASE,
                    }}
                    className="border-b border-white/[0.07]"
                  >
                    <a
                      href={page.href}
                      className="flex items-center justify-between py-4 text-[19px] font-bold text-mist-100 transition-colors active:text-gold-400"
                    >
                      <span>{page.label}</span>
                      <span className="font-display text-[11px] tracking-[0.2em] text-mist-400/60">
                        {String(navSections.length + i + 1).padStart(2, "0")}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.42, duration: 0.45, ease: EASE }}
                className="mt-7 flex flex-col gap-3"
              >
                <div className="space-y-2.5">
                  <a
                    href={VALUATION_PATH}
                    aria-current={isValuation ? "page" : undefined}
                    onClick={() => trackEvent("cta_valuation", { placement: "header-menu" })}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-gold-500/35 bg-gold-500/[0.07] px-4 py-3.5"
                  >
                    <span>
                      <span className="block text-[15px] font-bold text-gold-300">برآورد قیمت ملک</span>
                      <span className="mt-0.5 block text-[11px] text-mist-400">
                        با نقشهٔ محله‌های مشهد
                      </span>
                    </span>
                    <span className="rounded-full bg-gold-500 px-2 py-0.5 text-[9.5px] font-bold text-navy-950">
                      جدید
                    </span>
                  </a>
                  <a
                    href={RENTAL_PATH}
                    aria-current={isRental ? "page" : undefined}
                    onClick={() => trackEvent("cta_rental", { placement: "header-menu" })}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3.5"
                  >
                    <span>
                      <span className="block text-[15px] font-bold text-mist-100">رهن و اجاره</span>
                      <span className="mt-0.5 block text-[11px] text-mist-400">
                        رهن کامل، ترکیب پیشنهادی و کمودیعه
                      </span>
                    </span>
                    <span className="rounded-full border border-gold-500/40 px-2 py-0.5 text-[9.5px] font-bold text-gold-300">
                      جدید
                    </span>
                  </a>
                  <a
                    href={DEVELOPERS_PATH}
                    aria-current={isDevelopers ? "page" : undefined}
                    onClick={() => trackEvent("cta_developers", { placement: "header-menu" })}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3.5"
                  >
                    <span>
                      <span className="block text-[15px] font-bold text-mist-100">سازندگان</span>
                      <span className="mt-0.5 block text-[11px] text-mist-400">
                        پروفایلها، پروژهها و نقشهٔ فرضی
                      </span>
                    </span>
                    <span className="rounded-full border border-gold-500/40 px-2 py-0.5 text-[9.5px] font-bold text-gold-300">
                      جدید
                    </span>
                  </a>
                </div>
                <a
                  href={sectionHref("contact")}
                  onClick={(e) => {
                    if (isTool) return;
                    e.preventDefault();
                    go("contact");
                  }}
                  className="btn btn-gold w-full"
                >
                  درخواست مشاوره
                </a>
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={siteConfig.contact.instagramDmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent("instagram_click", { placement: "header-menu" })}
                    className="btn btn-navy w-full !text-[14px]"
                  >
                    <InstagramGlyph className="h-4.5 w-4.5" />
                    دایرکت
                  </a>
                  {hasPhone ? (
                    <a
                      href={telHref}
                      onClick={() => trackEvent("call_click", { placement: "header-menu" })}
                      className="btn btn-navy w-full !text-[14px]"
                    >
                      تماس تلفنی
                    </a>
                  ) : (
                    <a
                      href={siteConfig.contact.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-navy w-full !text-[14px]"
                    >
                      صفحه اینستاگرام
                    </a>
                  )}
                </div>
                <p className="mt-2 text-center text-[12.5px] text-mist-400">
                  {siteConfig.contact.areaFa} · {siteConfig.brand.roleFa}
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
