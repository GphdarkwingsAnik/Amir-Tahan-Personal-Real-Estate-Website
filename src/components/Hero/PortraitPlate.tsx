import { motion, useReducedMotion } from "framer-motion";
import { siteConfig, toFa } from "@/config/site";
import { ASPECTS, defaultPortraitSettings } from "@/config/portrait";
import { usePortrait } from "@/hooks/usePortrait";
import { cn } from "@/utils/cn";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * قاب پرتره رسمی. تصویر واقعی بدون هیچ بازسازی چهره نمایش داده می‌شود؛
 * پس‌زمینه مشکی عکس با حالت ادغام «روشن» در سرمه‌ای برند حل می‌شود.
 * تا زمانی که تصویری ثبت نشده باشد، نشان اختصاصی برند به شکل ترسیم
 * معماری اجرا می‌شود.
 */
export function PortraitPlate({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const { src, hasPortrait, record } = usePortrait();
  const settings = record?.settings ?? defaultPortraitSettings;
  const ratio = ASPECTS[settings.aspect] ?? ASPECTS["3/4"];
  const blendClass =
    settings.blend === "screen"
      ? "mix-blend-screen"
      : settings.blend === "none"
        ? ""
        : "mix-blend-lighten";

  const draw = (delay: number) =>
    reduce
      ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { duration: 1.5, delay, ease: EASE },
        };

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
        style={{ borderRadius: `${(settings.radius / 100) * 50}%` }}
      >
        <div className="grain relative w-full" style={{ aspectRatio: `${ratio}` }}>
          {hasPortrait ? (
            <>
              <img
                src={src}
                alt={siteConfig.portrait.alt}
                width={900}
                height={Math.round(900 / ratio)}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className={cn(
                  "absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out",
                  blendClass,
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
            </>
          ) : (
            <svg viewBox="0 0 400 500" className="h-full w-full" role="img" aria-label="نشان اختصاصی امیر طاهان">
              <defs>
                <pattern id="bp-grid" width="25" height="25" patternUnits="userSpaceOnUse">
                  <path d="M25 0H0V25" fill="none" stroke="#8FB2E0" strokeOpacity="0.09" strokeWidth="1" />
                </pattern>
                <linearGradient id="bp-gold" gradientUnits="userSpaceOnUse" x1="100" y1="110" x2="300" y2="340">
                  <stop offset="0%" stopColor="#F6E493" />
                  <stop offset="48%" stopColor="#E9C52E" />
                  <stop offset="100%" stopColor="#C8A417" />
                </linearGradient>
                <radialGradient id="bp-core" cx="50%" cy="42%" r="52%">
                  <stop offset="0%" stopColor="#2A5CA8" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="#0B1220" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect width="400" height="500" fill="url(#bp-grid)" />
              <rect width="400" height="500" fill="url(#bp-core)" />

              <circle cx="200" cy="232" r="148" fill="none" stroke="#E9C52E" strokeOpacity="0.16" />
              <circle cx="200" cy="232" r="176" fill="none" stroke="#8FB2E0" strokeOpacity="0.14" strokeDasharray="2 9" />

              <g stroke="#E9C52E" strokeOpacity="0.45" strokeWidth="1">
                <path d="M64 140V330M58 140h12M58 330h12" />
                <path d="M110 366h180M110 360v12M290 360v12" />
              </g>
              <text x="46" y="240" fill="#A7AFBD" fontSize="10" fontFamily="Sora, sans-serif" letterSpacing="2" textAnchor="middle" transform="rotate(-90 46 240)">
                EST. 7 YEARS
              </text>

              <motion.path d="M110 330 L200 140 L290 330" fill="none" stroke="#EDF2FA" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" {...draw(0.15)} />
              <motion.path d="M104 258 H296" stroke="url(#bp-gold)" strokeWidth="7" strokeLinecap="round" {...draw(0.55)} />
              <motion.path d="M200 258 V330" stroke="url(#bp-gold)" strokeWidth="7" strokeLinecap="round" {...draw(0.8)} />
              <motion.circle
                cx="200"
                cy="118"
                r="6"
                fill="url(#bp-gold)"
                initial={reduce ? {} : { scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 1.15, duration: 0.5, ease: EASE }}
                style={{ transformOrigin: "200px 118px" }}
              />

              <text x="200" y="410" fill="#E9C52E" fontSize="14" fontFamily="Sora, sans-serif" fontWeight="600" letterSpacing="9" textAnchor="middle">
                AMIR TAHAN
              </text>
              <text x="200" y="436" fill="#A7AFBD" fontSize="10" fontFamily="Sora, sans-serif" letterSpacing="4.5" textAnchor="middle">
                REAL ESTATE ADVISOR
              </text>
              <path d="M150 456h100" stroke="#E9C52E" strokeOpacity="0.35" />
              <text x="200" y="478" fill="#6B93C9" fontSize="9.5" fontFamily="Sora, sans-serif" letterSpacing="3" textAnchor="middle">
                MASHHAD · IR
              </text>
            </svg>
          )}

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
