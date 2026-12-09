/** مسیر ابزارهای سایت در صفحه‌های مستقل سرو می‌شوند. */
export function isValuationRoute(): boolean {
  if (typeof window === "undefined") return false;
  return /\/arzyabi(?:\/|$)/.test(window.location.pathname);
}

export function isRentalRoute(): boolean {
  if (typeof window === "undefined") return false;
  return /\/ejare(?:\/|$)/.test(window.location.pathname);
}

export function isToolRoute(): boolean {
  return isValuationRoute() || isRentalRoute();
}

/** لینک بخش‌های صفحهٔ اصلی، از هر سه صفحه قابل استفاده است. */
export function sectionHref(id: string): string {
  return isToolRoute() ? `/#${id}` : `#${id}`;
}

export const VALUATION_PATH = "/arzyabi/";
export const RENTAL_PATH = "/ejare/";
