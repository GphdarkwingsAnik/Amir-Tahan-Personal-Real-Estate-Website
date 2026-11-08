import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ASPECTS,
  ASPECT_LABELS,
  BLEND_LABELS,
  PUBLISH_PATH,
  PUBLISH_SNIPPET,
  defaultPortraitSettings,
  portraitPresets,
  type AspectKey,
  type BlendKey,
  type PortraitSettings,
} from "@/config/portrait";
import { loadImageFile, usePortrait, type PortraitRecord } from "@/hooks/usePortrait";
import { renderPortrait, renderPoster } from "@/portrait/render";
import { Monogram } from "@/components/brand/Logo";
import { siteConfig, toFa } from "@/config/site";
import { useCopy } from "@/hooks/useSiteHooks";
import { cn } from "@/utils/cn";

const EASE = [0.22, 1, 0.36, 1] as const;
const SITE_WIDTH = 900;

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function toBlobAsync(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

export function PortraitStudio({ onExit }: { onExit: () => void }) {
  const { record, save, clear, isLocal } = usePortrait();
  const [settings, setSettings] = useState<PortraitSettings>(
    record?.settings ?? defaultPortraitSettings,
  );
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [source, setSource] = useState<string>(record?.source ?? "");
  const [fileName, setFileName] = useState<string>(record?.fileName ?? "");
  const [backdrop, setBackdrop] = useState<"navy" | "black">("navy");
  const [guides, setGuides] = useState(false);
  const [compare, setCompare] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ text: string; tone: "ok" | "warn" | "err" } | null>(null);
  const [outSize, setOutSize] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showPublish, setShowPublish] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const rafRef = useRef(0);
  const toastTimer = useRef<number | null>(null);
  const sizeToken = useRef(0);
  const { copied, copy } = useCopy();

  const flash = useCallback((text: string, tone: "ok" | "warn" | "err" = "ok") => {
    setToast({ text, tone });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  // بارگذاری تصویر ذخیره‌شده
  useEffect(() => {
    if (!source) return;
    const image = new Image();
    image.onload = () => setImg(image);
    image.onerror = () => flash("تصویر ذخیره‌شده قابل خواندن نیست.", "err");
    image.src = source;
  }, [source, flash]);

  const previewSettings = useMemo<PortraitSettings>(
    () =>
      compare
        ? {
            ...settings,
            zoom: 1,
            focalX: 50,
            focalY: 50,
            brightness: 1,
            contrast: 1,
            saturation: 1,
            warmth: 0,
            vignette: 0,
            grain: 0,
            blend: "none",
          }
        : settings,
    [compare, settings],
  );

  // رندر زنده
  useEffect(() => {
    if (!img || !canvasRef.current) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      renderPortrait(canvas, img, previewSettings, {
        width: SITE_WIDTH,
        backdrop: compare ? "black" : backdrop,
      });
    });
  }, [img, previewSettings, backdrop, compare]);

  // حجم خروجی واقعی
  useEffect(() => {
    if (!img) return;
    const token = ++sizeToken.current;
    const t = window.setTimeout(() => {
      const c = document.createElement("canvas");
      renderPortrait(c, img, settings, { width: SITE_WIDTH, backdrop: "black" });
      c.toBlob(
        (b) => {
          if (token === sizeToken.current) setOutSize(b ? b.size : null);
        },
        "image/webp",
        0.88,
      );
    }, 320);
    return () => window.clearTimeout(t);
  }, [img, settings]);

  const ingest = useCallback(
    async (file: File) => {
      setBusy(true);
      try {
        const { src, img: loaded } = await loadImageFile(file);
        setSource(src);
        setImg(loaded);
        setFileName(file.name);
        setSettings(defaultPortraitSettings);
        flash(`«${file.name}» وارد شد — ${toFa(loaded.naturalWidth)}×${toFa(loaded.naturalHeight)} پیکسل`);
      } catch (e) {
        flash(e instanceof Error ? e.message : "ورود تصویر ممکن نشد.", "err");
      } finally {
        setBusy(false);
      }
    },
    [flash],
  );

  // کشیدن و رها کردن + جای‌گذاری از کلیپ‌بورد
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items ?? []).find((i) => i.type.startsWith("image/"));
      const file = item?.getAsFile();
      if (file) {
        e.preventDefault();
        void ingest(file);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [ingest]);

  const set = <K extends keyof PortraitSettings>(key: K, value: PortraitSettings[K]) =>
    setSettings((s) => ({ ...s, [key]: value }));

  const bakeSite = useCallback(() => {
    if (!img) return null;
    const c = document.createElement("canvas");
    renderPortrait(c, img, settings, { width: SITE_WIDTH, backdrop: "black" });
    return c;
  }, [img, settings]);

  const applyToSite = () => {
    const c = bakeSite();
    if (!c || !source) {
      flash("ابتدا تصویر پرتره را وارد کنید.", "warn");
      return;
    }
    const baked = c.toDataURL("image/webp", 0.88);
    const next: PortraitRecord = {
      source,
      baked: baked.startsWith("data:image/webp") ? baked : c.toDataURL("image/jpeg", 0.9),
      settings,
      fileName: fileName || "portrait",
      updatedAt: Date.now(),
    };
    const persisted = save(next);
    flash(
      persisted
        ? "تصویر روی سایت اعمال شد؛ هیرو و بخش درباره به‌روزرسانی شدند."
        : "تصویر اعمال شد اما حافظه مرورگر پر است؛ پس از بستن صفحه باقی نمی‌ماند.",
      persisted ? "ok" : "warn",
    );
  };

  const exportSite = async () => {
    const c = bakeSite();
    if (!c) {
      flash("ابتدا تصویر پرتره را وارد کنید.", "warn");
      return;
    }
    setBusy(true);
    const blob = await toBlobAsync(c, "image/webp", 0.9);
    const isWebp = blob?.type === "image/webp";
    const finalBlob = isWebp ? blob : await toBlobAsync(c, "image/jpeg", 0.92);
    if (finalBlob) {
      download(finalBlob, `amir-tahan.${isWebp ? "webp" : "jpg"}`);
      setShowPublish(true);
      flash("فایل سایت دانلود شد — مسیر انتشار را پایین ببینید.");
    }
    setBusy(false);
  };

  const exportPoster = async () => {
    if (!img) {
      flash("ابتدا تصویر پرتره را وارد کنید.", "warn");
      return;
    }
    setBusy(true);
    const poster = renderPoster(img, settings, 1080);
    const blob = await toBlobAsync(poster, "image/jpeg", 0.92);
    if (blob) {
      download(blob, "amir-tahan-poster.jpg");
      flash("پوستر برند دانلود شد.");
    }
    setBusy(false);
  };

  const randomize = () => {
    const pick = (a: number, b: number, d = 2) => Number((a + Math.random() * (b - a)).toFixed(d));
    setSettings((s) => ({
      ...s,
      brightness: pick(0.96, 1.1),
      contrast: pick(1, 1.22),
      saturation: pick(0.92, 1.12),
      warmth: pick(-14, 26, 0),
      vignette: pick(10, 48, 0),
      grain: pick(0, 20, 0),
    }));
    flash("یک ترکیب نور و رنگ تازه پیشنهاد شد.");
  };

  const dirty = record ? JSON.stringify(record.settings) !== JSON.stringify(settings) : Boolean(img);
  const ratio = ASPECTS[settings.aspect];

  return (
    <div
      className="min-h-[100dvh] bg-navy-950 text-mist-100"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) void ingest(file);
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 opacity-90"
        style={{
          background:
            "radial-gradient(55% 45% at 82% 0%, rgba(25,60,112,0.55), transparent 70%), radial-gradient(45% 40% at 5% 95%, rgba(233,197,46,0.10), transparent 72%)",
        }}
      />

      {/* نوار بالا */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-navy-950/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onExit}
            className="btn btn-navy !px-3.5 !py-2.5 !text-[13px]"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
            بازگشت به سایت
          </button>

          <div className="mr-1 flex min-w-0 flex-1 items-center gap-3 sm:flex-none">
            <Monogram className="hidden h-9 w-9 sm:block" tone="dark" />
            <div className="min-w-0">
              <h1 className="truncate text-[14.5px] font-extrabold text-white sm:text-[15px]">
                استودیوی تصویر
              </h1>
              <p className="hidden truncate text-[11.5px] text-mist-400 sm:block">
                کادر، نور و رنگ پرتره — بدون هیچ تغییری در چهره
              </p>
            </div>
          </div>

          <span
            className={cn(
              "hidden items-center gap-2 rounded-full border px-3 py-1.5 text-[11.5px] md:inline-flex",
              dirty
                ? "border-warning/40 bg-warning/10 text-warning"
                : isLocal
                  ? "border-success/40 bg-success/10 text-success"
                  : "border-white/12 bg-white/[0.04] text-mist-400",
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {dirty ? "تغییرات اعمال نشده" : isLocal ? "روی سایت اعمال شده" : "تصویری وارد نشده"}
          </span>

          <div className="flex w-full items-center gap-2 sm:ms-auto sm:w-auto">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void ingest(f);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="btn btn-navy grow !px-4 !py-2.5 !text-[13px] sm:grow-0"
            >
              {img ? "جایگزینی تصویر" : "انتخاب تصویر"}
            </button>
            <button
              type="button"
              onClick={applyToSite}
              disabled={!img || busy}
              className="btn btn-gold grow !px-4 !py-2.5 !text-[13px] disabled:cursor-not-allowed disabled:opacity-45 sm:grow-0"
            >
              اعمال روی سایت
            </button>
          </div>
        </div>
      </header>

      <main className="relative mx-auto grid max-w-[1400px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* صحنه پیش‌نمایش */}
        <section className="flex flex-col gap-4">
          <div className="relative overflow-hidden rounded-[24px] border border-white/[0.09] bg-[linear-gradient(160deg,#0F1B31,#0A1120)] p-4 sm:p-8">
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.5]"
              style={{
                backgroundImage:
                  "linear-gradient(to left, rgba(143,178,224,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(143,178,224,0.06) 1px, transparent 1px)",
                backgroundSize: "34px 34px",
              }}
            />
            <div className="relative mx-auto w-full max-w-[290px] sm:max-w-[420px] lg:max-w-[520px]">
              {img ? (
                <div className="relative">
                  <canvas
                    ref={canvasRef}
                    className="block w-full shadow-[0_50px_90px_-50px_rgba(0,0,0,1)]"
                    style={{
                      aspectRatio: `${ratio}`,
                      borderRadius: `${(settings.radius / 100) * 50}%`,
                    }}
                    aria-label="پیش‌نمایش زنده پرتره"
                  />
                  {guides && (
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0"
                      style={{ borderRadius: `${(settings.radius / 100) * 50}%`, overflow: "hidden" }}
                    >
                      <div className="absolute inset-y-0 left-1/3 w-px bg-gold-500/35" />
                      <div className="absolute inset-y-0 left-2/3 w-px bg-gold-500/35" />
                      <div className="absolute inset-x-0 top-1/3 h-px bg-gold-500/35" />
                      <div className="absolute inset-x-0 top-2/3 h-px bg-gold-500/35" />
                      <div
                        className="absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold-500/80"
                        style={{ left: `${settings.focalX}%`, top: `${settings.focalY}%` }}
                      />
                    </div>
                  )}
                  {compare && (
                    <span className="absolute top-3 right-3 rounded-full border border-white/20 bg-navy-950/85 px-3 py-1.5 text-[11.5px] font-semibold text-mist-100 backdrop-blur">
                      تصویر اصلی
                    </span>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="group grid w-full place-items-center rounded-[22px] border-2 border-dashed border-gold-500/35 bg-navy-900/40 px-6 py-14 text-center transition-colors hover:border-gold-500/70 hover:bg-navy-900/70"
                  style={{ aspectRatio: `${ratio}` }}
                >
                  <span className="flex flex-col items-center">
                    <Monogram className="h-16 w-16 opacity-80 transition-transform duration-500 group-hover:-translate-y-1" tone="dark" />
                    <span className="mt-5 text-[16px] font-bold text-white">
                      تصویر پرتره را این‌جا رها کنید
                    </span>
                    <span className="mt-2 max-w-xs text-[12.5px] leading-[2] text-mist-400">
                      فایل را بکشید و رها کنید، کلیک کنید، یا با Ctrl+V از کلیپ‌بورد جای‌گذاری کنید.
                      چهره بازسازی نمی‌شود؛ فقط کادر و نور تنظیم می‌شود.
                    </span>
                    <span className="btn btn-gold mt-6 !py-2.5 !text-[13px]">انتخاب فایل تصویر</span>
                  </span>
                </button>
              )}
            </div>

            <AnimatePresence>
              {dragging && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-3 z-20 grid place-items-center rounded-[20px] border-2 border-dashed border-gold-500 bg-navy-950/85 backdrop-blur"
                >
                  <p className="text-[15px] font-bold text-gold-400">فایل را همین‌جا رها کنید</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* نوار اطلاعات و مقایسه */}
          <div className="grid grid-cols-2 items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 sm:flex sm:flex-wrap">
            <Meta label="فایل" value={fileName || "—"} />
            <Meta
              label="ابعاد اصلی"
              value={img ? `${toFa(img.naturalWidth)}×${toFa(img.naturalHeight)}` : "—"}
            />
            <Meta
              label="خروجی سایت"
              value={`${toFa(SITE_WIDTH)}×${toFa(Math.round(SITE_WIDTH / ratio))}`}
            />
            <Meta label="حجم تقریبی" value={outSize ? `${toFa(Math.round(outSize / 1024))} کیلوبایت` : "—"} />
            <button
              type="button"
              disabled={!img}
              onPointerDown={() => setCompare(true)}
              onPointerUp={() => setCompare(false)}
              onPointerLeave={() => setCompare(false)}
              onKeyDown={(e) => e.key === " " && setCompare(true)}
              onKeyUp={() => setCompare(false)}
              className="btn btn-navy col-span-2 w-full !px-4 !py-2.5 !text-[12.5px] disabled:opacity-40 sm:ms-auto sm:w-auto"
            >
              نگه دارید: مقایسه با اصل
            </button>
          </div>

          {/* راهنمای انتشار */}
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03]">
            <button
              type="button"
              onClick={() => setShowPublish((v) => !v)}
              aria-expanded={showPublish}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-right"
            >
              <span className="flex items-center gap-2.5 text-[13.5px] font-bold text-white">
                <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" />
                انتشار دائمی روی سایت
              </span>
              <svg
                viewBox="0 0 24 24"
                className={cn("h-4 w-4 text-mist-400 transition-transform", showPublish && "rotate-180")}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <AnimatePresence initial={false}>
              {showPublish && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <div className="border-t border-white/[0.07] px-4 py-4">
                    <ol className="space-y-2 text-[12.5px] leading-[2] text-mist-400">
                      <li>{toFa(1)}. دکمه «خروجی WebP سایت» را بزنید تا فایل نهایی دانلود شود.</li>
                      <li>
                        {toFa(2)}. فایل را با نام <code className="font-display text-gold-500">amir-tahan.webp</code> در مسیر{" "}
                        <code className="font-display text-gold-500" dir="ltr">{PUBLISH_PATH}</code> قرار دهید.
                      </li>
                      <li>{toFa(3)}. قطعه زیر را در تنظیمات مرکزی فعال کنید و بیلد بگیرید.</li>
                    </ol>
                    <pre
                      dir="ltr"
                      className="scroll-brand mt-3 overflow-auto rounded-xl bg-navy-950/80 p-4 text-left font-display text-[11.5px] leading-[1.9] text-mist-400"
                    >
                      {PUBLISH_SNIPPET}
                    </pre>
                    <p className="mt-3 text-[12px] leading-[2] text-mist-400">
                      «اعمال روی سایت» تصویر را همین حالا در مرورگر شما نشان می‌دهد؛ برای انتشار عمومی،
                      مراحل بالا لازم است.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* ستون کنترل‌ها — همیشه در دسترس */}
        <aside className="scroll-brand flex flex-col gap-4 lg:sticky lg:top-[86px] lg:max-h-[calc(100dvh-108px)] lg:overflow-y-auto lg:pl-2">
          <Group title="پیش‌تنظیم‌ها" hint="نقطه شروع سریع">
            <div className="grid grid-cols-2 gap-2">
              {portraitPresets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  title={p.hint}
                  onClick={() => {
                    setSettings((s) => ({ ...s, ...p.patch }));
                    flash(`پیش‌تنظیم «${p.label}» اعمال شد.`);
                  }}
                  className="rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2.5 text-[12.5px] font-semibold text-mist-100 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-500/55 hover:text-gold-400 active:scale-95"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </Group>

          <Group title="کادر و ترکیب" hint="بدون برش هویت چهره">
            <Slider label="بزرگ‌نمایی" value={settings.zoom} min={1} max={2.4} step={0.01} suffix="×" onChange={(v) => set("zoom", v)} />
            <Slider label="موقعیت افقی" value={settings.focalX} min={0} max={100} step={1} suffix="٪" onChange={(v) => set("focalX", v)} />
            <Slider label="موقعیت عمودی" value={settings.focalY} min={0} max={100} step={1} suffix="٪" onChange={(v) => set("focalY", v)} />
            <Segmented
              label="نسبت قاب"
              value={settings.aspect}
              options={(Object.keys(ASPECTS) as AspectKey[]).map((k) => ({ value: k, label: ASPECT_LABELS[k] }))}
              onChange={(v) => set("aspect", v)}
            />
            <Slider label="گردی گوشه" value={settings.radius} min={0} max={16} step={0.5} suffix="" onChange={(v) => set("radius", v)} />
            <Toggle label="خطوط راهنما و نقطه کانونی" checked={guides} onChange={setGuides} />
          </Group>

          <Group title="نور و رنگ" hint="اصلاح مجاز، بدون رتوش چهره">
            <Slider label="روشنایی" value={settings.brightness} min={0.75} max={1.3} step={0.01} suffix="×" onChange={(v) => set("brightness", v)} />
            <Slider label="کنتراست" value={settings.contrast} min={0.75} max={1.4} step={0.01} suffix="×" onChange={(v) => set("contrast", v)} />
            <Slider label="اشباع رنگ" value={settings.saturation} min={0} max={1.6} step={0.01} suffix="×" onChange={(v) => set("saturation", v)} />
            <Slider label="گرمای رنگ" value={settings.warmth} min={-40} max={40} step={1} suffix="" bipolar onChange={(v) => set("warmth", v)} />
            <Slider label="تیرگی حاشیه" value={settings.vignette} min={0} max={70} step={1} suffix="٪" onChange={(v) => set("vignette", v)} />
            <Slider label="دانه فیلم" value={settings.grain} min={0} max={30} step={1} suffix="٪" onChange={(v) => set("grain", v)} />
          </Group>

          <Group title="هم‌نشینی با برند" hint="پس‌زمینه مشکی عکس، سرمه‌ای می‌شود">
            <Segmented
              label="حالت ادغام"
              value={settings.blend}
              options={(Object.keys(BLEND_LABELS) as BlendKey[]).map((k) => ({ value: k, label: BLEND_LABELS[k] }))}
              onChange={(v) => set("blend", v)}
            />
            <Segmented
              label="پس‌زمینه پیش‌نمایش"
              value={backdrop}
              options={[
                { value: "navy" as const, label: "سرمه‌ای برند" },
                { value: "black" as const, label: "مشکی خام" },
              ]}
              onChange={setBackdrop}
            />
          </Group>

          <Group title="خروجی و بازنشانی">
            <div className="grid gap-2">
              <button type="button" onClick={exportSite} disabled={!img || busy} className="btn btn-gold w-full !py-3 !text-[13px] disabled:opacity-45">
                خروجی WebP سایت
              </button>
              <button type="button" onClick={exportPoster} disabled={!img || busy} className="btn btn-navy w-full !py-3 !text-[13px] disabled:opacity-45">
                خروجی پوستر برند (JPG)
              </button>
              <button
                type="button"
                onClick={async () => {
                  const ok = await copy(JSON.stringify(settings, null, 2));
                  flash(ok ? "تنظیمات کپی شد." : "کپی ممکن نشد.", ok ? "ok" : "err");
                }}
                className="btn btn-navy w-full !py-3 !text-[13px]"
              >
                {copied ? "تنظیمات کپی شد" : "کپی تنظیمات (JSON)"}
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSettings(defaultPortraitSettings);
                    flash("تنظیمات به حالت پیش‌فرض برگشت.");
                  }}
                  className="btn btn-navy !py-2.5 !text-[12.5px]"
                >
                  بازنشانی
                </button>
                <button type="button" onClick={randomize} className="btn btn-navy !py-2.5 !text-[12.5px]">
                  پیشنهاد تصادفی
                </button>
              </div>
              {isLocal && (
                <div className="mt-1 rounded-xl border border-danger/30 bg-danger/[0.07] p-3">
                  {confirmDelete ? (
                    <div className="flex flex-col gap-2">
                      <p className="text-[12px] text-mist-100">تصویر از سایت این مرورگر حذف شود؟</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            clear();
                            setImg(null);
                            setSource("");
                            setFileName("");
                            setConfirmDelete(false);
                            flash("تصویر حذف شد.", "warn");
                          }}
                          className="btn !bg-danger !py-2.5 !text-[12.5px] !text-white"
                        >
                          بله، حذف کن
                        </button>
                        <button type="button" onClick={() => setConfirmDelete(false)} className="btn btn-navy !py-2.5 !text-[12.5px]">
                          انصراف
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="w-full text-[12.5px] font-semibold text-danger transition-opacity hover:opacity-80"
                    >
                      حذف تصویر از سایت
                    </button>
                  )}
                </div>
              )}
            </div>
          </Group>

          <p className="px-1 pb-2 text-[11.5px] leading-[2] text-mist-400/80">
            پردازش کاملاً روی دستگاه شما انجام می‌شود؛ هیچ تصویری به سرور ارسال نمی‌شود. محدوده فعالیت:{" "}
            {siteConfig.contact.areaFa}.
          </p>
        </aside>
      </main>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease: EASE }}
            role="status"
            className={cn(
              "pointer-events-none fixed inset-x-4 bottom-5 z-40 mx-auto max-w-md rounded-xl border px-4 py-3 text-center text-[13px] font-medium shadow-[0_25px_50px_-25px_rgba(0,0,0,1)] backdrop-blur",
              toast.tone === "ok" && "border-success/40 bg-navy-950/95 text-mist-100",
              toast.tone === "warn" && "border-warning/45 bg-navy-950/95 text-warning",
              toast.tone === "err" && "border-danger/45 bg-navy-950/95 text-danger",
            )}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[10.5px] text-mist-400/80">{label}</p>
      <p className="truncate text-[12.5px] font-semibold text-mist-100" dir="auto">
        {value}
      </p>
    </div>
  );
}

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
      <div className="mb-3.5 flex items-baseline justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[13.5px] font-bold text-white">
          <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" />
          {title}
        </h2>
        {hint && <span className="text-[10.5px] text-mist-400/80">{hint}</span>}
      </div>
      <div className="flex flex-col gap-3.5">{children}</div>
    </section>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  suffix,
  bipolar,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  bipolar?: boolean;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const id = `sl-${label.replace(/\s+/g, "-")}`;
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[12px] font-medium text-mist-100">
          {label}
        </label>
        <span className="font-display text-[11.5px] tabular-nums text-gold-500">
          {toFa(Number(value.toFixed(2)))}
          {suffix}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range-brand mt-2.5 w-full"
        style={{
          background: bipolar
            ? `linear-gradient(to left, rgba(167,175,189,0.18) 0%, rgba(167,175,189,0.18) ${Math.min(pct, 50)}%, #E9C52E ${Math.min(pct, 50)}%, #E9C52E ${Math.max(pct, 50)}%, rgba(167,175,189,0.18) ${Math.max(pct, 50)}%, rgba(167,175,189,0.18) 100%)`
            : `linear-gradient(to left, #E9C52E 0%, #E9C52E ${pct}%, rgba(167,175,189,0.18) ${pct}%, rgba(167,175,189,0.18) 100%)`,
        }}
      />
    </div>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-[12px] font-medium text-mist-100">{label}</p>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0,1fr))` }}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(o.value)}
              className={cn(
                "rounded-lg border px-2 py-2 text-[11.5px] font-semibold transition-all duration-300 active:scale-95",
                on
                  ? "border-gold-500/70 bg-gold-500/14 text-gold-400"
                  : "border-white/10 bg-white/[0.03] text-mist-400 hover:border-white/25 hover:text-mist-100",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-right transition-colors hover:border-white/25"
    >
      <span className="text-[12px] font-medium text-mist-100">{label}</span>
      <span
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full transition-colors duration-300",
          checked ? "bg-gold-500" : "bg-white/15",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-navy-950 transition-all duration-300",
            checked ? "right-4.5" : "right-0.5",
          )}
        />
      </span>
    </button>
  );
}
