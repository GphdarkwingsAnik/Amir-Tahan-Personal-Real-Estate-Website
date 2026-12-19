/**
 * لنگرهای رهن و اجارهٔ محله‌های قاسم‌آباد.
 *
 * هر عدد «رهن کامل بر متر مربع» بر حسب میلیون تومان است و در آذر ۱۴۰۵
 * بازبینی شده است: میانگین اعلام‌شدهٔ اجارهٔ متری همان محله در آریامرز (آذر
 * ۱۴۰۵) با میانهٔ «رهن کامل معادل» آگهی‌های تکی همان صفحه (ودیعه + اجارهٔ
 * ماهانه ÷ ۰٫۰۳) میانگین گرفته شده است. ستون samples تعداد آگهی بررسی‌شده
 * در همان بازبینی است؛ محله‌هایی که دادهٔ تازه نداشتند با مقدار پیشین
 * (میانهٔ آگهی‌های فعال دیوار) باقی مانده‌اند.
 */

export const RENTAL_MONTH_FA = "آذر ۱۴۰۵";

export const RENT_TO_RAHN_RATIO = 0.03;

export const RENTAL_SOURCE_FA = "میانگین و میانهٔ آگهی‌های فعال رهن و اجاره";

export interface RentalAnchor {
  rahnFullPerSqm: number;
  samples: number;
}

export const rentalAnchors: Record<string, RentalAnchor> = {
  "شهرک رازی": { rahnFullPerSqm: 10.0, samples: 31 },
  "امامیه": { rahnFullPerSqm: 9.3, samples: 14 },
  "فرهنگیان": { rahnFullPerSqm: 11.3, samples: 82 },
  "شاهد": { rahnFullPerSqm: 10.9, samples: 30 },
  "خاتم الانبیا": { rahnFullPerSqm: 5.4, samples: 36 },
  "استاد یوسفی": { rahnFullPerSqm: 8.0, samples: 19 },
  "شهرک امام هادی": { rahnFullPerSqm: 6.1, samples: 32 },
  "ایثارگران": { rahnFullPerSqm: 6.8, samples: 6 },
  "شهرک لشکر": { rahnFullPerSqm: 11.9, samples: 33 },
  "یوسفیه": { rahnFullPerSqm: 6.8, samples: 4 },
  "ولیعصر": { rahnFullPerSqm: 9.3, samples: 6 },
  "امیریه": { rahnFullPerSqm: 11.0, samples: 32 },
  "میعاد": { rahnFullPerSqm: 10.5, samples: 5 },
  "ادیب نیشابوری": { rahnFullPerSqm: 10.0, samples: 5 },
  "حجاب": { rahnFullPerSqm: 9.3, samples: 35 },
  "نرگس": { rahnFullPerSqm: 11.7, samples: 6 },
  "حسابی جنوبی": { rahnFullPerSqm: 10.0, samples: 6 },
};

export const RENTAL_TOTAL_SAMPLES = Object.values(rentalAnchors).reduce(
  (total, item) => total + item.samples,
  0,
);

/**
 * نسبت «رهن کامل» به «قیمت فروش» برای محله‌های بدون دادهٔ اجاره.
 * میانگین شهری مشهد در آذر ۱۴۰۵: اجارهٔ معادل متری ≈ ۲۸۳ هزار تومان
 * (÷ ۰٫۰۳ ≈ ۹٫۴ میلیون رهن کامل بر متر) بر قیمت فروش متری ≈ ۱۲۶ میلیون.
 */
export const RENT_FALLBACK_RATIO = 0.075;

/**
 * اگر محله‌ای لنگر نداشت، از نرخ محاسبه‌شدهٔ آگهی‌های همان محله یا نسبت
 * رهن کامل به قیمت فروش (۷٫۵٪) استفاده می‌شود.
 */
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
  return {
    rahnFullPerSqm: Math.round(saleRate * RENT_FALLBACK_RATIO * 10) / 10,
    samples: 0,
  };
}
