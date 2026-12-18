import type { Developer, Project, ProjectStatus } from "./types";

/**
 * دادهٔ واقعی بخش سازندگان — منبع: صفحات عمومی «۶۱۸» (618.ir)
 * و تصویر «پروژه‌های فعال در ملکان» که از سوی کاربر ارائه شده است.
 *
 * قاعدهٔ پروژه: فقط اطلاعات منتشرشدهٔ عمومی در این فایل ثبت شده است؛
 * هیچ قیمت، آمار، زمانبندی یا مشخصات فنی بدون منبع اضافه نشده است.
 * فیلدهای اختیاریِ بدون منبع (سال تأسیس، طبقات، زیربنا و…) خالی می‌مانند
 * و رابط کاربری برای آنها حالت «در حال تکمیل» نشان می‌دهد.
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
  "جزئیات فنی، زمانبندی و تصاویر اختصاصی پروژه پس از دریافت اطلاعات تأییدشده از خود سازنده به این صفحه اضافه می‌شود.";

const malekanProjects: Project[] = malekanSeeds.map((seed, index) => ({
  id: 501 + index,
  developerId: 1,
  name: seed.name,
  slug: seed.slug,
  gallery: [],
  city: "مشهد",
  location: seed.location,
  address: `مشهد — ${seed.name}`,
  description: MALEKAN_PROJECT_NOTE,
  status: STATUS.active,
  mapPoint: { x: seed.x, y: seed.y },
  isSample: false,
}));

/** پروژههای هیچ سازندهٔ دیگری در منابع عمومی با جزئیات کافی پیدا نشد. */
const projects: Project[] = [...malekanProjects];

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
    name: "گروه ساختمانی سانت‌سازه",
    slug: "santsazeh-group",
    city: "مشهد",
    address: "مشهد — الهیه",
    shortDescription:
      "تیم طراحی و اجرا با بیش از ۱۰ سال سابقه در امور ساختمانی مشهد.",
    description:
      "گروه ساختمانی سانت‌سازه با بیش از ۱۰ سال سابقه و تخصص در امور ساختمانی در مشهد فعالیت می‌کند و به‌گفتهٔ این گروه، آرامش خیال مشتری در امور ساختمانی از اولویت‌های تیم طراحی و اجرای سانت‌سازه است.\n\nتصاویر نمونهٔ منتشرشده از سوی این گروه تنها بخشی از پروژه‌های مختلف آنها است که به‌گفتهٔ خودشان گویای سلیقه، دقت و تخصص این تیم است.\n\nمدیریت: مهندس حمید فلفلی.",
    specialties: ["طراحی و اجرا"],
    logo: "/developers/santsazeh/logo.jpg",
    coverImage: "/developers/santsazeh/cover.jpg",
    gallery: [
      "/developers/santsazeh/g1.jpg",
      "/developers/santsazeh/g2.jpg",
      "/developers/santsazeh/g3.jpg",
      "/developers/santsazeh/g4.jpg",
    ],
    contactInfo: {
      phone: "09155322921",
      phone2: "09154410131",
      instagram: "santsazeh.group",
    },
    source: { label: "۶۱۸", url: "https://618.ir/Store/1277" },
    featured: true,
    isSample: false,
    projects: projects.filter((p) => p.developerId === 2),
  },
  {
    id: 3,
    name: "گروه ساختمانی بارانا",
    slug: "barana-group",
    city: "مشهد",
    address: "مشهد — بلوار ملک‌آباد، نبش گویا ۱",
    shortDescription:
      "اجرای صفر تا صد بازسازی و دکوراسیون فروشگاه، تخریب و نوسازی ساختمان در مشهد.",
    description:
      "گروه ساختمانی بارانا در مشهد اجرای صفر تا صد بازسازی و دکوراسیون فروشگاه را با رزومهٔ کاری و طراحی متناسب با سلیقهٔ کارفرما ارائه می‌دهد.\n\nتخریب و نوسازی ساختمان، گچکاری و کناف، پنجره و شیشهٔ دوجداره، درب ضدسرقت، کابینت و سازه‌های چوبی، انواع رنگ‌های ساختمانی، کاغذ دیواری و پتینه، آینه‌کاری، لوله‌کشی فاضلاب و گاز، گرمایش و کفسازی، ایزوگام و اجرای کاشی و سرامیک از دیگر خدمات اعلام‌شدهٔ این گروه است.\n\nاجرای پروژه‌ها با ضمانت کتبی اعلام شده است. مدیریت: رضا سرابندی، علی طاهری و خانم کاظمی.",
    specialties: ["بازسازی", "دکوراسیون داخلی", "تأسیسات"],
    logo: "/developers/barana/logo.jpg",
    coverImage: "/developers/barana/cover.jpg",
    gallery: [
      "/developers/barana/g1.jpg",
      "/developers/barana/g2.jpg",
      "/developers/barana/g3.jpg",
      "/developers/barana/g4.jpg",
      "/developers/barana/g5.jpg",
    ],
    contactInfo: {
      phone: "09158000117",
      phone2: "09151084559",
    },
    source: { label: "۶۱۸", url: "https://618.ir/Store/5188" },
    featured: true,
    isSample: false,
    projects: projects.filter((p) => p.developerId === 3),
  },
  {
    id: 4,
    name: "گروه ساختمانی صفی",
    slug: "saffi-group",
    city: "مشهد",
    address: "مشهد — کوهسنگی، کوهسنگی ۱۸",
    shortDescription:
      "طراحی ساختمان از پی تا بام، فونداسیون و اخذ پروانهٔ ساخت در مشهد.",
    description:
      "گروه ساختمانی صفی در مشهد خدماتی از جمله طراحی ساختمان از پی تا بام، انجام خدمات فونداسیون، محوطه‌سازی، طراحی نما، طراحی پلان پارکینگ، اخذ پروانهٔ ساخت و ساز و تهیهٔ نقشه‌های سازه و برق مکانیک را ارائه می‌دهد.\n\nمدیریت: مهندس مهرشاد صفی.",
    specialties: ["طراحی و اجرا", "فونداسیون", "اخذ پروانه"],
    logo: "/developers/saffi/logo.jpg",
    coverImage: "/developers/saffi/cover.jpg",
    gallery: [
      "/developers/saffi/g1.jpg",
      "/developers/saffi/g2.jpg",
      "/developers/saffi/g3.jpg",
      "/developers/saffi/g4.jpg",
      "/developers/saffi/g5.jpg",
    ],
    contactInfo: {
      phone: "09154050936",
    },
    source: { label: "۶۱۸", url: "https://618.ir/Store/6121" },
    featured: false,
    isSample: false,
    projects: projects.filter((p) => p.developerId === 4),
  },
  {
    id: 5,
    name: "گروه پیمانکاری ساختمانی لشگری",
    slug: "lashgari-group",
    city: "قزوین",
    address: "قزوین — ضیاءآباد، خیابان امام، کوچهٔ شهید حسن سعیدی",
    shortDescription:
      "اجرای اسکلت و سقف، فونداسیون و جوشکاری اسکلت در قزوین.",
    description:
      "گروه پیمانکاری ساختمانی لشگری در قزوین فعالیت می‌کند و خدماتی شامل کارشناسی ساختمان، جوشکاری اسکلت و سقف، تولید تیرچهٔ بتنی، پیمانکاری با شاسی ویبره‌خور، اجرای اسکلت و سقف، اجرای فونداسیون و جوشکاری اسکلت را ارائه می‌دهد.\n\nمدیریت: آقای جعفر لشگری.",
    specialties: ["پیمانکاری", "اسکلت و سقف", "فونداسیون"],
    logo: "/developers/lashgari/logo.jpg",
    coverImage: "/developers/lashgari/cover.jpg",
    gallery: [
      "/developers/lashgari/g1.jpg",
      "/developers/lashgari/g2.jpg",
      "/developers/lashgari/g3.jpg",
      "/developers/lashgari/g4.jpg",
    ],
    contactInfo: {
      phone: "09124822889",
      phone2: "09128818816",
      instagram: "jafarlashgari97",
    },
    source: { label: "۶۱۸", url: "https://618.ir/Store/6478" },
    featured: false,
    isSample: false,
    projects: projects.filter((p) => p.developerId === 5),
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
