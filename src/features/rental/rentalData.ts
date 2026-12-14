/**
 * لنگرهای رهن و اجارهٔ محله‌های قاسم‌آباد.
 *
 * هر عدد «رهن کامل بر متر مربع» بر حسب میلیون تومان است و از میانهٔ آگهی‌های
 * فعال رهن و اجارهٔ آذر ۱۴۰۵ همان محله (دیوار، پس از پاک‌سازی آگهی‌های
 * تکراری و خارج از محدوده) به‌دست آمده است. ستون samples تعداد آگهی‌های
 * استفاده‌شده در محاسبهٔ میانه است.
 */

export const RENTAL_MONTH_FA = "آذر ۱۴۰۵";

export const RENT_TO_RAHN_RATIO = 0.03;

export const RENTAL_SOURCE_FA = "میانهٔ آگهی‌های فعال رهن و اجاره";

export interface RentalAnchor {
  rahnFullPerSqm: number;
  samples: number;
}

export const rentalAnchors: Record<string, RentalAnchor> = {
  "شهرک رازی": { rahnFullPerSqm: 11.0, samples: 4 },
  "امامیه": { rahnFullPerSqm: 7.4, samples: 5 },
  "فرهنگیان": { rahnFullPerSqm: 13.5, samples: 5 },
  "شاهد": { rahnFullPerSqm: 13.2, samples: 6 },
  "خاتم الانبیا": { rahnFullPerSqm: 10.5, samples: 4 },
  "استاد یوسفی": { rahnFullPerSqm: 9.0, samples: 6 },
  "شهرک امام هادی": { rahnFullPerSqm: 6.5, samples: 5 },
  "ایثارگران": { rahnFullPerSqm: 6.8, samples: 6 },
  "شهرک لشکر": { rahnFullPerSqm: 12.3, samples: 6 },
  "یوسفیه": { rahnFullPerSqm: 6.8, samples: 4 },
  "ولیعصر": { rahnFullPerSqm: 11.0, samples: 3 },
  "امیریه": { rahnFullPerSqm: 9.8, samples: 6 },
  "میعاد": { rahnFullPerSqm: 10.5, samples: 5 },
  "ادیب نیشابوری": { rahnFullPerSqm: 10.0, samples: 5 },
  "حجاب": { rahnFullPerSqm: 8.9, samples: 6 },
  "نرگس": { rahnFullPerSqm: 11.7, samples: 6 },
  "حسابی جنوبی": { rahnFullPerSqm: 10.0, samples: 6 },
};

export const RENTAL_TOTAL_SAMPLES = Object.values(rentalAnchors).reduce(
  (total, item) => total + item.samples,
  0,
);

/** اگر محله‌ای لنگر نداشت، از نرخ محاسبه‌شدهٔ آگهی‌ها یا نسبت متعارف رهن کامل به قیمت فروش (حدود ۹٪) استفاده می‌شود. */
export function getRentalAnchor(
  name: string,
  saleRate: number,
  rahnPerSqm?: number,
  samples = 0,
  curated = false,
): RentalAnchor {
  const anchor = curated ? rentalAnchors[name] : undefined;
  if (anchor) return anchor;
  if (rahnPerSqm && rahnPerSqm > 0) {
    return { rahnFullPerSqm: Math.round(rahnPerSqm * 10) / 10, samples };
  }
  return { rahnFullPerSqm: Math.round(saleRate * 0.09 * 10) / 10, samples: 0 };
}
