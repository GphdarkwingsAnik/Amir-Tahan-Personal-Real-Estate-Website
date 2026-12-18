import { motion, useReducedMotion } from "framer-motion";
import { developerHref } from "@/utils/routes";
import { trackEvent } from "@/lib/track";
import { toFa } from "@/config/site";
import { CoverArt, Monogram } from "./CoverArt";
import { developerStats } from "./selectors";
import type { Developer } from "./types";

const EASE = [0.22, 1, 0.36, 1] as const;

/** کارت سازنده در گرید فهرست و بخش سازندگان منتخب. */
export function DeveloperCard({
  developer,
  index = 0,
  large = false,
}: {
  developer: Developer;
  index?: number;
  large?: boolean;
}) {
  const reduce = useReducedMotion();
  const stats = developerStats(developer);

  return (
    <motion.article
      initial={reduce ? { opacity: 1 } : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: EASE, delay: Math.min(index * 0.07, 0.35) }}
      className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-white/[0.09] bg-[linear-gradient(160deg,rgba(16,29,56,0.8),rgba(11,18,32,0.96))] transition-all hover:-translate-y-1 hover:border-gold-500/45 hover:shadow-[0_40px_80px_-60px_rgba(233,197,46,0.6)]"
    >
      <div className="relative">
        {developer.coverImage ? (
          <img
            src={developer.coverImage}
            alt={`کاور ${developer.name}`}
            loading="lazy"
            decoding="async"
            className={large ? "h-44 w-full object-cover" : "h-32 w-full object-cover"}
          />
        ) : (
          <CoverArt
            seed={developer.slug}
            className={large ? "h-44 w-full" : "h-32 w-full"}
            label="تصویر نمایشی"
          />
        )}
        {developer.featured && (
          <span className="absolute top-3 right-3 rounded-full border border-gold-500/45 bg-navy-950/85 px-2.5 py-1 text-[10px] font-bold text-gold-300 backdrop-blur">
            منتخب
          </span>
        )}
        {developer.isSample && (
          <span className="absolute top-3 left-3 rounded-full border border-white/20 bg-navy-950/85 px-2.5 py-1 text-[10px] font-bold text-mist-300 backdrop-blur">
            نمونه
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3">
          {developer.logo ? (
            <img
              src={developer.logo}
              alt={`لوگوی ${developer.name}`}
              loading="lazy"
              decoding="async"
              className="h-12 w-12 shrink-0 rounded-xl border border-white/10 object-cover"
            />
          ) : (
            <Monogram name={developer.name} />
          )}
          <div className="min-w-0">
            <h3
              className={
                large
                  ? "text-[17px] leading-[1.6] font-black text-white"
                  : "text-[15px] leading-[1.6] font-bold text-white"
              }
            >
              <a
                href={developerHref(developer.slug)}
                onClick={() =>
                  trackEvent("developer_profile_open", { slug: developer.slug, placement: "card" })
                }
                className="transition-colors hover:text-gold-300"
              >
                {developer.name}
              </a>
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-mist-400">
              <span>{developer.city}</span>
              {developer.foundedYear && (
                <>
                  <span aria-hidden className="text-mist-600">·</span>
                  <span>فعالیت از {toFa(developer.foundedYear)}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {developer.specialties.length > 0 && (
          <ul className="mt-3.5 flex flex-wrap gap-1.5">
            {developer.specialties.map((item) => (
              <li
                key={item}
                className="rounded-md border border-gold-500/25 bg-gold-500/[0.07] px-2 py-1 text-[10.5px] font-medium text-gold-300"
              >
                {item}
              </li>
            ))}
          </ul>
        )}

        <p
          className={
            large
              ? "mt-3.5 text-[12.5px] leading-[2.1] text-mist-400"
              : "mt-3.5 line-clamp-2 text-[12px] leading-[2] text-mist-400"
          }
        >
          {developer.shortDescription}
        </p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
          <span className="text-[11px] text-mist-500">
            {toFa(stats.total)} پروژهٔ ثبت‌شده
          </span>
          <a
            href={developerHref(developer.slug)}
            onClick={() =>
              trackEvent("developer_profile_open", { slug: developer.slug, placement: "card-link" })
            }
            className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-gold-400 transition-colors hover:text-gold-300"
          >
            مشاهده پروفایل
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
          </a>
        </div>
      </div>
    </motion.article>
  );
}
