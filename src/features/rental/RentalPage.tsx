import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { InstagramGlyph, WhatsappGlyph } from "@/components/ui/BrandIcon";
import {
  hasPhone,
  hasWhatsapp,
  siteConfig,
  telHref,
  toFa,
  whatsappHref,
} from "@/config/site";
import { useCopy } from "@/hooks/useSiteHooks";
import { RENTAL_PATH } from "@/utils/routes";
import { trackEvent } from "@/lib/track";
import { RentalWizard } from "./RentalWizard";

const EASE = [0.22, 1, 0.36, 1] as const;
const TOOL_URL = `${siteConfig.brand.url}${RENTAL_PATH}`;

const highlights = [
  { label: "۵ مرحله کوتاه", icon: "steps" },
  { label: "نقشهٔ محله‌های مشهد", icon: "map" },
  { label: "سه سناریوی پرداخت", icon: "scenario" },
] as const;

export function RentalPage() {
  const reduce = useReducedMotion();
  const { copied, copy } = useCopy();
  const [shareCopied, setShareCopied] = useState(false);

  const shareLink = async () => {
    trackEvent("copy_link", { placement: "aside", method: "share" });
    let ok = false;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "محاسبه‌گر رهن و اجاره — امیر طهان",
          text: "رهن و اجارهٔ منصفانهٔ واحد خود در قاسم‌آباد مشهد را با نقشهٔ محله‌ها محاسبه کنید.",
          url: `${window.location.origin}${RENTAL_PATH}`,
        });
        return;
      } catch {
        /* ادامه با کپی لینک */
      }
    }
    ok = await copy(`${window.location.origin}${RENTAL_PATH}`);
    setShareCopied(ok);
    window.setTimeout(() => setShareCopied(false), 2200);
  };

  return (
    <div className="min-h-screen bg-navy-950">
      <a
        href="#rental-wizard"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:z-[60] focus:rounded-lg focus:bg-gold-500 focus:px-4 focus:py-2 focus:text-[13px] focus:font-bold focus:text-navy-950"
      >
        پرش به فرم محاسبه
      </a>

      <Header />

      <main>
        <section className="relative isolate overflow-hidden pt-[calc(var(--header-h)+34px)] pb-10 sm:pb-14">
          <div aria-hidden className="absolute inset-0 -z-20 bg-[linear-gradient(165deg,#0E1A31_0%,#101D38_42%,#0B1220_100%)]" />
          <div
            aria-hidden
            className="absolute inset-0 -z-20 opacity-60"
            style={{
              backgroundImage:
                "linear-gradient(to left, rgba(143,178,224,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(143,178,224,0.07) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              maskImage: "radial-gradient(75% 70% at 55% 30%, #000 20%, transparent 78%)",
              WebkitMaskImage: "radial-gradient(75% 70% at 55% 30%, #000 20%, transparent 78%)",
            }}
          />
          <div
            aria-hidden
            className="anim-glow pointer-events-none absolute -top-32 -left-24 -z-10 h-[420px] w-[420px] rounded-full blur-[120px]"
            style={{ background: "radial-gradient(circle, rgba(25,60,112,0.8), transparent 68%)" }}
          />
          <div
            aria-hidden
            className="anim-glow pointer-events-none absolute top-1/4 -right-20 -z-10 h-80 w-80 rounded-full blur-[120px]"
            style={{ background: "radial-gradient(circle, rgba(233,197,46,0.12), transparent 70%)", animationDelay: "2.5s" }}
          />
          <div aria-hidden className="grain absolute inset-0 -z-10" />

          <div className="shell">
            <motion.nav
              aria-label="مسیر صفحه"
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="flex items-center gap-2 text-[11.5px] text-mist-400"
            >
              <a href="/" className="transition-colors hover:text-gold-400">
                خانه
              </a>
              <span aria-hidden className="text-mist-600">
                /
              </span>
              <span className="text-mist-200">رهن و اجاره</span>
            </motion.nav>

            <div className="mt-6 grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
              <motion.div
                initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: EASE, delay: 0.05 }}
              >
                <div className="inline-flex items-center gap-2.5 rounded-full border border-gold-500/30 bg-gold-500/[0.07] py-1.5 pr-3 pl-4">
                  <span className="relative flex h-2 w-2">
                    <span className="anim-ring absolute inline-flex h-full w-full rounded-full bg-gold-500" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-500" />
                  </span>
                  <span className="text-[11.5px] font-semibold text-gold-300">ابزار جدید امیر طهان</span>
                </div>
                <h1 className="mt-4 text-[23px] leading-[1.3] font-black tracking-[-0.01em] text-white sm:whitespace-nowrap sm:text-[clamp(26px,3.2vw,38px)]">
                  رهن و اجارهٔ مناسب ملک خود را
                  <span className="text-gold-400"> محاسبه </span>
                  کنید
                </h1>
                <p className="mt-4 max-w-2xl text-[13.5px] leading-[2.15] text-mist-400 sm:text-[15px]">
                  محله را روی نقشهٔ مشهد انتخاب کنید، متراژ و امکانات واحد را وارد کنید و در پنج
                  مرحله، رهن کامل، ترکیب پیشنهادی و گزینهٔ کمودیعه را ببینید. نتیجه بر پایهٔ آگهی‌های
                  فعال رهن و اجارهٔ هر محله محاسبه می‌شود و ۱۳ منطقهٔ شهرداری مشهد را پوشش می‌دهد.
                </p>
              </motion.div>

              <motion.div
                initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: EASE, delay: 0.15 }}
                className="flex flex-wrap gap-2"
              >
                {highlights.map((item) => (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2.5 text-[11.5px] text-mist-300 backdrop-blur"
                  >
                    <HighlightIcon kind={item.icon} />
                    {item.label}
                  </span>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        <section className="shell pb-16 lg:pb-24" aria-label="فرم محاسبه رهن و اجاره">
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_318px]">
            <div id="rental-wizard" className="scroll-mt-28">
              <RentalWizard />
            </div>

            <aside className="space-y-4 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-white/[0.09] bg-navy-900/70 p-5">
                <h2 className="text-[14px] font-extrabold text-white">این ابزار چطور کار می‌کند؟</h2>
                <ol className="mt-4 space-y-4">
                  {[
                    ["محدوده را انتخاب کنید", "منطقه و محله را از فهرست یا روی نقشهٔ مشهد مشخص کنید."],
                    ["مشخصات واحد را وارد کنید", "سال ساخت، متراژ، خواب، امکانات و وضعیت تحویل."],
                    ["سه گزینه را مقایسه کنید", "رهن کامل، ترکیب پیشنهادی و کمودیعه به‌همراه بازهٔ هر کدام."],
                  ].map(([title, text], index) => (
                    <li key={title} className="flex gap-3">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-gold-500/40 bg-gold-500/10 font-display text-[10px] font-bold text-gold-300">
                        {toFa(index + 1)}
                      </span>
                      <div>
                        <p className="text-[12px] font-semibold text-mist-100">{title}</p>
                        <p className="mt-1 text-[11px] leading-[1.9] text-mist-400">{text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-2xl border border-gold-500/25 bg-[linear-gradient(150deg,rgba(233,197,46,0.08),rgba(11,18,32,0.6))] p-5">
                <h2 className="text-[13.5px] font-extrabold text-white">برای توافق نهایی، گفت‌وگو کنیم</h2>
                <p className="mt-2 text-[11.5px] leading-[2] text-mist-400">
                  محاسبهٔ فرمولی جای بازدید و بررسی شرایط قرارداد را نمی‌گیرد. اگر قصد اجاره یا
                  تنظیم مبایعه‌نامه دارید، جزئیات ملک را با من در میان بگذارید.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  {hasWhatsapp && (
                    <a
                      href={whatsappHref("سلام، دربارهٔ رهن و اجارهٔ ملک سؤال داشتم.")}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("whatsapp_click", { placement: "aside" })}
                      className="btn btn-gold !py-2.5 !text-[12.5px]"
                    >
                      <WhatsappGlyph className="h-4 w-4" />
                      گفت‌وگو در واتساپ
                    </a>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    {hasPhone && (
                      <a
                        href={telHref}
                        onClick={() => trackEvent("call_click", { placement: "aside" })}
                        className="btn btn-navy !py-2.5 !text-[12px]"
                      >
                        تماس تلفنی
                      </a>
                    )}
                    <a
                      href={siteConfig.contact.instagramDmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("instagram_click", { placement: "aside", method: "dm" })}
                      className="btn btn-navy !py-2.5 !text-[12px]"
                    >
                      <InstagramGlyph className="h-4 w-4 text-gold-500" />
                      دایرکت
                    </a>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.09] bg-navy-900/70 p-5">
                <h2 className="text-[13px] font-extrabold text-white">لینک مستقیم این ابزار</h2>
                <p className="mt-1.5 text-[11px] leading-[1.9] text-mist-400">
                  برای ارسال به دیگران، نشانی اختصاصی صفحهٔ رهن و اجاره را کپی کنید.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <input
                    readOnly
                    value={TOOL_URL}
                    dir="ltr"
                    aria-label="لینک مستقیم محاسبه‌گر رهن و اجاره"
                    onFocus={(event) => event.currentTarget.select()}
                    className="field !py-2.5 font-display !text-[11px]"
                  />
                  <button
                    type="button"
                    onClick={shareLink}
                    className="btn btn-navy shrink-0 !px-3 !py-2.5 !text-[11.5px]"
                  >
                    {copied || shareCopied ? "کپی شد" : "کپی"}
                  </button>
                </div>
              </div>
            </aside>
          </div>

          <p className="mx-auto mt-8 max-w-3xl rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-center text-[11px] leading-[2] text-mist-400/85">
            لنگرهای رهن و اجاره بر اساس میانگین و میانهٔ آگهی‌های فعال آذر ۱۴۰۵ محله‌های
            مشهد تنظیم شده‌اند (قاسم‌آباد لنگرهای اختصاصی بازبینی‌شدهٔ آذر ۱۴۰۵ دارد) و نرخ
            تبدیل هر ۱۰۰ میلیون رهن به ۳ میلیون اجارهٔ ماهانه در نظر گرفته می‌شود. محله‌های
            کم‌نمونه با نسبت قیمت فروش یا میانهٔ منطقه برآورد می‌شوند. شماره تماس شما فقط برای
            پیگیری همین محاسبه استفاده می‌شود و نتیجه سند رسمی یا تعهد اجاره نیست.
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function HighlightIcon({ kind }: { kind: (typeof highlights)[number]["icon"] }) {
  const paths = {
    steps: <path d="M4 18h4v-5h4V9h4V4h4" />,
    map: <path d="M9 4l6-2 6 2v16l-6 2-6-2-6 2V6l6-2zM9 4v16M15 6v16" />,
    scenario: <path d="M4 6h16M4 12h10M4 18h6M18 12v6M15 15h6" />,
  };
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold-500" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[kind]}
    </svg>
  );
}
