/**
 * ---------------------------------------------------------------------------
 * تنظیمات تصویر پرتره — «استودیوی تصویر»
 * ---------------------------------------------------------------------------
 * هویت چهره هرگز بازتولید یا تغییر داده نمی‌شود؛ تنها کادر، نور، رنگ و کنتراست
 * قابل تنظیم است. خروجی این بخش یک فایل WebP است که در مسیر
 *   src/assets/portrait/amir-tahan.webp
 * قرار می‌گیرد و با فعال‌کردن یک خط در src/config/site.ts منتشر می‌شود.
 */

export type AspectKey = "3/4" | "4/5" | "1/1";
export type BlendKey = "lighten" | "screen" | "none";
export type BackdropKey = "navy" | "black";

export interface PortraitSettings {
  zoom: number;
  focalX: number;
  focalY: number;
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  vignette: number;
  grain: number;
  blend: BlendKey;
  aspect: AspectKey;
  radius: number;
}

export const ASPECTS: Record<AspectKey, number> = {
  "3/4": 3 / 4,
  "4/5": 4 / 5,
  "1/1": 1,
};

export const ASPECT_LABELS: Record<AspectKey, string> = {
  "3/4": "پرتره ۳:۴",
  "4/5": "قاب ۴:۵",
  "1/1": "مربع ۱:۱",
};

export const BLEND_LABELS: Record<BlendKey, string> = {
  lighten: "ادغام روشن",
  screen: "اسکرین",
  none: "بدون ادغام",
};

export const defaultPortraitSettings: PortraitSettings = {
  zoom: 1,
  focalX: 50,
  focalY: 26,
  brightness: 1.02,
  contrast: 1.06,
  saturation: 1.02,
  warmth: 6,
  vignette: 28,
  grain: 10,
  blend: "lighten",
  aspect: "3/4",
  radius: 7,
};

export interface PortraitPreset {
  id: string;
  label: string;
  hint: string;
  patch: Partial<PortraitSettings>;
}

export const portraitPresets: PortraitPreset[] = [
  {
    id: "studio",
    label: "استودیو سرمه‌ای",
    hint: "نور خنثی، ادغام تمیز با پس‌زمینه برند",
    patch: { brightness: 1.02, contrast: 1.06, saturation: 1.02, warmth: 6, vignette: 28, grain: 10, blend: "lighten" },
  },
  {
    id: "warm",
    label: "گرم و نزدیک",
    hint: "پوست گرم‌تر، کنتراست ملایم‌تر",
    patch: { brightness: 1.06, contrast: 1.02, saturation: 1.06, warmth: 22, vignette: 20, grain: 8, blend: "lighten" },
  },
  {
    id: "editorial",
    label: "ادیتوریال",
    hint: "کنتراست بالا و حاشیه تیره برای تیتر",
    patch: { brightness: 0.98, contrast: 1.2, saturation: 0.94, warmth: -8, vignette: 46, grain: 16, blend: "lighten" },
  },
  {
    id: "clean",
    label: "خالص و رسمی",
    hint: "بدون دانه و وینیت، مناسب پروفایل رسمی",
    patch: { brightness: 1.04, contrast: 1.04, saturation: 1, warmth: 0, vignette: 6, grain: 0, blend: "none" },
  },
];

export const PORTRAIT_STORAGE_KEY = "at-portrait-v1";

export const PUBLISH_PATH = "src/assets/portrait/amir-tahan.webp";

export const PUBLISH_SNIPPET = `import portraitSrc from "@/assets/portrait/amir-tahan.webp";

// در siteConfig:
portrait: { src: portraitSrc, ... }`;
