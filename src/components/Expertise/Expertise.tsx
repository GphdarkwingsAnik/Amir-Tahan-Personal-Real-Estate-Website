import { motion } from "framer-motion";
import { Reveal, SectionHeading, staggerChild, staggerParent } from "@/components/ui/Reveal";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { expertise, type RequestTopic } from "@/data/content";
import { toFa } from "@/config/site";

export function Expertise({ onRequest }: { onRequest: (topic: RequestTopic) => void }) {
  return (
    <section id="expertise" className="relative overflow-hidden bg-navy-950 py-20 sm:py-24 lg:py-28">
      <div
        aria-hidden
        className="absolute inset-0 opacity-90"
        style={{
          background:
            "radial-gradient(55% 40% at 15% 0%, rgba(25,60,112,0.55), transparent 70%), radial-gradient(40% 35% at 95% 90%, rgba(233,197,46,0.09), transparent 72%)",
        }}
      />
      <div aria-hidden className="grain absolute inset-0" />

      <div className="shell relative">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Expertise"
            index={3}
            title="شش حوزه‌ای که در آن‌ها دقیق کار می‌کنم"
            lead="تمرکز بر تعداد محدودی حوزه، به‌جای فهرست بلندی از خدمات؛ هر مورد بر پایه تجربه میدانی در محدوده قاسم‌آباد مشهد."
            className="max-w-2xl"
          />
          <Reveal delay={0.1}>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4">
              <span className="font-display text-[30px] leading-none font-bold text-gold-500">
                {toFa(expertise.length)}
              </span>
              <span className="text-[12.5px] leading-tight text-mist-400">
                حوزه تخصصی
                <br />
                فعال و در دسترس
              </span>
            </div>
          </Reveal>
        </div>

        <motion.ul
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.12 }}
          className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {expertise.map((item, i) => (
            <motion.li key={item.id} variants={staggerChild}>
              <article className="group relative flex h-full flex-col overflow-hidden rounded-[20px] border border-white/[0.09] bg-[linear-gradient(160deg,rgba(25,60,112,0.22),rgba(11,18,32,0.6))] p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-500/40 hover:shadow-[0_40px_70px_-45px_rgba(0,0,0,0.95)]">
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-px origin-right scale-x-0 bg-gradient-to-l from-transparent via-gold-500 to-transparent transition-transform duration-700 group-hover:scale-x-100"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-24 -left-16 h-56 w-56 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                  style={{ background: "radial-gradient(circle, rgba(233,197,46,0.16), transparent 70%)" }}
                />

                <div className="flex items-start justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl border border-gold-500/25 bg-gold-500/[0.07] text-gold-500 transition-all duration-500 group-hover:border-gold-500/60 group-hover:bg-gold-500 group-hover:text-navy-950">
                    <BrandIcon name={item.icon} className="h-6 w-6" />
                  </span>
                  <span className="font-display text-[12px] font-semibold tracking-[0.2em] text-mist-400/45 transition-colors duration-500 group-hover:text-gold-500/70">
                    {toFa(String(i + 1).padStart(2, "0"))}
                  </span>
                </div>

                <h3 className="mt-5 text-[17px] font-bold text-white">{item.title}</h3>
                <p className="mt-3 grow text-[13.5px] leading-[2.1] text-mist-400">{item.summary}</p>

                <button
                  type="button"
                  onClick={() => onRequest(item.topic)}
                  className="mt-6 inline-flex items-center gap-2 self-start rounded-lg text-[13px] font-semibold text-mist-100 transition-colors duration-300 hover:text-gold-400"
                >
                  <span className="border-b border-transparent pb-0.5 transition-colors duration-300 group-hover:border-gold-500/50">
                    درخواست مشاوره در این حوزه
                  </span>
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M19 12H5M11 18l-6-6 6-6" />
                  </svg>
                </button>
              </article>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
