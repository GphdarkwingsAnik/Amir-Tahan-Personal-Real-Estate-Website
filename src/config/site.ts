/**
 * ---------------------------------------------------------------------------
 * تنظیمات مرکزی برند — تنها منبع اطلاعات تماس، لینک‌ها و داده‌های قابل تغییر.
 * ---------------------------------------------------------------------------
 * قاعده پروژه: هیچ شماره تماس، ایمیل یا نشانی ساخته‌شده‌ای در سایت منتشر نمی‌شود.
 * فیلدهای خالی یعنی «هنوز از کارفرما دریافت نشده است». به محض مقداردهی،
 * کانال ارتباطی مربوطه به‌صورت خودکار در هدر، هیرو، بخش تماس، فوتر و دکمه شناور
 * فعال می‌شود؛ بدون نیاز به تغییر هیچ کامپوننتی.
 */

export const siteConfig = {
  brand: {
    nameFa: "امیر طهان",
    nameEn: "AMIR TAHAN",
    roleFa: "مشاور املاک و سرمایه‌گذاری",
    roleEn: "Real Estate & Investment Advisor",
    quote: "تصمیم آگاهانه در معاملات ملکی، آغاز یک سرمایه‌گذاری هوشمندانه است.",
    intro:
      "با ۷ سال تجربه در حوزه املاک و تمرکز بر مشاوره تخصصی، همراه شما در مسیر انتخاب و تصمیم‌گیری آگاهانه.",
    yearsOfExperience: 7,
    /** دامنه نهایی پس از ثبت، همین‌جا جایگزین می‌شود (SEO / sitemap / OG). */
    url: "https://amirtahan.ir",
    locale: "fa_IR",
  },

  /**
   * تصویر پرتره رسمی.
   * راه انتشار دائمی: فایل خروجی «استودیوی تصویر» را در مسیر
   *   src/assets/portrait/amir-tahan.webp
   * قرار دهید و دو خط زیر را از حالت توضیح خارج کنید:
   *   import portraitSrc from "@/assets/portrait/amir-tahan.webp";
   *   src: portraitSrc,
   * تا آن زمان، تصویری که در استودیو «اعمال روی سایت» شده باشد نمایش داده می‌شود.
   */
  portrait: {
    src: "/src/asset/portrait/amir-tahan.webp" as string,
    alt: "پرتره امیر طاهان، مشاور املاک و سرمایه‌گذاری در مشهد",
    /** نقطه کراپ تصویر برای حفظ چهره در همه ابعاد */
    focalPoint: "50% 28%",
  },

  contact: {
    /** شماره تماس — هنوز دریافت نشده (نمونه قالب: "+9851XXXXXXXX") */
    phone: "09155553230",
    /** شماره واتساپ با کد کشور، بدون + — هنوز دریافت نشده */
    whatsapp: "989155553230",
    telegram: "https://t.me/Awmir_Tahan",
    /** ایمیل کاری — هنوز دریافت نشده */
    email: "",
    /** نشانی دقیق دفتر — هنوز دریافت نشده */
    officeAddress: "مشهد، بلوار حجاب، بلوار دکتر حسابی شمالی، پلاک 275",
    instagramHandle: "awmir.tahan",
    instagramUrl: "https://www.instagram.com/awmir.tahan/",
    instagramDmUrl: "https://ig.me/m/awmir.tahan",
    areaFa: "قاسم‌آباد، مشهد",
    areaEn: "Qasem Abad, Mashhad",
    mapsUrl: "https://maps.app.goo.gl/ehujAHZUvupXKdYj6?g_st=ac",
  },
} as const;

export type SiteConfig = typeof siteConfig;

/* ------------------------------ derived helpers ------------------------------ */

export const hasPhone = siteConfig.contact.phone.trim().length > 0;
export const hasWhatsapp = siteConfig.contact.whatsapp.trim().length > 0;
export const hasEmail = siteConfig.contact.email.trim().length > 0;
export const hasAddress = siteConfig.contact.officeAddress.trim().length > 0;
export const hasPortrait = siteConfig.portrait.src.trim().length > 0;

export const telHref = `tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`;
export const mailHref = `mailto:${siteConfig.contact.email}`;

export function whatsappHref(message?: string): string {
  const base = `https://wa.me/${siteConfig.contact.whatsapp.replace(/[^\d]/g, "")}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const navSections = [
  { id: "hero", label: "خانه" },
  { id: "about", label: "درباره من" },
  { id: "expertise", label: "تخصص‌ها" },
  { id: "services", label: "خدمات" },
  { id: "experience", label: "تجربه" },
  { id: "instagram", label: "اینستاگرام" },
  { id: "contact", label: "تماس" },
] as const;

export type SectionId = (typeof navSections)[number]["id"];

/** تبدیل ارقام لاتین به فارسی برای نمایش */
export function toFa(value: string | number): string {
  return String(value).replace(/\d/g, (d) => String.fromCharCode(0x06f0 + Number(d)));
}

/** نرمال‌سازی ارقام فارسی/عربی ورودی کاربر به لاتین */
export function toEnDigits(value: string): string {
  return value
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function persianYear(): string {
  try {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric" }).format(new Date());
  } catch {
    return toFa(new Date().getFullYear());
  }
}
