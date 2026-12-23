import { Logo } from "@/components/brand/Logo";
import { InstagramGlyph, WhatsappGlyph } from "@/components/ui/BrandIcon";
import { expertise } from "@/data/content";
import {
  hasEmail,
  hasPhone,
  hasWhatsapp,
  mailHref,
  navSections,
  persianYear,
  siteConfig,
  telHref,
  whatsappHref,
} from "@/config/site";
import { scrollToSection } from "@/hooks/useSiteHooks";
import {
  DEVELOPERS_PATH,
  isDevelopersRoute,
  isMagazineRoute,
  isRentalRoute,
  isValuationRoute,
  sectionHref,
  RENTAL_PATH,
  MAGAZINE_PATH,
  VALUATION_PATH,
} from "@/utils/routes";
import { trackEvent } from "@/lib/track";

export function Footer() {
  const c = siteConfig.contact;
  const year = persianYear();
  const isValuation = isValuationRoute();
  const isRental = isRentalRoute();
  const isDevelopers = isDevelopersRoute();
  const isMagazine = isMagazineRoute();
  const isTool = isValuation || isRental || isDevelopers;

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#080E1A] pt-16 pb-8">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(233,197,46,0.5), transparent)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[680px] -translate-x-1/2 rounded-full opacity-40 blur-[110px]"
        style={{ background: "radial-gradient(circle, rgba(25,60,112,0.75), transparent 70%)" }}
      />

      <div className="shell relative">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-[13px] leading-[2.1] text-mist-400">
              مشاوره تخصصی خرید، فروش، اجاره و سرمایه‌گذاری ملکی در {c.areaFa}؛ با تمرکز بر شفافیت
              قرارداد و تصمیم‌گیری آگاهانه.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              <a
                href={c.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("instagram_click", { placement: "footer" })}
                aria-label="صفحه اینستاگرام امیر طهان"
                className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-mist-100 transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/50 hover:text-gold-500"
              >
                <InstagramGlyph className="h-5 w-5" />
              </a>
              {hasWhatsapp && (
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", { placement: "footer" })}
                  aria-label="واتساپ امیر طهان"
                  className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-mist-100 transition-all duration-300 hover:-translate-y-1 hover:border-success/50 hover:text-success"
                >
                  <WhatsappGlyph className="h-5 w-5" />
                </a>
              )}
              {hasPhone && (
                <a
                  href={telHref}
                  onClick={() => trackEvent("call_click", { placement: "footer" })}
                  aria-label="تماس تلفنی با امیر طهان"
                  className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-mist-100 transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/50 hover:text-gold-500"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2.2 2A16.5 16.5 0 014.5 5.7 2 2 0 016.5 3.5z" />
                  </svg>
                </a>
              )}
              {hasEmail && (
                <a
                  href={mailHref}
                  aria-label="ایمیل امیر طهان"
                  className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-mist-100 transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/50 hover:text-gold-500"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2.5" />
                    <path d="M3.8 6.8L12 13l8.2-6.2" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          <nav aria-label="بخش‌های سایت">
            <h3 className="eyebrow text-gold-500">Sections</h3>
            <ul className="mt-5 space-y-3">
              {navSections.map((s) => (
                <li key={s.id}>
                  <a
                    href={sectionHref(s.id)}
                    onClick={(e) => {
                      if (isTool) return;
                      e.preventDefault();
                      scrollToSection(s.id);
                    }}
                    className="group inline-flex items-center gap-2 text-[13.5px] text-mist-400 transition-colors hover:text-white"
                  >
                    <span className="h-px w-0 bg-gold-500 transition-all duration-300 group-hover:w-4" />
                    {s.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={VALUATION_PATH}
                  aria-current={isValuation ? "page" : undefined}
                  onClick={() => trackEvent("cta_valuation", { placement: "footer" })}
                  className="group inline-flex items-center gap-2 text-[13.5px] font-semibold text-gold-400 transition-colors hover:text-gold-300"
                >
                  <span className="h-px w-0 bg-gold-500 transition-all duration-300 group-hover:w-4" />
                  برآورد قیمت ملک
                  <span className="rounded bg-gold-500/15 px-1.5 py-0.5 text-[9px] font-bold text-gold-300">
                    جدید
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={RENTAL_PATH}
                  aria-current={isRental ? "page" : undefined}
                  onClick={() => trackEvent("cta_rental", { placement: "footer" })}
                  className="group inline-flex items-center gap-2 text-[13.5px] font-semibold text-gold-400 transition-colors hover:text-gold-300"
                >
                  <span className="h-px w-0 bg-gold-500 transition-all duration-300 group-hover:w-4" />
                  رهن و اجاره
                  <span className="rounded bg-gold-500/15 px-1.5 py-0.5 text-[9px] font-bold text-gold-300">
                    جدید
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={DEVELOPERS_PATH}
                  aria-current={isDevelopers ? "page" : undefined}
                  onClick={() => trackEvent("cta_developers", { placement: "footer" })}
                  className="group inline-flex items-center gap-2 text-[13.5px] font-semibold text-gold-400 transition-colors hover:text-gold-300"
                >
                  <span className="h-px w-0 bg-gold-500 transition-all duration-300 group-hover:w-4" />
                  سازندگان
                  <span className="rounded bg-gold-500/15 px-1.5 py-0.5 text-[9px] font-bold text-gold-300">
                    جدید
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={MAGAZINE_PATH}
                  aria-current={isMagazine ? "page" : undefined}
                  onClick={() => trackEvent("magazine_click", { placement: "footer" })}
                  className="group inline-flex items-center gap-2 text-[13.5px] font-semibold text-gold-400 transition-colors hover:text-gold-300"
                >
                  <span className="h-px w-0 bg-gold-500 transition-all duration-300 group-hover:w-4" />
                  مجله تخصصی
                  <span className="rounded bg-gold-500/15 px-1.5 py-0.5 text-[9px] font-bold text-gold-300">
                    جدید
                  </span>
                </a>
              </li>
            </ul>
          </nav>

          <div>
            <h3 className="eyebrow text-gold-500">Expertise</h3>
            <ul className="mt-5 space-y-3">
              {expertise.map((e) => (
                <li key={e.id}>
                  <a
                    href={sectionHref("expertise")}
                    onClick={(ev) => {
                      if (isTool) return;
                      ev.preventDefault();
                      scrollToSection("expertise");
                    }}
                    className="group inline-flex items-center gap-2 text-[13.5px] text-mist-400 transition-colors hover:text-white"
                  >
                    <span className="h-px w-0 bg-gold-500 transition-all duration-300 group-hover:w-4" />
                    {e.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="eyebrow text-gold-500">Contact</h3>
            <ul className="mt-5 space-y-4 text-[13.5px] text-mist-400">
              <li>
                <a
                  href={c.instagramDmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("instagram_click", { placement: "footer" })}
                  className="transition-colors hover:text-gold-500"
                >
                  دایرکت اینستاگرام
                </a>
                <span className="mt-1 block font-display text-[12px] text-mist-500" dir="ltr">
                  @{c.instagramHandle}
                </span>
              </li>
              {hasPhone && (
                <li>
                  <a
                    href={telHref}
                    onClick={() => trackEvent("call_click", { placement: "footer" })}
                    className="font-display transition-colors hover:text-gold-500"
                    dir="ltr"
                  >
                    {c.phone}
                  </a>
                </li>
              )}
              {hasEmail && (
                <li>
                  <a href={mailHref} className="font-display text-[12.5px] transition-colors hover:text-gold-500" dir="ltr">
                    {c.email}
                  </a>
                </li>
              )}
              <li>
                <a
                  href={c.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("maps_click", { placement: "footer" })}
                  className="transition-colors hover:text-gold-500"
                >
                  {c.areaFa}
                </a>
              </li>
            </ul>
            <a
              href={sectionHref("contact")}
              onClick={(e) => {
                if (isTool) return;
                e.preventDefault();
                scrollToSection("contact");
              }}
              className="btn btn-gold mt-6 w-full !py-3 !text-[13.5px]"
            >
              درخواست مشاوره
            </a>
            <a
              href={VALUATION_PATH}
              onClick={() => trackEvent("cta_valuation", { placement: "footer" })}
              className="btn btn-navy mt-2 w-full !py-3 !text-[12.5px]"
            >
              برآورد قیمت ملک
            </a>
            <a
              href={RENTAL_PATH}
              onClick={() => trackEvent("cta_rental", { placement: "footer" })}
              className="btn btn-navy mt-2 w-full !py-3 !text-[12.5px]"
            >
              رهن و اجاره
            </a>
            <a
              href={DEVELOPERS_PATH}
              onClick={() => trackEvent("cta_developers", { placement: "footer" })}
              className="btn btn-navy mt-2 w-full !py-3 !text-[12.5px]"
            >
              سازندگان
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-white/[0.07] pt-7 sm:flex-row">
          <div className="flex items-center gap-3">
            <Logo className="h-8" />
            <p className="text-[12.5px] text-mist-500">
              © {year} {siteConfig.brand.nameFa} — تمامی حقوق محفوظ است.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <span className="font-display text-[10px] tracking-[0.28em] text-mist-500">
              {siteConfig.brand.nameEn}
            </span>
            <button
              type="button"
              onClick={() => {
                if (isTool) {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                  return;
                }
                scrollToSection("hero");
              }}
              className="group inline-flex items-center gap-2 text-[12.5px] text-mist-400 transition-colors hover:text-gold-500"
            >
              بازگشت به بالا
              <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
