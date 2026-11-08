import { Logo, Monogram } from "@/components/brand/Logo";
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

export function Footer() {
  const c = siteConfig.contact;
  const year = persianYear();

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
                aria-label="صفحه اینستاگرام امیر طاهان"
                className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-mist-100 transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/50 hover:text-gold-500"
              >
                <InstagramGlyph className="h-5 w-5" />
              </a>
              {hasWhatsapp && (
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="واتساپ امیر طاهان"
                  className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-mist-100 transition-all duration-300 hover:-translate-y-1 hover:border-success/50 hover:text-success"
                >
                  <WhatsappGlyph className="h-5 w-5" />
                </a>
              )}
              {hasPhone && (
                <a
                  href={telHref}
                  aria-label="تماس تلفنی با امیر طاهان"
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
                  aria-label="ایمیل امیر طاهان"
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
                    href={`#${s.id}`}
                    onClick={(e) => {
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
            </ul>
          </nav>

          <div>
            <h3 className="eyebrow text-gold-500">Expertise</h3>
            <ul className="mt-5 space-y-3">
              {expertise.map((e) => (
                <li key={e.id}>
                  <a
                    href="#expertise"
                    onClick={(ev) => {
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
                  <a href={telHref} className="font-display transition-colors hover:text-gold-500" dir="ltr">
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
                  className="transition-colors hover:text-gold-500"
                >
                  {c.areaFa}
                </a>
              </li>
            </ul>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("contact");
              }}
              className="btn btn-gold mt-6 w-full !py-3 !text-[13.5px]"
            >
              درخواست مشاوره
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-white/[0.07] pt-7 sm:flex-row">
          <div className="flex items-center gap-3">
            <Monogram className="h-8 w-8" tone="dark" framed={false} />
            <p className="text-[12.5px] text-mist-500">
              © {year} {siteConfig.brand.nameFa} — تمامی حقوق محفوظ است.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <span className="font-display text-[10px] tracking-[0.28em] text-mist-500">
              {siteConfig.brand.nameEn}
            </span>
            <a
              href="#portrait"
              className="group inline-flex items-center gap-2 text-[12.5px] text-mist-400 transition-colors hover:text-gold-500"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2.5" />
                <circle cx="9" cy="10.5" r="2" />
                <path d="M3.5 17l5-4 4 3 3-2.5 5 4" />
              </svg>
              استودیوی تصویر
            </a>
            <button
              type="button"
              onClick={() => scrollToSection("hero")}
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
