import { motion, useReducedMotion } from "framer-motion";
import {
  hasPhone,
  hasWhatsapp,
  siteConfig,
  telHref,
  whatsappHref,
} from "@/config/site";
import { trackEvent } from "@/lib/track";
import { InstagramGlyph, WhatsappGlyph } from "@/components/ui/BrandIcon";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * دعوت به ارتباط با امیر طهان در انتهای صفحه‌ها بخش سازندگان.
 * در نسخهٔ اول هیچ فرم جدیدی اضافه نمی‌شود؛ فقط لینک به کانالهای موجود.
 */
export function ContactCTA({
  title = "دربارهٔ سازنده یا پروژه سؤالی دارید؟",
  text = "پیش از هر تصمیمی، سوابق، شرایط قرارداد و وضعیت پروژه را با هم بررسی می‌کنیم. از طریق کانالهای زیر در تماس باشید.",
}: {
  title?: string;
  text?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <section aria-labelledby="developers-contact-title" className="relative py-14 sm:py-16">
      <div className="shell">
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-70px" }}
          transition={{ duration: 0.65, ease: EASE }}
          className="relative overflow-hidden rounded-[26px] border border-white/[0.09] bg-[linear-gradient(150deg,rgba(16,29,56,0.92),rgba(11,18,32,0.97))] p-6 sm:p-8 lg:p-9"
        >
          <div aria-hidden className="grain absolute inset-0" />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-28 -left-24 h-72 w-72 rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(233,197,46,0.12), transparent 70%)" }}
          />

          <div className="relative grid items-center gap-7 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <span className="eyebrow inline-flex items-center gap-2 text-gold-500">
                <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" />
                CONSULTATION · مشاوره
              </span>
              <h2
                id="developers-contact-title"
                className="mt-3 max-w-xl text-[21px] leading-[1.5] font-black text-white sm:text-[26px]"
              >
                {title}
              </h2>
              <p className="mt-3 max-w-xl text-[13px] leading-[2.1] text-mist-400">{text}</p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {hasWhatsapp && (
                  <a
                    href={whatsappHref("سلام، دربارهٔ بخش سازندگان و پروژه‌ها سؤالی داشتم.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent("cta_developers", { placement: "contact-whatsapp" })}
                    className="btn btn-gold"
                  >
                    <WhatsappGlyph className="h-4 w-4" />
                    گفت‌وگو در واتساپ
                  </a>
                )}
                {hasPhone && (
                  <a
                    href={telHref}
                    onClick={() => trackEvent("cta_developers", { placement: "contact-phone" })}
                    className="btn btn-navy"
                  >
                    تماس تلفنی
                  </a>
                )}
                <a
                  href="/#contact"
                  onClick={() => trackEvent("cta_developers", { placement: "contact-section" })}
                  className="btn btn-navy"
                >
                  صفحهٔ تماس
                </a>
              </div>
            </div>

            <ul className="grid gap-2.5 rounded-2xl border border-white/10 bg-navy-950/70 p-4">
              {[
                { label: "دفتر", value: siteConfig.contact.officeAddress },
                { label: "محدودهٔ فعالیت", value: siteConfig.contact.areaFa },
                { label: "اینستاگرام", value: `@${siteConfig.contact.instagramHandle}` },
              ].map((item) => (
                <li
                  key={item.label}
                  className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"
                >
                  <span className="text-[10.5px] text-mist-500">{item.label}</span>
                  <p className="mt-0.5 text-[12px] leading-[1.9] text-mist-200">{item.value}</p>
                </li>
              ))}
              <li>
                <a
                  href={siteConfig.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("instagram_click", { placement: "developers-cta" })}
                  className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5 text-[12px] text-mist-300 transition-colors hover:border-gold-500/40 hover:text-white"
                >
                  <InstagramGlyph className="h-4 w-4" />
                  دنبال کردن اینستاگرام
                </a>
              </li>
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
