/** وضعیت پروژه در بخش سازندگان. */
export type ProjectStatus = "completed" | "under-construction" | "pre-sale";

/** مختصات نمایشی پین روی نقشهٔ برداری (درصد، ۰ تا ۱۰۰). مکان واقعی نیست. */
export interface MapPoint {
  x: number;
  y: number;
}

export interface DeveloperContact {
  phone?: string;
  /** شمارهٔ تماس دوم — در صورت انتشار عمومی توسط خود سازنده. */
  phone2?: string;
  telegram?: string;
  instagram?: string;
  website?: string;
}

/** منبع عمومی اطلاعات ثبت‌شده دربارهٔ سازنده. */
export interface SourceRef {
  label: string;
  url: string;
}

export interface Project {
  id: number;
  developerId: number;
  name: string;
  slug: string;
  /** در صورت خالی بودن، از تصویر جایگزین استفاده می‌شود. */
  coverImage?: string;
  /**
   * برچسب شفافیت روی کاور: وقتی تصویر از گالری عمومی سازنده آمده و نمی‌توان
   * انتساب قطعی به همین پروژه را ادعا کرد، باید نمایش داده شود.
   */
  coverNote?: string;
  gallery: string[];
  city: string;
  location?: string;
  address: string;
  description: string;
  status: ProjectStatus;
  buildingType?: string;
  floors?: string;
  units?: string;
  area?: string;
  startDate?: string;
  estimatedCompletionDate?: string;
  completionDate?: string;
  /** جایگاه پین روی نقشهٔ نمایشی. */
  mapPoint?: MapPoint;
  /**
   * لینک منبع (پست رسمی سازنده) که انتساب و جزئیات این پروژه را تأیید می‌کند.
   * برای پروژه‌های بدون منبع تصویری، راه اصلی راستی‌آزمایی ادعاها همین لینک است.
   */
  sourceUrl?: string;
  /** رکوردهای نمونه باید همیشه با برچسب «نمونه» دیده شوند. */
  isSample: boolean;
}

export interface Developer {
  id: number;
  name: string;
  slug: string;
  logo?: string;
  coverImage?: string;
  city: string;
  address?: string;
  foundedYear?: number;
  description: string;
  shortDescription: string;
  specialties: string[];
  /** گالری تصاویر سازنده. */
  gallery: string[];
  contactInfo: DeveloperContact;
  /** منبع عمومی اطلاعات این رکورد (در صورت وجود). */
  source?: SourceRef;
  featured: boolean;
  isSample: boolean;
  projects: Project[];
}

export interface ProjectWithDeveloper {
  project: Project;
  developer: Developer;
}

/** آمار محاسبه‌شده از روی پروژه‌های ثبت‌شده — هیچ عدد دستی ذخیره نمی‌شود. */
export interface DeveloperStats {
  total: number;
  completed: number;
  underConstruction: number;
  preSale: number;
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  completed: "تکمیل‌شده",
  "under-construction": "در حال اجرا",
  "pre-sale": "پیش‌فروش",
};

export const PROJECT_STATUS_ORDER: readonly ProjectStatus[] = [
  "under-construction",
  "completed",
  "pre-sale",
];
