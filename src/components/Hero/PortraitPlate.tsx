import { motion, useReducedMotion } from "framer-motion";
import { siteConfig, toFa } from "@/config/site";
import { cn } from "@/utils/cn";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * قاب پرتره رسمی. تصویر واقعی بدون هیچ بازسازی چهره نمایش داده می‌شود؛
 * پس‌زمینه مشکی عکس با حالت ادغام «روشن» در سرمه‌ای برند حل می‌شود.
 */
export function PortraitPlate({ className }: { className?: string }) {
  const reduce = useReducedMotion();

  return (
    <div className={cn("relative", className)}>
      <div
        aria-hidden
        className="anim-glow pointer-events-none absolute -inset-10 -z-10 rounded-full opacity-80 blur-3xl"
        style={{
          background:
            "radial-gradient(46% 42% at 68% 26%, rgba(34,80,143,0.55), transparent 70%), radial-gradient(38% 36% at 26% 78%, rgba(233,197,46,0.20), transparent 72%)",
        }}
      />

      <div
        className="relative isolate overflow-hidden border border-white/10 bg-[linear-gradient(160deg,#16294C_0%,#101D38_46%,#0B1220_100%)] shadow-[0_50px_90px_-50px_rgba(0,0,0,0.95)]"
        style={{ borderRadius: "3.5%" }}
      >
        <div className="grain relative w-full" style={{ aspectRatio: "3 / 4" }}>
          <img
            src={siteConfig.portrait.src}
            alt={siteConfig.portrait.alt}
            width={900}
            height={1200}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className={cn(
              "absolute inset-0 h-full w-full object-cover mix-blend-lighten transition-transform duration-[1400ms] ease-out",
              !reduce && "hover:scale-[1.025]",
            )}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5"
            style={{
              background:
                "linear-gradient(to top, rgba(11,18,32,0.94) 0%, rgba(11,18,32,0.55) 45%, rgba(11,18,32,0) 100%)",
            }}
          />
          <motion.figcaption
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.7, ease: EASE }}
            className="absolute inset-x-0 bottom-0 px-5 pb-5 text-right"
          >
            <span className="block font-display text-[9.5px] tracking-[0.3em] text-gold-500">
              {siteConfig.brand.nameEn}
            </span>
            <span className="mt-2 block text-[16px] font-extrabold text-white">
              {siteConfig.brand.nameFa}
            </span>
            <span className="mt-1 block text-[11.5px] text-mist-400">
              {siteConfig.brand.roleFa} · {siteConfig.contact.areaFa}
            </span>
          </motion.figcaption>

          {!reduce && (
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="anim-sheen absolute -inset-y-8 -right-1/3 w-1/3 bg-gradient-to-l from-transparent via-white/[0.07] to-transparent" />
            </div>
          )}

          <span aria-hidden className="pointer-events-none absolute top-4 right-4 h-6 w-6 border-t border-r border-gold-500/60" />
          <span aria-hidden className="pointer-events-none absolute top-4 left-4 hidden h-6 w-6 border-t border-l border-gold-500/60 sm:block" />
          <span aria-hidden className="pointer-events-none absolute bottom-4 right-4 h-6 w-6 border-r border-b border-gold-500/60" />
          <span aria-hidden className="pointer-events-none absolute bottom-4 left-4 h-6 w-6 border-b border-l border-gold-500/60" />
        </div>
      </div>

      <motion.div
        initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.85, rotate: -8 }}
        animate={{ opacity: 1, scale: 1, rotate: -6 }}
        transition={{ delay: 1.25, duration: 0.7, ease: EASE }}
        className="absolute top-3 left-3 grid h-[78px] w-[78px] place-items-center rounded-2xl border border-gold-500/35 bg-navy-950/92 text-center shadow-[0_20px_45px_-22px_rgba(0,0,0,0.9)] backdrop-blur sm:top-auto sm:-bottom-5 sm:-left-6 sm:h-[100px] sm:w-[100px]"
      >
        <div>
          <div className="font-display text-[26px] leading-none font-bold text-gold-500 sm:text-[30px]">
            {toFa(siteConfig.brand.yearsOfExperience)}
          </div>
          <div className="mt-1.5 text-[11px] leading-none font-semibold text-mist-100">سال تجربه</div>
          <div className="mt-1.5 font-display text-[7.5px] tracking-[0.2em] text-mist-400">EXPERIENCE</div>
        </div>
      </motion.div>
    </div>
  );
}
