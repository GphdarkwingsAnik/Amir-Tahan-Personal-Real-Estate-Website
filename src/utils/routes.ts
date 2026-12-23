/** مسیر ابزارهای سایت در صفحه‌های مستقل سرو می‌شوند. */
export function isValuationRoute(): boolean {
  if (typeof window === "undefined") return false;
  return /\/arzyabi(?:\/|$)/.test(window.location.pathname);
}

export function isRentalRoute(): boolean {
  if (typeof window === "undefined") return false;
  return /\/ejare(?:\/|$)/.test(window.location.pathname);
}

export function isDevelopersRoute(): boolean {
  if (typeof window === "undefined") return false;
  return /\/developers(?:\/|$)/.test(window.location.pathname);
}

export function isMagazineRoute(): boolean {
  if (typeof window === "undefined") return false;
  return /\/magazine(?:\/|$)/.test(window.location.pathname);
}

/** صفحهٔ پروژه: /projects/:slug — در MPA با ورودی projects/index.html سرو میشود. */
export function isProjectDetailRoute(): boolean {
  if (typeof window === "undefined") return false;
  return /\/projects\/.+/.test(window.location.pathname);
}

export function isToolRoute(): boolean {
  return isValuationRoute() || isRentalRoute() || isDevelopersRoute() || isProjectDetailRoute();
}

/** لینک بخش‌های صفحهٔ اصلی، از هر سه صفحه قابل استفاده است. */
export function sectionHref(id: string): string {
  return isToolRoute() ? `/#${id}` : `#${id}`;
}

export const VALUATION_PATH = "/arzyabi/";
export const RENTAL_PATH = "/ejare/";
export const DEVELOPERS_PATH = "/developers/";

/** مجلهٔ تخصصی — صفحهٔ مستقل سمت سرور (PHP) در /magazine/. */
export const MAGAZINE_PATH = "/magazine/";

/** لینک پروفایل سازنده و جزئیات پروژه — در هر دو صفحهٔ /developers/ و /projects/ کار میکند. */
export function developerHref(slug: string): string {
  return `/developers/${slug}/`;
}

export function projectHref(slug: string): string {
  return `/projects/${slug}/`;
}
