import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  budgetBands,
  contactTimes,
  requestTopics,
  type RequestTopic,
} from "@/data/content";
import {
  hasWhatsapp,
  siteConfig,
  toEnDigits,
  toFa,
  whatsappHref,
} from "@/config/site";
import { useCopy } from "@/hooks/useSiteHooks";
import { InstagramGlyph, WhatsappGlyph } from "@/components/ui/BrandIcon";
import { trackEvent } from "@/lib/track";
import { cn } from "@/utils/cn";

const DRAFT_KEY = "at-consult-draft-v1";
const EASE = [0.22, 1, 0.36, 1] as const;

const propertyTypes = ["آپارتمان", "ویلایی", "تجاری / اداری", "زمین", "سایر"];
const contractKinds = ["اجاره‌نامه", "مبایعه‌نامه", "بررسی متن موجود"];

interface FormState {
  topic: RequestTopic | null;
  name: string;
  phone: string;
  area: string;
  propertyType: string;
  contractKind: string;
  budget: number;
  time: string;
  note: string;
}

const emptyForm: FormState = {
  topic: null,
  name: "",
  phone: "",
  area: "",
  propertyType: propertyTypes[0],
  contractKind: contractKinds[0],
  budget: 0,
  time: contactTimes[3],
  note: "",
};

function loadDraft(): FormState {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return emptyForm;
    const parsed = JSON.parse(raw) as Partial<FormState>;
    return {
      ...emptyForm,
      ...parsed,
      topic: requestTopics.some((t) => t.id === parsed.topic) ? (parsed.topic as RequestTopic) : null,
      budget: typeof parsed.budget === "number" ? parsed.budget : 0,
    };
  } catch {
    return emptyForm;
  }
}

export function RequestComposer({ prefill }: { prefill: { topic: RequestTopic; nonce: number } | null }) {
  const [form, setForm] = useState<FormState>(loadDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const { copied, copy } = useCopy();
  const topicRef = useRef<HTMLDivElement | null>(null);
  const toastTimer = useRef<number | null>(null);

  const bands = budgetBands[form.topic === "rent" ? "rent" : "deal"];
  const showBudget = form.topic !== "contract";

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      /* حافظه مرورگر در دسترس نیست — فرم همچنان کار می‌کند */
    }
  }, [form]);

  useEffect(() => {
    if (!prefill) return;
    setForm((f) => ({ ...f, topic: prefill.topic }));
    setSent(false);
    setErrors({});
    const t = window.setTimeout(() => {
      topicRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 620);
    return () => window.clearTimeout(t);
  }, [prefill]);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const flash = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!e[key as string]) return e;
      const next = { ...e };
      delete next[key as string];
      return next;
    });
  };

  const topicLabel = requestTopics.find((t) => t.id === form.topic)?.label ?? "";

  const message = useMemo(() => {
    const lines = [
      "درخواست مشاوره — وب‌سایت امیر طهان",
      "————————————",
      `موضوع: ${topicLabel || "—"}`,
      `نام: ${form.name.trim() || "—"}`,
      `شماره تماس: ${form.phone.trim() ? toFa(toEnDigits(form.phone.trim())) : "—"}`,
      `محدوده: ${form.area.trim() || siteConfig.contact.areaFa}`,
      form.topic === "contract"
        ? `نوع قرارداد: ${form.contractKind}`
        : `نوع ملک: ${form.propertyType}`,
    ];
    if (showBudget) lines.push(`بودجه: ${bands[Math.min(form.budget, bands.length - 1)]}`);
    lines.push(`زمان مناسب تماس: ${form.time}`);
    if (form.note.trim()) lines.push(`توضیح: ${form.note.trim()}`);
    return lines.join("\n");
  }, [form, topicLabel, bands, showBudget]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.topic) next.topic = "موضوع درخواست را انتخاب کنید.";
    if (form.name.trim().length < 2) next.name = "نام خود را وارد کنید.";
    const phone = toEnDigits(form.phone).replace(/[\s-]/g, "");
    if (!phone) next.phone = "شماره تماس را وارد کنید.";
    else if (!/^(\+?\d{8,15})$/.test(phone)) next.phone = "شماره تماس معتبر نیست.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const openDirect = async () => {
    if (!validate()) {
      flash("لطفاً موارد مشخص‌شده را کامل کنید.");
      return;
    }
    trackEvent("request_submit", { placement: "contact", method: "instagram" });
    await copy(message);
    window.open(siteConfig.contact.instagramDmUrl, "_blank", "noopener,noreferrer");
    setSent(true);
  };

  const reset = () => {
    setForm(emptyForm);
    setErrors({});
    setSent(false);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* noop */
    }
    flash("فرم پاک شد.");
  };

  const budgetPct = (Math.min(form.budget, bands.length - 1) / (bands.length - 1)) * 100;

  return (
    <div className="relative overflow-hidden rounded-[24px] border border-white/[0.09] bg-[linear-gradient(160deg,rgba(20,36,67,0.9),rgba(11,18,32,0.94))] p-5 shadow-[0_50px_90px_-60px_rgba(0,0,0,0.95)] sm:p-8">
      <div aria-hidden className="grain absolute inset-0" />
      <div
        aria-hidden
        className="anim-glow absolute -top-32 -right-24 h-72 w-72 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(34,80,143,0.5), transparent 70%)" }}
      />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-gold-500" />
            <h3 className="text-[17px] font-extrabold text-white sm:text-[19px]">درخواست مشاوره</h3>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11.5px] text-mist-400">
            حدود یک دقیقه
          </span>
        </div>
        <p className="mt-3 text-[13px] leading-[2] text-mist-400">
          چند گزینه را انتخاب کنید تا متن درخواست شما آماده شود؛ سپس آن را در دایرکت اینستاگرام
          {hasWhatsapp ? " یا واتساپ" : ""} ارسال کنید.
        </p>

        <AnimatePresence mode="wait">
          {sent ? (
            <motion.div
              key="sent"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="mt-7"
            >
              <div className="rounded-2xl border border-success/35 bg-success/[0.09] p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-success/20 text-success">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </span>
                  <p className="text-[15px] font-bold text-white">متن درخواست شما آماده شد</p>
                </div>
                <ol className="mt-4 space-y-2 text-[13px] leading-[2] text-mist-100">
                  <li>{toFa(1)}. متن درخواست در حافظه دستگاه کپی شد.</li>
                  <li>{toFa(2)}. صفحه دایرکت اینستاگرام در زبانه جدید باز شد.</li>
                  <li>{toFa(3)}. متن را در پیام جای‌گذاری (Paste) و ارسال کنید.</li>
                </ol>
                <p className="mt-3 text-[12px] leading-[1.9] text-mist-400">
                  اگر پنجره جدید باز نشد، متن را کپی کنید و به‌صورت دستی به آیدی{" "}
                  <span dir="ltr" className="font-display text-gold-500">
                    @{siteConfig.contact.instagramHandle}
                  </span>{" "}
                  پیام بدهید.
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copy(message);
                    flash(ok ? "متن درخواست کپی شد." : "کپی خودکار ممکن نشد؛ متن را دستی انتخاب کنید.");
                  }}
                  className="btn btn-gold grow sm:grow-0"
                >
                  {copied ? "کپی شد" : "کپی دوباره متن"}
                </button>
                <a
                  href={siteConfig.contact.instagramDmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-navy grow sm:grow-0"
                >
                  <InstagramGlyph className="h-4.5 w-4.5 text-gold-500" />
                  باز کردن دایرکت
                </a>
                <button type="button" onClick={() => setSent(false)} className="btn btn-navy grow sm:grow-0">
                  ویرایش درخواست
                </button>
              </div>
              <button
                type="button"
                onClick={reset}
                className="mt-4 text-[12.5px] text-mist-400 underline-offset-4 transition-colors hover:text-gold-500 hover:underline"
              >
                شروع یک درخواست تازه
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="mt-7 space-y-6"
            >
              {/* موضوع */}
              <div ref={topicRef}>
                <Label>موضوع درخواست</Label>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {requestTopics.map((t) => {
                    const on = form.topic === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => set("topic", t.id)}
                        className={cn(
                          "rounded-xl border px-4 py-2.5 text-[13px] font-semibold transition-all duration-300 active:scale-95",
                          on
                            ? "border-gold-500 bg-gold-500 text-navy-950 shadow-[0_10px_26px_-14px_rgba(233,197,46,0.9)]"
                            : "border-white/12 bg-white/[0.04] text-mist-100 hover:border-gold-500/50 hover:bg-white/[0.08]",
                        )}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
                <FieldError msg={errors.topic} />
              </div>

              {/* نام و شماره */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="rq-name">نام شما</Label>
                  <input
                    id="rq-name"
                    className="field mt-2.5"
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="مثلاً رضا محمدی"
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                  />
                  <FieldError msg={errors.name} />
                </div>
                <div>
                  <Label htmlFor="rq-phone">شماره تماس شما</Label>
                  <input
                    id="rq-phone"
                    className="field mt-2.5 text-right"
                    value={form.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    placeholder="09xxxxxxxxx"
                    inputMode="tel"
                    dir="ltr"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                  />
                  <FieldError msg={errors.phone} />
                </div>
              </div>

              {/* محدوده و نوع */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="rq-area">محدوده مورد نظر</Label>
                  <input
                    id="rq-area"
                    className="field mt-2.5"
                    value={form.area}
                    onChange={(e) => set("area", e.target.value)}
                    placeholder={siteConfig.contact.areaFa}
                  />
                </div>
                <div>
                  <Label htmlFor="rq-type">
                    {form.topic === "contract" ? "نوع قرارداد" : "نوع ملک"}
                  </Label>
                  <div className="relative mt-2.5">
                    <select
                      id="rq-type"
                      className="field appearance-none pl-10"
                      value={form.topic === "contract" ? form.contractKind : form.propertyType}
                      onChange={(e) =>
                        form.topic === "contract"
                          ? set("contractKind", e.target.value)
                          : set("propertyType", e.target.value)
                      }
                    >
                      {(form.topic === "contract" ? contractKinds : propertyTypes).map((o) => (
                        <option key={o} value={o} className="bg-navy-900">
                          {o}
                        </option>
                      ))}
                    </select>
                    <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mist-400" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* بودجه */}
              {showBudget && (
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="rq-budget">
                      {form.topic === "rent" ? "محدوده ودیعه" : "محدوده بودجه"}
                    </Label>
                    <span className="text-[12.5px] font-semibold text-gold-500">
                      {bands[Math.min(form.budget, bands.length - 1)]}
                    </span>
                  </div>
                  <input
                    id="rq-budget"
                    type="range"
                    min={0}
                    max={bands.length - 1}
                    step={1}
                    value={Math.min(form.budget, bands.length - 1)}
                    onChange={(e) => set("budget", Number(e.target.value))}
                    className="range-brand mt-4 w-full"
                    style={{
                      background: `linear-gradient(to left, #E9C52E 0%, #E9C52E ${budgetPct}%, rgba(167,175,189,0.18) ${budgetPct}%, rgba(167,175,189,0.18) 100%)`,
                    }}
                    aria-valuetext={bands[Math.min(form.budget, bands.length - 1)]}
                  />
                  <div className="mt-2 flex justify-between font-display text-[10px] text-mist-400/70">
                    <span>{toFa(1)}</span>
                    <span>{toFa(bands.length)}</span>
                  </div>
                </div>
              )}

              {/* زمان تماس */}
              <div>
                <Label>زمان مناسب تماس</Label>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {contactTimes.map((t) => {
                    const on = form.time === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={on}
                        onClick={() => set("time", t)}
                        className={cn(
                          "rounded-xl border px-3 py-2.5 text-[12.5px] font-medium transition-all duration-300 active:scale-95",
                          on
                            ? "border-gold-500/70 bg-gold-500/12 text-gold-400"
                            : "border-white/10 bg-white/[0.03] text-mist-400 hover:border-white/25 hover:text-mist-100",
                        )}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* توضیح */}
              <div>
                <Label htmlFor="rq-note">توضیح کوتاه (اختیاری)</Label>
                <textarea
                  id="rq-note"
                  className="field mt-2.5 min-h-[92px] resize-y"
                  value={form.note}
                  onChange={(e) => set("note", e.target.value.slice(0, 400))}
                  placeholder="مثلاً دنبال آپارتمان دو خواب با پارکینگ هستم و قصد خرید تا دو ماه آینده دارم."
                />
                <div className="mt-1.5 text-left font-display text-[10.5px] text-mist-400/70">
                  {toFa(form.note.length)} / {toFa(400)}
                </div>
              </div>

              {/* پیش‌نمایش پیام */}
              <div className="rounded-2xl border border-white/[0.09] bg-navy-950/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="flex items-center gap-2 text-[12px] font-semibold text-mist-100">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    پیش‌نویس پیام شما
                  </p>
                  <span className="font-display text-[10px] tracking-[0.2em] text-mist-400/70">LIVE</span>
                </div>
                <pre className="scroll-brand mt-3 max-h-52 overflow-auto rounded-xl bg-navy-900/70 p-4 font-sans text-[12.5px] leading-[2.1] whitespace-pre-wrap text-mist-400">
                  {message}
                </pre>
              </div>

              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={openDirect} className="btn btn-gold grow sm:grow-0">
                  <InstagramGlyph className="h-4.5 w-4.5" />
                  ارسال در دایرکت اینستاگرام
                </button>
                {hasWhatsapp && (
                  <a
                    href={whatsappHref(message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (!validate()) {
                        e.preventDefault();
                        flash("لطفاً موارد مشخص‌شده را کامل کنید.");
                      }
                    }}
                    className="btn btn-navy grow sm:grow-0"
                  >
                    <WhatsappGlyph className="h-4.5 w-4.5 text-success" />
                    ارسال در واتساپ
                  </a>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copy(message);
                    flash(ok ? "متن درخواست کپی شد." : "کپی خودکار ممکن نشد؛ متن را دستی انتخاب کنید.");
                  }}
                  className="btn btn-navy grow sm:grow-0"
                >
                  {copied ? "کپی شد" : "کپی متن"}
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="btn btn-navy !px-4"
                  aria-label="پاک کردن فرم"
                  title="پاک کردن فرم"
                >
                  <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
                  </svg>
                </button>
              </div>

              <p className="text-[11.5px] leading-[2] text-mist-400/85">
                این فرم اطلاعات را روی همین دستگاه شما آماده می‌کند و چیزی را ذخیره یا ارسال نمی‌کند؛
                ارسال نهایی از طریق دایرکت اینستاگرام{hasWhatsapp ? " یا واتساپ" : ""} انجام می‌شود.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3, ease: EASE }}
            role="status"
            className="pointer-events-none absolute inset-x-5 bottom-5 z-10 rounded-xl border border-gold-500/35 bg-navy-950/95 px-4 py-3 text-center text-[13px] font-medium text-mist-100 shadow-[0_20px_45px_-25px_rgba(0,0,0,1)] backdrop-blur"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="block text-[12.5px] font-semibold text-mist-100">
      {children}
    </label>
  );
}

function FieldError({ msg }: { msg?: string }) {
  return (
    <AnimatePresence>
      {msg && (
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          role="alert"
          className="mt-2 text-[12px] font-medium text-danger"
        >
          {msg}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
