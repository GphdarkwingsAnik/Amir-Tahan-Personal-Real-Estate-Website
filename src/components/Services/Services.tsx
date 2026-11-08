import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { processSteps, services, type RequestTopic } from "@/data/content";
import { cn } from "@/utils/cn";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Services({ onRequest }: { onRequest: (topic: RequestTopic) => void }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = services[active];

  const onKeyDown = (e: React.KeyboardEvent) => {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    let next = active;
    if (e.key === "ArrowDown") next = (active + 1) % services.length;
    if (e.key === "ArrowUp") next = (active - 1 + services.length) % services.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = services.length - 1;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="services" className="relative overflow-hidden bg-mist-50 py-20 text-navy-850 sm:py-24 lg:py-28">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(50% 40% at 100% 10%, rgba(25,60,112,0.08), transparent 70%), radial-gradient(45% 40% at 0% 85%, rgba(233,197,46,0.10), transparent 72%)",
        }}
      />
      <div className="shell relative">
        <SectionHeading
          eyebrow="Services"
          index={4}
          tone="light"
          title="خدماتی که خروجی مشخص دارند"
          lead="هر خدمت با یک پرسش شروع می‌شود: این مشاوره چه چیزی را برای شما روشن یا کم‌ریسک می‌کند؟ پاسخ هر مورد را در ادامه ببینید."
          className="max-w-2xl"
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
          {/* فهرست خدمات */}
          <div
            role="tablist"
            aria-label="فهرست خدمات"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
            className="flex flex-col gap-3"
          >
            {services.map((s, i) => {
              const isActive = i === active;
              return (
                <Reveal key={s.id} delay={i * 0.06}>
                  <button
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`service-tab-${s.id}`}
                    aria-selected={isActive}
                    aria-controls={`service-panel-${s.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActive(i)}
                    className={cn(
                      "group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border p-4 text-right transition-all duration-400 sm:p-5",
                      isActive
                        ? "border-navy-850/15 bg-navy-850 text-white shadow-[0_30px_60px_-40px_rgba(16,29,56,0.9)]"
                        : "border-navy-850/10 bg-white/70 text-navy-850 hover:border-gold-500/60 hover:bg-white",
                    )}
                  >
                    <span
                      className={cn(
                        "grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition-colors duration-400",
                        isActive
                          ? "border-gold-500/45 bg-gold-500/12 text-gold-500"
                          : "border-navy-850/10 bg-navy-850/[0.04] text-navy-700 group-hover:text-navy-850",
                      )}
                    >
                      <BrandIcon name={s.icon} className="h-5.5 w-5.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-bold">{s.title}</span>
                      <span
                        className={cn(
                          "mt-1 block truncate text-[12.5px]",
                          isActive ? "text-mist-400" : "text-mist-500",
                        )}
                      >
                        مناسب {s.audience}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "font-display text-[11px] tracking-[0.2em] transition-colors",
                        isActive ? "text-gold-500" : "text-mist-400/70",
                      )}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="service-marker"
                        className="absolute inset-y-3 right-0 w-[3px] rounded-full bg-gold-500"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                  </button>
                </Reveal>
              );
            })}
          </div>

          {/* پنل توضیح خدمت */}
          <Reveal delay={0.1}>
            <div className="relative h-full overflow-hidden rounded-[24px] border border-navy-850/12 bg-[linear-gradient(155deg,#142443_0%,#101D38_50%,#0B1220_100%)] p-6 text-mist-100 shadow-[0_45px_90px_-55px_rgba(16,29,56,0.95)] sm:p-9">
              <div aria-hidden className="grain absolute inset-0" />
              <div
                aria-hidden
                className="anim-glow absolute -top-28 -left-20 h-72 w-72 rounded-full blur-3xl"
                style={{ background: "radial-gradient(circle, rgba(34,80,143,0.55), transparent 70%)" }}
              />
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  id={`service-panel-${current.id}`}
                  role="tabpanel"
                  aria-labelledby={`service-tab-${current.id}`}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="relative"
                >
                  <div className="flex items-center gap-3">
                    <span className="h-px w-8 bg-gold-500" />
                    <span className="eyebrow text-gold-500">{current.audience}</span>
                  </div>
                  <h3 className="mt-4 text-[21px] leading-[1.6] font-extrabold text-white sm:text-[26px]">
                    {current.claim}
                  </h3>
                  <p className="mt-4 text-[14.5px] leading-[2.2] text-mist-400">{current.body}</p>

                  <ul className="mt-7 space-y-3">
                    {current.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.035] px-4 py-3"
                      >
                        <svg viewBox="0 0 24 24" className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                        <span className="text-[13.5px] leading-[1.9] text-mist-100">{b}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => onRequest(current.topic)}
                    className="btn btn-gold mt-8 w-full sm:w-auto"
                  >
                    درخواست «{current.title}»
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M19 12H5M11 18l-6-6 6-6" />
                    </svg>
                  </button>
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>

        {/* مسیر همکاری */}
        <Reveal delay={0.12}>
          <div className="mt-14 rounded-[24px] border border-navy-850/10 bg-white/70 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-gold-500" />
              <span className="eyebrow text-navy-700">Process</span>
              <span className="text-[13px] font-bold text-navy-850">مسیر همکاری، در چهار گام</span>
            </div>
            <ol className="relative mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <span
                aria-hidden
                className="absolute top-5 right-6 left-6 hidden h-px bg-gradient-to-l from-navy-850/5 via-navy-850/20 to-navy-850/5 lg:block"
              />
              {processSteps.map((step) => (
                <li key={step.n} className="relative">
                  <span className="relative z-10 grid h-10 w-10 place-items-center rounded-full border border-gold-500/50 bg-mist-50 font-display text-[13px] font-bold text-navy-850">
                    {step.n}
                  </span>
                  <h4 className="mt-4 text-[14.5px] font-bold text-navy-850">{step.title}</h4>
                  <p className="mt-1.5 text-[13px] leading-[1.9] text-mist-500">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
