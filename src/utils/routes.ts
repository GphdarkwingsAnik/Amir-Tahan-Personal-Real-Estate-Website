/** مسیر ابزار برآورد قیمت در یک صفحهٔ مستقل سرو می‌شود. */
export function isValuationRoute(): boolean {
  if (typeof window === "undefined") return false;
  return /\/arzyabi(?:\/|$)/.test(window.location.pathname);
}

/** لینک بخش‌های صفحهٔ اصلی، از هر دو صفحه قابل استفاده است. */
export function sectionHref(id: string): string {
  return isValuationRoute() ? `/#${id}` : `#${id}`;
}

export const VALUATION_PATH = "/arzyabi/";
