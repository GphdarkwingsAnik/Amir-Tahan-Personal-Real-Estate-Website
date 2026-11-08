import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Monogram } from "@/components/brand/Logo";
import { aboutParagraphs, principles } from "@/data/content";
import { siteConfig, toFa } from "@/config/site";
import { usePortrait } from "@/hooks/usePortrait";

const facts = [
  { k: "نام", v: siteConfig.brand.nameFa },
  { k: "حوزه فعالیت", v: siteConfig.brand.roleFa },
  { k: "سابقه", v: `${toFa(siteConfig.brand.yearsOfExperience)} سال فعالیت مستمر` },
  { k: "محدوده", v: siteConfig.contact.areaFa },
];

export function About() {
  const { src: portraitSrc, hasPortrait } = usePortrait();
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-mist-100 py-20 text-navy-850 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(60% 45% at 88% 0%, rgba(25,60,112,0.09), transparent 70%), radial-gradient(45% 40% at 6% 100%, rgba(233,197,46,0.12), transparent 72%)",
        }}
      />
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-navy-850/15 to-transparent" />

      <div className="shell relative grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+40px)] lg:self-start">
          <SectionHeading
            eyebrow="About"
            index={2}
            tone="light"
            title={
              <>
                مشاوره‌ای که پیش از
                <span className="relative mx-2 inline-block">
                  <span className="relative z-10">امضا</span>
                  <span aria-hidden className="absolute inset-x-0 bottom-1 -z-0 h-2.5 bg-gold-500/45" />
                </span>
                شروع می‌شود
              </>
            }
          />

          <Reveal delay={0.16}>
            <div className="mt-8 overflow-hidden rounded-2xl border border-navy-850/10 bg-white shadow-[0_28px_60px_-45px_rgba(16,29,56,0.6)]">
              <div className="flex items-center gap-3 border-b border-navy-850/8 bg-navy-850 px-5 py-4">
                {hasPortrait ? (
                  <img
                    src={portraitSrc}
                    alt={siteConfig.portrait.alt}
                    width={44}
                    height={44}
                    loading="lazy"
                    decoding="async"
                    className="h-11 w-11 shrink-0 rounded-full object-cover object-top ring-1 ring-gold-500/45"
                  />
                ) : (
                  <Monogram className="h-9 w-9" tone="dark" />
                )}
                <div>
                  <p className="text-[14px] font-bold text-white">{siteConfig.brand.nameFa}</p>
                  <p className="font-display text-[9px] tracking-[0.28em] text-gold-500">
                    {siteConfig.brand.nameEn}
                  </p>
                </div>
              </div>
              <dl className="divide-y divide-navy-850/8">
                {facts.map((f) => (
                  <div key={f.k} className="flex items-center justify-between gap-4 px-5 py-3.5">
                    <dt className="text-[12.5px] text-mist-500">{f.k}</dt>
                    <dd className="text-[13.5px] font-semibold text-navy-850">{f.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>

        <div>
          <div className="space-y-6">
            {aboutParagraphs.map((p, i) => (
              <Reveal key={i} delay={i * 0.08}>
                {i === 0 ? (
                  <p className="border-r-2 border-gold-500 pr-5 text-[16px] leading-[2.25] font-medium text-navy-850 sm:text-[17.5px]">
                    {p}
                  </p>
                ) : (
                  <p className="text-[15px] leading-[2.3] text-mist-600 sm:text-[16px]">{p}</p>
                )}
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="mt-10 flex items-center gap-4">
              <span className="h-px flex-1 bg-navy-850/12" />
              <span className="eyebrow text-navy-700/70">رویکرد حرفه‌ای</span>
              <span className="h-px flex-1 bg-navy-850/12" />
            </div>
          </Reveal>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {principles.map((p, i) => (
              <Reveal as="li" key={p.title} delay={0.06 * i}>
                <div className="group h-full rounded-2xl border border-navy-850/10 bg-white/80 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/60 hover:bg-white hover:shadow-[0_24px_50px_-35px_rgba(16,29,56,0.7)]">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-850/5 text-navy-700 transition-colors duration-300 group-hover:bg-navy-850 group-hover:text-gold-500">
                      <BrandIcon name={p.icon} className="h-5 w-5" />
                    </span>
                    <h3 className="text-[15px] font-bold text-navy-850">{p.title}</h3>
                  </div>
                  <p className="mt-3 text-[13.5px] leading-[2] text-mist-500">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
