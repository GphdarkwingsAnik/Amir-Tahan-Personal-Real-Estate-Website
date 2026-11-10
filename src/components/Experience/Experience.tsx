import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { experienceItems } from "@/data/content";
import { siteConfig } from "@/config/site";

export function Experience() {
  return (
    <section id="experience" className="relative overflow-hidden bg-navy-950 py-20 sm:py-24 lg:py-28">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 45% at 80% 0%, rgba(25,60,112,0.5), transparent 72%), radial-gradient(40% 40% at 0% 100%, rgba(233,197,46,0.08), transparent 70%)",
        }}
      />
      <div aria-hidden className="grain absolute inset-0" />

      <div className="shell relative grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Experience"
            index={5}
            title="تجربه‌ای که روی نقشه، محدود و دقیق است"
            lead="آنچه در ادامه می‌خوانید اطلاعات قابل تأیید حرفه‌ای است؛ نه آمار تبلیغاتی. تمرکز جغرافیایی بر یک محدوده، امکان تحلیل دقیق‌تر قیمت و شناخت واقعی ملک را فراهم می‌کند."
          />

          <ol className="mt-10 space-y-4">
            {experienceItems.map((item, i) => (
              <Reveal as="li" key={item.id} delay={i * 0.07}>
                <div className="group relative flex gap-5 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 transition-all duration-400 hover:border-gold-500/35 hover:bg-white/[0.055] sm:p-6">
                  <div className="flex w-[68px] shrink-0 flex-col items-center justify-center rounded-xl border border-gold-500/20 bg-navy-950/60 py-3 transition-colors duration-400 group-hover:border-gold-500/50">
                    <span className="font-display text-[28px] leading-none font-bold text-gold-500">
                      {item.metric}
                    </span>
                    <span className="mt-1.5 text-[10.5px] text-mist-400">{item.metricLabel}</span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[15.5px] font-bold text-white sm:text-[16.5px]">{item.title}</h3>
                    <p className="mt-2 text-[13.5px] leading-[2.05] text-mist-400">{item.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal delay={0.1}>
            <p className="mt-6 flex items-start gap-3 rounded-xl border border-white/[0.07] bg-navy-900/60 px-4 py-3.5 text-[12.5px] leading-[2] text-mist-400">
              <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 7.6v.6" />
              </svg>
              آمار عملکرد، تعداد معاملات و نظرات مشتریان تنها در صورت مستند و قابل تأیید بودن منتشر می‌شود.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.12} className="lg:sticky lg:top-[calc(var(--header-h)+40px)] lg:self-start">
          <figure className="relative overflow-hidden rounded-[24px] border border-white/10 bg-navy-900 shadow-[0_50px_90px_-55px_rgba(0,0,0,0.95)]">
            <div className="relative aspect-[4/5] w-full">
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(75% 55% at 50% 32%, rgba(34,80,143,0.45), transparent 72%), radial-gradient(55% 38% at 88% 88%, rgba(233,197,46,0.10), transparent 70%), linear-gradient(160deg, #0D1B31, #0A1322)",
                }}
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(143,180,230,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(143,180,230,0.09) 1px, transparent 1px)",
                  backgroundSize: "38px 38px",
                }}
              />
              <svg
                aria-hidden
                viewBox="0 0 400 500"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 h-full w-full"
              >
                <g fill="none" stroke="#6B93C9">
                  <circle cx="200" cy="210" r="150" strokeOpacity="0.22" />
                  <circle cx="200" cy="210" r="105" strokeOpacity="0.16" strokeDasharray="3 9" />
                  <circle cx="200" cy="210" r="58" strokeOpacity="0.12" />
                  <path d="M200 30v360M20 210h360" strokeOpacity="0.10" />
                </g>
                <circle cx="200" cy="210" r="4.5" fill="#E9C52E" />
                <circle cx="200" cy="210" r="12" fill="none" stroke="#E9C52E" strokeOpacity="0.55" />
                <circle cx="200" cy="210" r="26" fill="none" stroke="#E9C52E" strokeOpacity="0.18" />
              </svg>
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(11,18,32,0.45) 0%, rgba(11,18,32,0.15) 35%, rgba(11,18,32,0.94) 100%)",
                }}
              />
              <div
                aria-hidden
                className="absolute inset-0 mix-blend-color"
                style={{ background: "linear-gradient(160deg, rgba(25,60,112,0.75), rgba(16,29,56,0.35))" }}
              />

              <div className="absolute top-5 right-5 flex items-center gap-2 rounded-full border border-white/15 bg-navy-950/70 px-3.5 py-2 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
                <span className="font-display text-[10px] tracking-[0.24em] text-mist-100">
                  MASHHAD · IR
                </span>
              </div>

              <figcaption className="absolute inset-x-0 bottom-0 p-6">
                <p className="font-display text-[10px] tracking-[0.3em] text-gold-500">AREA OF FOCUS</p>
                <p className="mt-2.5 text-[22px] font-extrabold text-white sm:text-[26px]">
                  {siteConfig.contact.areaFa}
                </p>
                <p className="mt-2 text-[13px] leading-[2] text-mist-400">
                  شناخت میدانی محدوده، پیگیری روند قیمت و بررسی فرصت‌ها در همان جغرافیایی که هر روز در آن کار می‌کنم.
                </p>
                <a
                  href={siteConfig.contact.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-navy mt-5 w-full !py-3 !text-[13.5px]"
                >
                  <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 text-gold-500" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z" />
                    <circle cx="12" cy="10" r="2.6" />
                  </svg>
                  مشاهده محدوده روی نقشه
                </a>
              </figcaption>
            </div>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
