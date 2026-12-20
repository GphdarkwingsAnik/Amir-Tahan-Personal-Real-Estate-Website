import type { Developer, Project, ProjectStatus } from "./types";

/**
 * دادهٔ بخش سازندگان — سه گروه ساختمانی فعال در مشهد:
 * - ملکان: صفحات عمومی «۶۱۸» (618.ir) و تصویر «پروژه‌های فعال در ملکان»
 *   که از سوی کاربر ارائه شده است.
 * - طحان و ماکان: گزارش پژوهشی ۲۰ دسامبر ۲۰۲۶ بر پایهٔ ۳۲ منبع عمومی
 *   (عمدتاً پست‌های رسمی اینستاگرام هر دو گروه).
 *
 * تصاویر طحان و ماکان (کاور، گالری و کاور پروژهها) از پستهای رسمی همان
 * گروه دریافت و با نام همان پست ذخیره شدهاند؛ جایی که تصویر، پستِ خودِ
 * پروژه نیست با برچسب «تصویر از گالری سازنده» شفافسازی میشود.
 *
 * قاعدهٔ پروژه: فقط اطلاعات منتشرشدهٔ عمومی در این فایل ثبت شده است؛
 * هیچ قیمت، آمار، زمانبندی یا مشخصات فنی بدون منبع اضافه نشده است.
 * فیلدهای اختیاریِ بدون منبع (سال تأسیس، طبقات، زیربنا و…) خالی می‌مانند
 * و رابط کاربری برای آنها حالت «در حال تکمیل» نشان می‌دهد.
 *
 * وضعیت پروژه‌های طحان و ماکان، وضعیتِ «گزارش‌شده در تاریخ انتشار پست» است؛
 * وضعیت فعلی آنها تأیید نشده و لینک منبع هر پروژه در sourceUrl آمده است.
 */

const STATUS: Record<string, ProjectStatus> = {
  done: "completed",
  active: "under-construction",
  presale: "pre-sale",
};

/**
 * پروژه‌های ملکان — از روی تصویر «پروژه‌های فعال در ملکان» استخراج شده‌اند.
 * مختصات `mapPoint` موقعیت تقریبی پینها در همان تصویر است (درصدی) و صرفاً
 * برای نمایش روی نقشهٔ نمایشی به کار می‌رود.
 */
interface MalekanSeed {
  name: string;
  slug: string;
  location: string;
  x: number;
  y: number;
}

const malekanSeeds: MalekanSeed[] = [
  { name: "هاشمیه ۹۱", slug: "hashemieh-91", location: "هاشمیه", x: 25, y: 51 },
  { name: "صیاد ۴۰", slug: "siyad-40", location: "صیاد", x: 38, y: 58 },
  { name: "چهارراه نادرشهر", slug: "nader-shahr-crossing", location: "نادرشهر", x: 75, y: 41 },
  { name: "ویلا ۶", slug: "villa-6", location: "ویلا", x: 18, y: 44 },
  { name: "ویلا ۸", slug: "villa-8", location: "ویلا", x: 14, y: 45 },
  { name: "شاهد ۵۰", slug: "shahed-50", location: "شاهد", x: 60, y: 47 },
  { name: "نیش شاهد ۱۴", slug: "shahed-nesh-14", location: "شاهد", x: 41, y: 54 },
  { name: "شاهد ۱۴ چهارراه اول", slug: "shahed-14-first-crossing", location: "شاهد", x: 42, y: 63 },
  { name: "رفیعی ۳۱", slug: "rafeei-31", location: "رفیعی", x: 65, y: 51 },
  { name: "چهارراه فلاحی", slug: "falahi-crossing", location: "فلاحی", x: 85, y: 55 },
  { name: "آموزگار ۷۴", slug: "amozegar-74", location: "آموزگار", x: 6, y: 56 },
  { name: "آموزگار ۳۴", slug: "amozegar-34", location: "آموزگار", x: 12, y: 59 },
  { name: "آموزگار ۱۱", slug: "amozegar-11", location: "آموزگار", x: 25, y: 64 },
  { name: "شاهد ۸", slug: "shahed-8", location: "شاهد", x: 47, y: 67 },
  { name: "شهید منته ۸", slug: "shahid-mante-8", location: "شهید منته", x: 51, y: 71 },
  { name: "فلاحی ۱۲۸/۱", slug: "falahi-128-1", location: "فلاحی", x: 92, y: 64 },
  { name: "فلاحی ۳۲۸/۳", slug: "falahi-328-3", location: "فلاحی", x: 83, y: 68 },
  { name: "فلاحی ۱۲۷/۷", slug: "falahi-127-7", location: "فلاحی", x: 88, y: 72 },
  { name: "فلاحی ۸۸/۸", slug: "falahi-88-8", location: "فلاحی", x: 76, y: 78 },
];

const MALEKAN_PROJECT_NOTE =
  "این پروژه در تصویر «پروژه‌های فعال در ملکان» ثبت شده است و وضعیت «در حال اجرا» بر همین اساس انتخاب شده است.\n\n" +
  "جزئیات فنی، زمانبندی و تاریخ تحویل پس از دریافت اطلاعات تأییدشده از خود سازنده به این صفحه اضافه می‌شود.";

/** برچسب شفافیت: تصویر از گالری عمومی سازنده است، نه لزوماً همین پروژه. */
const MALEKAN_COVER_NOTE = "تصویر از گالری سازنده";

/**
 * گالری منتشرشدهٔ ملکان — ۲۰ تصویر یکتا از صفحهٔ عمومی سازنده.
 * روی هر پروژه یک کاور اختصاصی و دو تصویر گالری می‌نشیند؛
 * تکرار بین صفحهها طبیعی است چون همه از یک گالری میآیند.
 */
const MALEKAN_PHOTOS: string[] = Array.from(
  { length: 20 },
  (_, index) => `/developers/malekan/projects/p${index + 1}.jpg`,
);

const malekanProjects: Project[] = malekanSeeds.map((seed, index) => ({
  id: 501 + index,
  developerId: 1,
  name: seed.name,
  slug: seed.slug,
  coverImage: MALEKAN_PHOTOS[index % MALEKAN_PHOTOS.length],
  coverNote: MALEKAN_COVER_NOTE,
  gallery: [
    MALEKAN_PHOTOS[(index + 7) % MALEKAN_PHOTOS.length],
    MALEKAN_PHOTOS[(index + 13) % MALEKAN_PHOTOS.length],
  ],
  city: "مشهد",
  location: seed.location,
  address: `مشهد — ${seed.name}`,
  description: MALEKAN_PROJECT_NOTE,
  status: STATUS.active,
  mapPoint: { x: seed.x, y: seed.y },
  isSample: false,
}));

/**
 * پروژه‌های گزارش‌شدهٔ طحان و ماکان — فقط پروژه‌هایی که در گزارش برایشان
 * وضعیتِ گزارش‌شده در زمان انتشار پست مشخص بوده ثبت شده‌اند؛ پروژه‌های
 * «نامشخص» فعلاً در فهرست نیستند و نام آنها در توضیح سازنده آمده است.
 * تصویر و لینک CDN مستقیم در منبع موجود نبود؛ به‌جای عکس استوک، لینک
 * پست رسمی به‌عنوان sourceUrl ذخیره شده است.
 */
interface ReportSeed {
  name: string;
  slug: string;
  location: string;
  status: ProjectStatus;
  description: string;
  sourceUrl: string;
  buildingType?: string;
  floors?: string;
  units?: string;
  /** کاور پروژه از پست رسمی خودِ پروژه (در صورت در دسترس بودن). */
  coverImage?: string;
  /** برچسب شفافیت کاور: منبع تصویر را روشن میکند. */
  coverNote?: string;
  /** تصاویر تکمیلی گالری پروژه از پستهای رسمی. */
  gallery?: string[];
}

/**
 * برچسبهای شفافیت تصویر: منبع هر کاور را روشن میکنند.
 * تصاویر پروژههای طحان و ماکان از پستهای رسمی همان گروه دریافت شدهاند؛
 * وقتی تصویر پستِ خودِ پروژه نیست، برچسب «گالری سازنده» میخورد.
 */
const POST_COVER_NOTE = "تصویر از پست رسمی همین پروژه";
const GALLERY_COVER_NOTE = "تصویر از گالری سازنده";

const tahanSeeds: ReportSeed[] = [
  {
    name: "ساختمان ادیب ۹",
    slug: "adib-9",
    location: "شهرک غرب — ادیب ۹",
    status: STATUS.active,
    buildingType: "مسکونی",
    floors: "۴",
    units: "۴",
    description:
      "زمین ۲۲۵ مترمربع؛ ۴ طبقه؛ ۴ واحد؛ هر واحد ۱۳۵ مترمربع؛ مدت اجرا ۸ ماه — مشخصات منتشرشده در پست رسمی گروه.\n\n" +
      "این پروژه در فهرست «پروژه‌های در دست احداث» گروه معرفی شده است. وضعیت «در حال اجرا» بر اساس گزارش همان پست انتخاب شده و وضعیت فعلی پروژه تأیید نشده است.",
    sourceUrl: "https://www.instagram.com/reel/C2kY_lENBCO/",
    coverImage: "/developers/tahan/DD2T-68xCMB.jpg",
    coverNote: GALLERY_COVER_NOTE,
  },
  {
    name: "فلاحی ۳۸/۱۰",
    slug: "falahi-38-10",
    location: "قاسم‌آباد / شهرک غرب — فلاحی",
    status: STATUS.active,
    buildingType: "اسکلت فولادی",
    description:
      "اسکلت فولادی و اجرای جوشکاری بر اساس استاندارد نظام مهندسی — گزارش پست رسمی در پاییز ۲۰۲۳.\n\n" +
      "وضعیت «در حال اجرا» وضعیتِ گزارش‌شده در تاریخ انتشار پست است؛ وضعیت فعلی پروژه تأیید نشده است.",
    sourceUrl: "https://www.instagram.com/reel/CzS8FYot2Tw/",
    coverImage: "/developers/tahan/CUSaX6pDf6l.jpg",
    coverNote: GALLERY_COVER_NOTE,
  },
  {
    name: "فلاحی ۲۷",
    slug: "falahi-27",
    location: "قاسم‌آباد / شهرک غرب — فلاحی",
    status: STATUS.active,
    units: "۱۱",
    description:
      "۱۱ واحد؛ واحدهای سمت حیاط ۳ خواب و واحدهای سرعقب ۲ خواب — مشخصات منتشرشده در پست رسمی.\n\n" +
      "گزارش پست مربوط به مرحلهٔ رگه‌کردن بوده است؛ وضعیت «در حال اجرا» بر همین اساس ثبت شده و وضعیت فعلی تأیید نشده است.",
    sourceUrl: "https://www.instagram.com/reel/Czgxod5teJ_/",
    coverImage: "/developers/tahan/Czgxod5teJ_.jpg",
    coverNote: POST_COVER_NOTE,
  },
  {
    name: "پروژهٔ خیابان سنجرانی",
    slug: "sanjarani",
    location: "سنجرانی",
    status: STATUS.active,
    description:
      "گزارش اسکلت‌بندی این پروژه در ژانویهٔ ۲۰۲۵ منتشر شده؛ نوع اسکلت در منبع نامشخص است.\n\n" +
      "وضعیت «در حال اجرا» بر اساس همان گزارش ثبت شده و وضعیت فعلی پروژه تأیید نشده است.",
    sourceUrl: "https://www.instagram.com/reel/DE-cmcTRzU_/",
    coverImage: "/developers/tahan/DE-cmcTRzU_.jpg",
    coverNote: POST_COVER_NOTE,
  },
  {
    name: "واحدهای ۱۸۰ متری",
    slug: "units-180",
    location: "شهرک غرب — وکیل‌آباد",
    status: STATUS.active,
    description:
      "واحدهای ۱۸۰ مترمربعی در شهرک غرب / وکیل‌آباد؛ گزارش مرحلهٔ شیارزنی در زمان انتشار پست.\n\n" +
      "وضعیت «در حال اجرا» وضعیتِ گزارش‌شده در تاریخ انتشار است؛ وضعیت فعلی تأیید نشده است.",
    sourceUrl: "https://www.instagram.com/reel/CaFGiBgDBY_/",
    coverImage: "/developers/tahan/CaFGiBgDBY_.jpg",
    coverNote: POST_COVER_NOTE,
  },
  {
    name: "پروژهٔ بازسازی ملک",
    slug: "malk-reconstruction",
    location: "شهرک غرب",
    status: STATUS.active,
    description:
      "گزارش بازسازی یک ملک در شهرک غرب در نوامبر ۲۰۲۴ در صفحهٔ رسمی گروه منتشر شده است.\n\n" +
      "وضعیت «در حال اجرا» بر اساس همان گزارش ثبت شده و وضعیت فعلی پروژه تأیید نشده است.",
    sourceUrl: "https://www.instagram.com/reel/DCpFrabvk_s/",
    coverImage: "/developers/tahan/CaPbyE1D9Zu.jpg",
    coverNote: GALLERY_COVER_NOTE,
  },
];

const makanSeeds: ReportSeed[] = [
  {
    name: "فلاحی ۳۶",
    slug: "falahi-36",
    location: "فلاحی",
    status: STATUS.active,
    description:
      "گزارش پیشرفت ۴۰ درصدی در تاریخ ۱۴۰۳/۰۷/۱۶ و ویدئویی از روند اجرا در ۱۵۳ روز (از گودبرداری تا مرحلهٔ پلی‌استر) در صفحهٔ رسمی گروه منتشر شده است.\n\n" +
      "وضعیت «در حال اجرا» بر اساس گزارش همان پست ثبت شده؛ وضعیت فعلی پروژه تأیید نشده است.",
    sourceUrl: "https://www.instagram.com/p/DA02WIntSUR/",
    coverImage: "/developers/makan/DEH8xJ-IfSQ.jpg",
    coverNote: POST_COVER_NOTE,
  },
  {
    name: "حسابی ۲۵",
    slug: "hesabi-25",
    location: "حسابی",
    status: STATUS.active,
    description:
      "گزارش پیشرفت ۸۰ درصدی در تاریخ ۱۴۰۳/۰۵/۲۳ در صفحهٔ رسمی گروه منتشر شده و این پروژه در زمان انتشار نزدیک به تکمیل بوده است.\n\n" +
      "وضعیت «در حال اجرا» وضعیتِ گزارش‌شده در تاریخ انتشار پست است؛ وضعیت فعلی تأیید نشده است.",
    sourceUrl: "https://www.instagram.com/p/C-nWUyAthc-/",
    coverImage: "/developers/makan/C-nWUyAthc-.jpg",
    coverNote: POST_COVER_NOTE,
  },
];

function reportProjects(
  developerId: number,
  seeds: ReportSeed[],
  idBase: number,
): Project[] {
  return seeds.map((seed, index) => {
    const project: Project = {
      id: idBase + index,
      developerId,
      name: seed.name,
      slug: seed.slug,
      city: "مشهد",
      location: seed.location,
      address: `مشهد، ${seed.location}`,
      description: seed.description,
      status: seed.status,
      gallery: [],
      sourceUrl: seed.sourceUrl,
      isSample: false,
    };
    if (seed.buildingType !== undefined) project.buildingType = seed.buildingType;
    if (seed.floors !== undefined) project.floors = seed.floors;
    if (seed.units !== undefined) project.units = seed.units;
    if (seed.coverImage !== undefined) project.coverImage = seed.coverImage;
    if (seed.coverNote !== undefined) project.coverNote = seed.coverNote;
    if (seed.gallery !== undefined) project.gallery = seed.gallery;
    return project;
  });
}

const tahanProjects: Project[] = reportProjects(2, tahanSeeds, 601);
const makanProjects: Project[] = reportProjects(3, makanSeeds, 701);

/** پروژههای هیچ سازندهٔ دیگری در منابع عمومی با جزئیات کافی پیدا نشد. */
const projects: Project[] = [...malekanProjects, ...tahanProjects, ...makanProjects];

export const mockDevelopers: Developer[] = [
  {
    id: 1,
    name: "گروه ساختمانی ملکان",
    slug: "malekan-group",
    city: "مشهد",
    address: "مشهد — قاسم‌آباد (شهرک غرب)، خیابان فلاحی، فلاحی ۱۳",
    shortDescription:
      "طراحی و اجرای ساختمان از پی تا بام در مشهد؛ فونداسیون، محوطه‌سازی، طراحی نما و اخذ پروانهٔ ساخت.",
    description:
      "گروه ساختمانی ملکان در مشهد فعالیت می‌کند و خدماتی از جمله طراحی ساختمان از پی تا بام، انجام خدمات فونداسیون، محوطه‌سازی، طراحی نما، طراحی پلان پارکینگ، اخذ پروانهٔ ساخت و ساز و تهیهٔ نقشه‌های سازه و برق مکانیک را ارائه می‌دهد.\n\nاجرا پروژه‌های ساختمانی در الهیه، طراحی و اجرای پروژه‌های ساختمانی در مشهد و مشارکت ساخت و مدیریت پیمان در شهرک غرب از دیگر زمینه‌های فعالیت ثبت‌شدهٔ این گروه است.\n\nمدیریت: مهندس جعفر درویش ملک‌آباد. دفتر فروش: مشهد، قاسم‌آباد (شهرک غرب)، خیابان فلاحی، فلاحی ۱۳.",
    specialties: ["طراحی و اجرا", "فونداسیون", "محوطه‌سازی"],
    logo: "/developers/malekan/logo.jpg",
    coverImage: "/developers/malekan/cover.jpg",
    gallery: [
      "/developers/malekan/g1.jpg",
      "/developers/malekan/g2.jpg",
      "/developers/malekan/g3.jpg",
      "/developers/malekan/g4.jpg",
      "/developers/malekan/g5.jpg",
      "/developers/malekan/g6.jpg",
      "/developers/malekan/g7.jpg",
      "/developers/malekan/g8.jpg",
    ],
    contactInfo: {
      phone: "09155256181",
      phone2: "09154383746",
      instagram: "m.a.l.k.a.n",
    },
    source: { label: "۶۱۸", url: "https://618.ir/Store/6390" },
    featured: true,
    isSample: false,
    projects: projects.filter((p) => p.developerId === 1),
  },
  {
    id: 2,
    name: "گروه ساختمان‌سازی طحان",
    slug: "tahan-group",
    city: "مشهد",
    address: "مشهد — شهرک غرب، وکیل‌آباد و قاسم‌آباد (حوزهٔ فعالیت اعلام‌شده)",
    shortDescription:
      "طراحی و اجرای پروژه‌های ساختمانی در مشهد؛ مشارکت در ساخت، بازسازی ملک و دکوراسیون داخلی.",
    description:
      "گروه ساختمان‌سازی طحان یک گروه اجرایی در مشهد است که هویت و نمونه‌کارهایش را از طریق صفحهٔ رسمی اینستاگرام منتشر می‌کند. حوزهٔ اعلام‌شدهٔ فعالیت این گروه، طراحی و اجرای پروژه‌های ساختمانی از ابتدا تا انتهاست؛ مشارکت در ساخت، بازسازی ملک، دکوراسیون داخلی و جذب سرمایه‌گذار برای پروژه‌های در حال اجرا نیز بخشی از کاری است که خود گروه به آن اشاره کرده است.\n\n" +
      "تمرکز جغرافیایی اعلام‌شدهٔ طحان در مشهد، شهرک غرب، وکیل‌آباد و قاسم‌آباد است و نمونه‌کارهای منتشرشدهٔ آن — از ساختمان ادیب ۹ با مشخصات کامل زمین و واحد گرفته تا فلاحی ۲۷، فلاحی ۳۸/۱۰، واحدهای ۱۸۰ متری و پروژهٔ بازسازی ملک در شهرک غرب — همگی در همین باند جغرافیایی جای می‌گیرند. گزارشهای تصویری منظم این گروه از مراحل اجراییِ شیارزنی، اسکلت‌بندی، جوشکاری و رگه‌کردن نشان می‌دهد کار به‌صورت پروژه‌محور و با جزئیات فنی دنبال می‌شود. نام پروژه‌های «ساختمان شاهد ۲»، «فلاحی ۳۸/۱۲»، «فلاحی ۳۸/۷» و «پروژهٔ لوکس قاسم‌آباد» نیز در منابع آمده اما جزئیات و وضعیت آنها مشخص نیست و در فهرست پروژهها ثبت نشده است.\n\n" +
      "از نظر شفافیت اطلاعاتی، آنچه در منابع عمومی قابل تأیید است هویت صفحهٔ رسمی، شماره‌های تماس منتشرشده و همین پروژه‌هاست؛ سال تأسیس، نام حقوقی، شماره ثبت، نشانی دفتر و مدیران رسمی این گروه تأیید نشده‌اند. ادعای «بزرگ‌ترین گروه مشارکت در ساخت شهرک غرب» و عدد «هفت پروژه در دست احداث» ادعاهای خود گروه است و بررسی مستقل نشده است. وضعیت پروژه‌های فهرست‌شده بر اساس گزارشِ تاریخ انتشار پست‌های رسمی ثبت شده و وضعیت فعلی آنها تأیید نشده است؛ آخرین تاریخ شناسایی‌شده در منابع این گزارش، اکتبر ۲۰۲۶ است.",
    specialties: ["طراحی و اجرا", "مشارکت در ساخت", "بازسازی", "دکوراسیون داخلی"],
    coverImage: "/developers/tahan/DD2T-68xCMB.jpg",
    gallery: [
      "/developers/tahan/Czgxod5teJ_.jpg",
      "/developers/tahan/DE-cmcTRzU_.jpg",
      "/developers/tahan/CaFGiBgDBY_.jpg",
      "/developers/tahan/DDSQ-4CCY5g.jpg",
      "/developers/tahan/DD2T-68xCMB.jpg",
      "/developers/tahan/CUSaX6pDf6l.jpg",
      "/developers/tahan/CaPbyE1D9Zu.jpg",
    ],
    contactInfo: {
      phone: "09155144794",
      phone2: "09387811601",
      instagram: "tahan.building.group",
    },
    source: { label: "اینستاگرام رسمی طحان", url: "https://www.instagram.com/tahan.building.group/" },
    featured: true,
    isSample: false,
    projects: projects.filter((p) => p.developerId === 2),
  },
  {
    id: 3,
    name: "گروه مهندسی ساختمانی ماکان",
    slug: "makan-group",
    city: "مشهد",
    shortDescription:
      "ساختمان‌سازی مسکونی و آپارتمان‌سازی در مشهد؛ انتشار گزارش‌های پیشرفت پروژه‌ها.",
    description:
      "گروه مهندسی ساختمانی ماکان یک گروه ساختمانی در مشهد است که فعالیت خود را از طریق صفحهٔ رسمی اینستاگرام دنبال می‌کند و حوزهٔ اعلام‌شدهٔ آن، ساختمان‌سازی مسکونی و آپارتمان‌سازی در مشهد به‌همراه انتشار منظم گزارشهای پیشرفت پروژههاست.\n\n" +
      "رویکرد این گروه، برخلاف تبلیغات صرف، گزارش‌محور است: پیشرفت پروژهها را با درصد و تاریخ منتشر می‌کند. فلاحی ۳۶ با ۴۰ درصد پیشرفت در تاریخ ۱۴۰۳/۰۷/۱۶ و حسابی ۲۵ با ۸۰ درصد پیشرفت در تاریخ ۱۴۰۳/۰۵/۲۳ نمونههای همین رویه‌اند و ویدئوی روند اجرای فلاحی ۳۶ که رسیدن از گودبرداری تا مرحلهٔ پلی‌استر را در بازهای ۱۵۳ روزه نشان میدهد، تصویر روشنی از شیوهٔ کار پیمانکاری این گروه به دست میدهد.\n\n" +
      "پروژههای این گروه عمدتاً در محلههای فلاحی، حسابی، فاطمیه، میدان مادر و مهنه گزارش شده‌اند و پروژههایی مانند فلاحی ۸/۱۰، فلاحی ۱۹/۲، میدان مادر، فاطمیه ۱، مهنه ۲، فلاحی ۳۸/۹ و فلاحی ۳۸/۱۴ نیز در هایلایت صفحهٔ رسمی دیده میشوند اما جزئیات و وضعیت آنها تأیید نشده و در فهرست پروژهها ثبت نشده است.\n\n" +
      "از نظر شفافیت اطلاعاتی: تلفن، نشانی دفتر، نام مدیران و مشخصات ثبتی این گروه در منابع قابل تأیید پیدا نشده و فعلاً کانال رسمی اینستاگرام تنها راه ارتباطی مستند است. ادعای «بیش از یک دهه سابقه» و شعارهایی مانند «سازندهٔ بهترین‌ها» ادعای تبلیغاتی خود صفحه است. توجه: این گروه با «ماکان هومز» در کرج/فردیس متفاوت است و اطلاعات آن شرکت به این صفحه راه نمییابد. وضعیت پروژههای فهرست‌شده بر اساس گزارشِ تاریخ انتشار پست ثبت شده و وضعیت فعلی آنها تأیید نشده است؛ آخرین تاریخ شناسایی‌شده در منابع این گزارش، اکتبر ۲۰۲۶ است.",
    specialties: ["ساختمان‌سازی مسکونی", "آپارتمان‌سازی"],
    coverImage: "/developers/makan/DDFDJgpIb3J.jpg",
    gallery: [
      "/developers/makan/DEH8xJ-IfSQ.jpg",
      "/developers/makan/C-nWUyAthc-.jpg",
      "/developers/makan/DDFDJgpIb3J.jpg",
      "/developers/makan/DAQmcqXt-Fc.jpg",
      "/developers/makan/C8ro9k6tWr2.jpg",
      "/developers/makan/C9H9y3_t6F-.jpg",
    ],
    contactInfo: {
      instagram: "makan_constructionn",
    },
    source: { label: "اینستاگرام رسمی ماکان", url: "https://www.instagram.com/makan_constructionn/" },
    featured: true,
    isSample: false,
    projects: projects.filter((p) => p.developerId === 3),
  },
];

/** همهٔ شهرها برای فیلتر — از روی داده محاسبه می‌شود. */
export const mockCities: string[] = Array.from(
  new Set(mockDevelopers.map((d) => d.city)),
).sort((a, b) => a.localeCompare(b, "fa"));

/** همهٔ حوزه‌ها تخصصی برای فیلتر — از روی داده محاسبه می‌شود. */
export const mockSpecialties: string[] = Array.from(
  new Set(mockDevelopers.flatMap((d) => d.specialties)),
).sort((a, b) => a.localeCompare(b, "fa"));
