import { mockDevelopers } from "./data";
import type { Developer, Project, ProjectStatus } from "./types";

/**
 * انبارهٔ دادهٔ سازندگان — تنها منبع زنده برای لایهٔ selectors.
 *
 * در نسخهٔ نمونه، دادهٔ بستهبندیشدهٔ `data.ts` استفاده می‌شود. اگر پنل ادمین
 * رکوردی ذخیره کرده باشد (api/data/developers.json)، هنگام شروع برنامه از
 * `/api/developers.php` خوانده و جایگزین می‌شود؛ در سرورهای بدون PHP یا
 * در حالت توسعه، خواندن شکست می‌خورد و همان دادهٔ بستهبندیشده باقی می‌ماند.
 */

let developers: Developer[] = mockDevelopers;

export function currentDevelopers(): Developer[] {
  return developers;
}

/* ── نرمال‌سازی دادهٔ خام از سرور — هرگز به ساختار UI اعتماد نمی‌کنیم ── */

function str(value: unknown): string {
  if (typeof value === "string") return value;
  if (value == null || value === false) return "";
  return String(value);
}

function optionalStr(value: unknown): string | undefined {
  const result = str(value).trim();
  return result ? result : undefined;
}

function strList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string" && item.trim() !== "")
    .map((item) => item.trim());
}

function num(value: unknown): number | undefined {
  if (value === "" || value == null || typeof value === "boolean") return undefined;
  const result = Number(value);
  return Number.isFinite(result) ? result : undefined;
}

function bool(value: unknown): boolean {
  return value === true || value === 1 || value === "1" || value === "true";
}

const VALID_STATUSES: ProjectStatus[] = ["completed", "under-construction", "pre-sale"];

function normalizeMapPoint(value: unknown): { x: number; y: number } | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const point = value as Record<string, unknown>;
  const x = num(point.x);
  const y = num(point.y);
  if (x == null || y == null) return undefined;
  return { x: Math.min(100, Math.max(0, x)), y: Math.min(100, Math.max(0, y)) };
}

function normalizeProject(raw: unknown, developerId: number, index: number): Project | null {
  if (typeof raw !== "object" || raw === null) return null;
  const item = raw as Record<string, unknown>;
  const name = str(item.name).trim();
  const slug = str(item.slug).trim();
  if (!name || !slug) return null;

  const rawStatus = str(item.status);
  const status = (VALID_STATUSES as string[]).includes(rawStatus)
    ? (rawStatus as ProjectStatus)
    : "under-construction";

  return {
    id: num(item.id) ?? 10000 + index,
    developerId,
    name,
    slug,
    coverImage: optionalStr(item.coverImage),
    coverNote: optionalStr(item.coverNote),
    gallery: strList(item.gallery),
    city: str(item.city).trim(),
    location: optionalStr(item.location),
    address: str(item.address).trim(),
    description: str(item.description),
    status,
    buildingType: optionalStr(item.buildingType),
    floors: optionalStr(item.floors),
    units: optionalStr(item.units),
    area: optionalStr(item.area),
    startDate: optionalStr(item.startDate),
    estimatedCompletionDate: optionalStr(item.estimatedCompletionDate),
    completionDate: optionalStr(item.completionDate),
    mapPoint: normalizeMapPoint(item.mapPoint),
    isSample: bool(item.isSample),
  };
}

function normalizeDeveloper(raw: unknown, index: number): Developer | null {
  if (typeof raw !== "object" || raw === null) return null;
  const item = raw as Record<string, unknown>;
  const name = str(item.name).trim();
  const slug = str(item.slug).trim();
  if (!name || !slug) return null;

  const id = num(item.id) ?? index + 1;
  const rawContact =
    typeof item.contactInfo === "object" && item.contactInfo !== null
      ? (item.contactInfo as Record<string, unknown>)
      : {};
  const rawSource =
    typeof item.source === "object" && item.source !== null
      ? (item.source as Record<string, unknown>)
      : null;
  const sourceLabel = rawSource ? optionalStr(rawSource.label) : undefined;
  const sourceUrl = rawSource ? optionalStr(rawSource.url) : undefined;

  return {
    id,
    name,
    slug,
    logo: optionalStr(item.logo),
    coverImage: optionalStr(item.coverImage),
    city: str(item.city).trim(),
    address: optionalStr(item.address),
    foundedYear: num(item.foundedYear),
    description: str(item.description),
    shortDescription: str(item.shortDescription),
    specialties: strList(item.specialties),
    gallery: strList(item.gallery),
    contactInfo: {
      phone: optionalStr(rawContact.phone),
      phone2: optionalStr(rawContact.phone2),
      telegram: optionalStr(rawContact.telegram),
      instagram: optionalStr(rawContact.instagram),
      website: optionalStr(rawContact.website),
    },
    source:
      sourceLabel && sourceUrl ? { label: sourceLabel, url: sourceUrl } : undefined,
    featured: bool(item.featured),
    isSample: bool(item.isSample),
    projects: Array.isArray(item.projects)
      ? item.projects
          .map((project, projectIndex) => normalizeProject(project, id, projectIndex))
          .filter((project): project is Project => project !== null)
      : [],
  };
}

/* ── بارگذاری دادهٔ زنده ── */

/**
 * خواندن دادهٔ ذخیره‌شده در پنل ادمین.
 * @returns true اگر دادهٔ سرور جایگزین دادهٔ بستهبندیشده شده باشد.
 */
export async function initDevelopersData(timeoutMs = 3000): Promise<boolean> {
  if (typeof window === "undefined" || typeof fetch !== "function") return false;
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    const response = await fetch("/api/developers.php", {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (!response.ok) return false;

    const payload: unknown = await response.json();
    const list = Array.isArray(payload)
      ? payload
      : typeof payload === "object" && payload !== null
        ? (payload as { developers?: unknown }).developers
        : undefined;
    if (!Array.isArray(list)) return false;

    const normalized = list
      .map((item, index) => normalizeDeveloper(item, index))
      .filter((item): item is Developer => item !== null);
    // پاسخ پر از رکورد نامعتبر یعنی ساختار درست نیست — دادهٔ بستهبندیشده می‌ماند.
    if (list.length > 0 && normalized.length === 0) return false;

    developers = normalized;
    return true;
  } catch {
    // بدون PHP (پیش‌نمایش/توسعه) یا خطای شبکه — دادهٔ بستهبندیشده معتبر است.
    return false;
  }
}
