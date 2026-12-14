# ساخت دادهٔ نقشهٔ کامل مشهد

این اسکریپت‌ها دادهٔ نقشهٔ ۱۳ منطقهٔ شهرداری مشهد و نرخ‌های محله‌ای را می‌سازند.
خروجی در `src/features/valuation/mashhadMapData.ts` و پوشهٔ
`src/features/valuation/districts/` نوشته می‌شود. پوشهٔ `.cache/` (دادهٔ خام و
گزارش‌ها) در git نیست.

## منابع

- **مرزها:** OpenStreetMap از طریق `polygons.openstreetmap.fr` (رابطهٔ شهر، ۱۳ منطقه و ۱۹۵ محله).
- **معابر:** OpenStreetMap از طریق Overpass API (فقط معابر اصلی و محلی هر منطقه).
- **نرخ‌ها:** میانهٔ آگهی‌های عمومی آپارتمان فروش و رهن/اجارهٔ شهر مشهد در آذر ۱۴۰۵
  (دیوار). فقط میانهٔ تجمیعی نگه داشته می‌شود؛ متن آگهی یا اطلاعات شخصی بازنشر نمی‌شود.

دادهٔ OpenStreetMap تحت ODbL است و attribution آن (`Map data © OpenStreetMap contributors`)
باید در فوتر نقشه بماند.

## ترتیب اجرا

```bash
node scripts/map/fetch-admin.mjs          # .cache/admin.json
node scripts/map/fetch-polygons.mjs       # .cache/geo/<relation>.json
node scripts/map/fetch-all-roads.mjs      # .cache/roads/<district>.json
node scripts/map/fetch-listings.mjs       # .cache/listings-{sale,rent}.json
node scripts/map/compute-rates.mjs        # .cache/rates.json
node scripts/map/build-map-data.mjs       # فایل‌های TypeScript
```

- `fetch-listings.mjs` با `PAGES` و `DELAY` تنظیم می‌شود (پیش‌فرض ۳۲ صفحه و ۷۰۰ms).
- اگر endpoint پیش‌فرض Overpass در دسترس نبود، `OVERPASS=...` را تنظیم کنید.
- `admin.json` فقط ۱۳ منطقهٔ شهرداری (`admin_level=9` با نام «منطقه …» یا «منطقه ثامن»)،
  ۱۹۵ محله (`admin_level=11`) و رابطهٔ خود شهر را نگه می‌دارد.

## بازبینی خروجی

```bash
node scripts/map/rates-report.mjs        # .cache/rates-report.txt
node scripts/map/inspect-generated.mjs   # .cache/generated-report.txt
```

## روش نرخ‌ها

- فروش: میانهٔ قیمت هر متر مربع آپارتمان.
- رهن: میانهٔ «رهن کامل معادل» = ودیعه + اجارهٔ ماهانه ÷ ۰٫۰۳، بر متر مربع.
- پرت‌ها با برش ۲٫۲ برابر میانه حذف می‌شوند.
- محلهٔ با نمونهٔ کمتر از حد آستانه، نرخش از میانهٔ همان منطقه برآورد و با `approx`
  علامت‌گذاری می‌شود؛ در رابط کاربری «نرخ تقریبی» نشان داده می‌شود.
- نرخ تبدیل هر ۱۰۰ میلیون رهن به ۳ میلیون اجارهٔ ماهانه (`RENT_TO_RAHN_RATIO = 0.03`).
