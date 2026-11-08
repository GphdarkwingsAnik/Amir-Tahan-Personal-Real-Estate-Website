import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { BrandIcon, InstagramGlyph } from "@/components/ui/BrandIcon";
import { instagramPillars, instagramPosts } from "@/data/content";
import { siteConfig } from "@/config/site";

export function InstagramSection() {
  const { instagramUrl, instagramDmUrl, instagramHandle } = siteConfig.contact;

  return (
    <section id="instagram" className="relative overflow-hidden bg-navy-900 py-20 sm:py-24 lg:py-28">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(50% 45% at 12% 10%, rgba(34,80,143,0.55), transparent 70%), radial-gradient(45% 40% at 92% 80%, rgba(233,197,46,0.10), transparent 72%)",
        }}
      />
      <div aria-hidden className="grain absolute inset-0" />

      <div className="shell relative">
        <div className="relative overflow-hidden rounded-[28px] border border-white/[0.09] bg-navy-950/70 p-6 backdrop-blur-sm sm:p-10">
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(233,197,46,0.7) 22%, rgba(58,108,176,0.8) 55%, rgba(199,86,140,0.55) 78%, transparent)",
            }}
          />
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
            <div>
              <SectionHeading
                eyebrow="Instagram"
                index={6}
                title="هر هفته، یک نکته کاربردی از معاملات ملکی"
                lead="صفحه اینستاگرام، ادامه همین مسیر مشاوره است: توضیح بندهای قرارداد، مشاهده‌های میدانی از بازار قاسم‌آباد و پاسخ به پرسش‌های پرتکرار."
              />

              <Reveal delay={0.14}>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-8 inline-flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-all duration-400 hover:-translate-y-1 hover:border-gold-500/45 hover:bg-white/[0.07]"
                >
                  <span
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white"
                    style={{
                      background:
                        "linear-gradient(135deg,#F2D75B 0%,#E0763C 35%,#C7568C 68%,#3A6CB0 100%)",
                    }}
                  >
                    <InstagramGlyph className="h-6 w-6" />
                  </span>
                  <span className="text-right">
                    <span className="block font-display text-[15px] font-semibold tracking-wide text-white" dir="ltr">
                      @{instagramHandle}
                    </span>
                    <span className="mt-1 block text-[12.5px] text-mist-400">
                      مشاهده صفحه در اینستاگرام
                    </span>
                  </span>
                  <svg viewBox="0 0 24 24" className="mr-2 h-4 w-4 text-mist-400 transition-transform duration-300 group-hover:-translate-x-1 group-hover:text-gold-500" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 12H5M11 18l-6-6 6-6" />
                  </svg>
                </a>
              </Reveal>

              <Reveal delay={0.2}>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-gold grow sm:grow-0"
                  >
                    دنبال کردن صفحه
                  </a>
                  <a
                    href={instagramDmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-navy grow sm:grow-0"
                  >
                    ارسال دایرکت
                  </a>
                </div>
              </Reveal>
            </div>

            <div className="lg:pt-4">
              <Reveal delay={0.1}>
                <p className="mb-5 flex items-center gap-3 text-[12.5px] text-mist-400">
                  <span className="h-px w-6 bg-gold-500/70" />
                  محورهای محتوایی صفحه
                </p>
              </Reveal>

              {instagramPosts.length > 0 ? (
                <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {instagramPosts.slice(0, 6).map((post) => (
                    <li key={post.id}>
                      <a
                        href={post.permalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block overflow-hidden rounded-2xl border border-white/10"
                      >
                        <img
                          src={post.image}
                          alt={post.caption}
                          loading="lazy"
                          decoding="async"
                          width={400}
                          height={400}
                          className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="space-y-4">
                  {instagramPillars.map((pillar, i) => (
                    <Reveal as="li" key={pillar.id} delay={0.08 * i}>
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start gap-4 rounded-2xl border border-white/[0.08] bg-[linear-gradient(140deg,rgba(25,60,112,0.28),rgba(11,18,32,0.5))] p-5 transition-all duration-400 hover:-translate-x-1 hover:border-gold-500/40"
                        style={{ marginInlineStart: `${i * 14}px` }}
                      >
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-gold-500/25 bg-gold-500/[0.07] text-gold-500 transition-colors duration-400 group-hover:bg-gold-500 group-hover:text-navy-950">
                          <BrandIcon name={pillar.icon} className="h-5 w-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[15px] font-bold text-white">{pillar.title}</span>
                          <span className="mt-1.5 block text-[13px] leading-[2] text-mist-400">
                            {pillar.text}
                          </span>
                        </span>
                      </a>
                    </Reveal>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
