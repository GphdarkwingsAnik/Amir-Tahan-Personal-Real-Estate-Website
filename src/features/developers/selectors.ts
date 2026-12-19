import { mockDevelopers } from "./data";
import { currentDevelopers } from "./store";
import type {
  Developer,
  DeveloperStats,
  Project,
  ProjectStatus,
  ProjectWithDeveloper,
} from "./types";

/**
 * لایهٔ دسترسی به داده — تنها نقطهٔ اتصال UI به منبع اطلاعات.
 * در نسخهٔ نمونه از Mock استفاده می‌شود؛ اگر پنل ادمین رکوردی ذخیره کرده باشد
 * store همان را برمی‌گرداند. برای اتصال به API یا CMS کافی است پیادهسازی
 * این توابع تغییر کند و هیچ کامپوننتی نیاز به ویرایش نداشته باشد.
 */

export function getDevelopers(): Developer[] {
  return currentDevelopers();
}

export function getDeveloperBySlug(slug: string): Developer | undefined {
  return currentDevelopers().find((item) => item.slug === slug);
}

export function getProjectBySlug(slug: string): ProjectWithDeveloper | undefined {
  for (const developer of currentDevelopers()) {
    const project = developer.projects.find((item) => item.slug === slug);
    if (project) return { project, developer };
  }
  return undefined;
}

/** آمار پروژه‌ها همیشه از روی پروژه‌های ثبت‌شده محاسبه می‌شود؛ هیچ عدد دستی ذخیره نمی‌شود. */
export function developerStats(developer: Developer): DeveloperStats {
  const count = (status: ProjectStatus) =>
    developer.projects.filter((item) => item.status === status).length;
  return {
    total: developer.projects.length,
    completed: count("completed"),
    underConstruction: count("under-construction"),
    preSale: count("pre-sale"),
  };
}

export function featuredDevelopers(): Developer[] {
  return currentDevelopers()
    .filter((item) => item.featured)
    .slice(0, 3);
}

export interface DirectoryStats {
  developers: number;
  projects: number;
  specialties: number;
}

/** آمار سراسری فهرست سازندگان — همیشه از روی دادهٔ ثبت‌شده محاسبه می‌شود. */
export function directoryStats(): DirectoryStats {
  const developers = currentDevelopers();
  const specialties = new Set(developers.flatMap((item) => item.specialties));
  return {
    developers: developers.length,
    projects: developers.reduce((total, item) => total + item.projects.length, 0),
    specialties: specialties.size,
  };
}

export function developerCities(): string[] {
  return Array.from(new Set(getDevelopers().map((item) => item.city)))
    .filter((item) => item !== "")
    .sort((a, b) => a.localeCompare(b, "fa"));
}

export function developerSpecialties(): string[] {
  return Array.from(new Set(getDevelopers().flatMap((item) => item.specialties))).sort((a, b) =>
    a.localeCompare(b, "fa"),
  );
}

export interface DeveloperQuery {
  q: string;
  city: string;
  specialty: string;
}

/** جستجو و فیلتر سمت کاربر — بدون هیچ درخواست شبکه. */
export function filterDevelopers(query: DeveloperQuery): Developer[] {
  const q = query.q.trim().toLocaleLowerCase("fa");
  return mockDevelopers.filter((developer) => {
    if (query.city && developer.city !== query.city) return false;
    if (query.specialty && !developer.specialties.includes(query.specialty)) return false;
    if (!q) return true;
    const haystack = [
      developer.name,
      developer.city,
      developer.shortDescription,
      ...developer.specialties,
    ]
      .join(" ")
      .toLocaleLowerCase("fa");
    return haystack.includes(q);
  });
}

export function hasActiveFilter(query: DeveloperQuery): boolean {
  return query.q.trim() !== "" || query.city !== "" || query.specialty !== "";
}

/** حداکثر ۳ پروژهٔ مرتبط با همان سازنده (جز پروژهٔ جاری). */
export function relatedProjects(
  developer: Developer,
  excludeSlug?: string,
  limit = 3,
): Project[] {
  return developer.projects
    .filter((item) => item.slug !== excludeSlug)
    .slice(0, limit);
}

/** گروهبندی پروژه‌های یک سازنده بر اساس وضعیت، با ترتیب نمایش ثابت. */
export function groupProjectsByStatus(projects: Project[]): Record<ProjectStatus, Project[]> {
  const grouped: Record<ProjectStatus, Project[]> = {
    completed: [],
    "under-construction": [],
    "pre-sale": [],
  };
  for (const project of projects) grouped[project.status].push(project);
  return grouped;
}

/** پروژه‌هایی که روی نقشهٔ نمایشی پین دارند. */
export function projectsWithMapPoint(projects: Project[]): Project[] {
  return projects.filter((item) => item.mapPoint);
}
