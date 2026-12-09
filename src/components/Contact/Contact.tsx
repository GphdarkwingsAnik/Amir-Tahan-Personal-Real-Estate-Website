import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { RequestComposer } from "./RequestComposer";
import { InstagramGlyph, WhatsappGlyph } from "@/components/ui/BrandIcon";
import {
  hasEmail,
  hasPhone,
  hasWhatsapp,
  mailHref,
  siteConfig,
  telHref,
  whatsappHref,
  type SectionId,
} from "@/config/site";
import type { RequestTopic } from "@/data/content";
import { trackEvent } from "@/lib/track";

const checklist = [
  "نوع ملک و متراژ تقریبی",
  "محدوده یا محله مورد نظر",
  "بازه بودجه یا ودیعه",
  "زمان‌بندی شما برای معامله",
];

export function Contact({ prefill }: { prefill: { topic: RequestTopic; nonce: number } | null }) {
  const c = siteConfig.contact;

  return (
    <section
      id={"contact" satisfies SectionId}
      className="relative overflow-hidden bg-navy-950 py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(55% 45% at 85% 0%, rgba(25,60,112,0.55), transparent 70%), radial-gradient(45% 40% at 5% 95%, rgba(233,197,46,0.10), transparent 72%)",
        }}
      />
      <div aria-hidden className="grain absolute inset-0" />

      <div className="shell relative">
        <SectionHeading
          eyebrow="Contact"
          index={7}
          title="گفت‌وگو را از همین‌جا شروع کنیم"
          lead="کوتاه بگویید دنبال چه هستید؛ پیش از هر پیشنهادی، شرایط معامله و گزینه‌های منطقی با هم بررسی می‌شوند."
          className="max-w-2xl"
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-8">
          <Reveal>
            <RequestComposer prefill={prefill} />
          </Reveal>

          <div className="flex flex-col gap-4 lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start">
            <Reveal delay={0.06}>
              <a
                href={c.instagramDmUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("instagram_click", { placement: "contact" })}
                className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-gold-500/25 bg-[linear-gradient(140deg,rgba(233,197,46,0.13),rgba(25,60,112,0.28))] p-5 transition-all duration-400 hover:-translate-y-1 hover:border-gold-500/60"
              >
                <span
                  aria-hidden
                  className="absolute -top-16 -left-10 h-40 w-40 rounded-full opacity-60 blur-3xl"
                  style={{ background: "radial-gradient(circle, rgba(233,197,46,0.28), transparent 70%)" }}
                />
                <span
                  className="relative grid h-13 w-13 shrink-0 place-items-center rounded-2xl p-3.5 text-white"
                  style={{
                    background: "linear-gradient(135deg,#F2D75B 0%,#E0763C 38%,#C7568C 70%,#3A6CB0 100%)",
                  }}
                >
                  <InstagramGlyph className="h-6 w-6" />
                </span>
                <span className="relative min-w-0 flex-1">
                  <span className="block text-[15.5px] font-bold text-white">دایرکت اینستاگرام</span>
                  <span className="mt-1 block text-[12.5px] text-mist-400">
                    مسیر اصلی دریافت درخواست مشاوره
                  </span>
                </span>
                <svg viewBox="0 0 24 24" className="relative h-5 w-5 shrink-0 text-gold-500 transition-transform duration-300 group-hover:-translate-x-1.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M19 12H5M11 18l-6-6 6-6" />
                </svg>
              </a>
            </Reveal>

            {hasPhone && (
              <Reveal delay={0.09}>
                <a href={telHref} onClick={() => trackEvent("call_click", { placement: "contact" })} className="group flex items-center gap-4 rounded-2xl border border-white/[0.09] bg-white/[0.035] p-5 transition-all duration-400 hover:-translate-y-1 hover:border-gold-500/45">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-gold-500/25 bg-gold-500/[0.07] text-gold-500">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2.2 2A16.5 16.5 0 014.5 5.7 2 2 0 016.5 3.5z" />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-bold text-white">تماس تلفنی</span>
                    <span className="mt-1 block font-display text-[13px] text-mist-400" dir="ltr">
                      {c.phone}
                    </span>
                  </span>
                </a>
              </Reveal>
            )}

            {hasWhatsapp && (
              <Reveal delay={0.11}>
                <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("whatsapp_click", { placement: "contact" })} className="group flex items-center gap-4 rounded-2xl border border-white/[0.09] bg-white/[0.035] p-5 transition-all duration-400 hover:-translate-y-1 hover:border-success/50">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-success/30 bg-success/10 text-success">
                    <WhatsappGlyph className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-bold text-white">واتساپ</span>
                    <span className="mt-1 block text-[12.5px] text-mist-400">ارسال پیام و مستندات ملک</span>
                  </span>
                </a>
              </Reveal>
            )}

            <Reveal delay={0.13}>
              <a
                href={c.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("instagram_click", { placement: "contact" })}
                className="group flex items-center gap-4 rounded-2xl border border-white/[0.09] bg-white/[0.035] p-5 transition-all duration-400 hover:-translate-y-1 hover:border-gold-500/45"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-white/12 bg-white/[0.05] text-mist-100">
                  <InstagramGlyph className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold text-white">صفحه اینستاگرام</span>
                  <span className="mt-1 block font-display text-[12.5px] text-mist-400" dir="ltr">
                    @{c.instagramHandle}
                  </span>
                </span>
              </a>
            </Reveal>

            {hasEmail && (
              <Reveal delay={0.15}>
                <a href={mailHref} className="group flex items-center gap-4 rounded-2xl border border-white/[0.09] bg-white/[0.035] p-5 transition-all duration-400 hover:-translate-y-1 hover:border-gold-500/45">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-white/12 bg-white/[0.05] text-mist-100">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="14" rx="2.5" />
                      <path d="M3.8 6.8L12 13l8.2-6.2" />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-bold text-white">ایمیل</span>
                    <span className="mt-1 block font-display text-[12.5px] text-mist-400" dir="ltr">
                      {c.email}
                    </span>
                  </span>
                </a>
              </Reveal>
            )}

            <Reveal delay={0.17}>
              <a
                href={c.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("maps_click", { placement: "contact" })}
                className="group flex items-center gap-4 rounded-2xl border border-white/[0.09] bg-white/[0.035] p-5 transition-all duration-400 hover:-translate-y-1 hover:border-gold-500/45"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-white/12 bg-white/[0.05] text-mist-100">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z" />
                    <circle cx="12" cy="10" r="2.6" />
                  </svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold text-white">محدوده فعالیت</span>
                  <span className="mt-1 block text-[12.5px] text-mist-400">{c.areaFa}</span>
                </span>
              </a>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="rounded-2xl border border-white/[0.07] bg-navy-900/60 p-5">
                <p className="flex items-center gap-2.5 text-[13px] font-bold text-white">
                  <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" />
                  پیش از گفت‌وگو، این موارد را آماده کنید
                </p>
                <ul className="mt-3.5 space-y-2.5">
                  {checklist.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-[1.9] text-mist-400">
                      <svg viewBox="0 0 24 24" className="mt-1 h-3.5 w-3.5 shrink-0 text-gold-500" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
