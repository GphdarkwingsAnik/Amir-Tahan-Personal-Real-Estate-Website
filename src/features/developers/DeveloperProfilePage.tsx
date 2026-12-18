import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { toFa } from "@/config/site";
import { trackEvent } from "@/lib/track";
import { DEVELOPERS_PATH, developerHref, sectionHref } from "@/utils/routes";
import { Breadcrumbs } from "./Breadcrumbs";
import { ContactCTA } from "./ContactCTA";
import { CoverArt, Monogram } from "./CoverArt";
import { DevelopersMap } from "./DevelopersMap";
import { NotFound } from "./NotFound";
import { ProjectCard } from "./ProjectCard";
import {
  developerStats,
  getDeveloperBySlug,
  groupProjectsByStatus,
  projectsWithMapPoint,
} from "./selectors";
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_ORDER, type ProjectStatus } from "./types";
import { usePageMeta } from "./usePageMeta";

const EASE = [0.22, 1, 0.36, 1] as const;

export function DeveloperProfilePage({ slug }: { slug: string }) {
  const reduce = useReducedMotion();
  const developer = getDeveloperBySlug(slug);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const stats = useMemo(
    () => (developer ? developerStats(developer) : null),
    [developer],
  );
  const mapProjects = useMemo(
    () => (developer ? projectsWithMapPoint(developer.projects) : []),
    [developer],
  );
  const grouped = useMemo(
    () => (developer ? groupProjectsByStatus(developer.projects) : null),
    [developer],
  );

  usePageMeta({
    title: developer
      ? `${developer.name} — سازنده در ${developer.city} | امیر طهان`
      : "پروفایل سازنده پیدا نشد | امیر طهان",
    description: developer
      ? `${developer.name}؛ ${developer.shortDescription} سوابق و فهرست پروژه‌های ${developer.city}.`
      : "پروفایل سازندهٔ درخواستی وجود ندارد.",
    path: developerHref(slug),
    noIndex: !developer,
  });

  useEffect(() => {
    if (!developer) return;
    trackEvent("developer_profile_open", { slug: developer.slug, placement: "page" });
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [developer]);

  if (!developer || !stats || !grouped) {
    return <NotFound kind="developer" slug={slug} />;
  }

  const contactItems = [
    developer.contactInfo.phone
      ? { label: "تلفن", value: developer.contactInfo.phone, href: `tel:${developer.contactInfo.phone}` }
      : null,
    developer.contactInfo.phone2
      ? { label: "تلفن ۲", value: developer.contactInfo.phone2, href: `tel:${developer.contactInfo.phone2}` }
      : null,
    developer.contactInfo.telegram
      ? {
          label: "تلگرام",
          value: developer.contactInfo.telegram,
          href: developer.contactInfo.telegram.startsWith("http")
            ? developer.contactInfo.telegram
            : `https://t.me/${developer.contactInfo.telegram.replace(/^@/, "")}`,
        }
      : null,
    developer.contactInfo.instagram
      ? {
          label: "اینستاگرام",
          value: developer.contactInfo.instagram,
          href: `https://instagram.com/${developer.contactInfo.instagram.replace(/^@/, "")}`,
        }
      : null,
    developer.contactInfo.website
      ? { label: "وب‌سایت", value: developer.contactInfo.website, href: developer.contactInfo.website }
      : null,
  ].filter(Boolean) as { label: string; value: string; href: string }[];

  return (
    <div className="min-h-screen bg-navy-950">
      <Header />

      <main>
        {/* ── هدر تصویری سازنده ── */}
        <section className="relative isolate overflow-hidden pt-[calc(var(--header-h)+30px)] pb-8">
          <div
            aria-hidden
            className="absolute inset-0 -z-20 bg-[linear-gradient(165deg,#0E1A31_0%,#101D38_45%,#0B1220_100%)]"
          />
          <div aria-hidden className="grain absolute inset-0 -z-10" />

          <div className="shell">
            <Breadcrumbs
              items={[
                { label: "خانه", href: "/" },
                { label: "سازندگان", href: DEVELOPERS_PATH },
                { label: developer.name },
              ]}
            />

            <div className="mt-5 overflow-hidden rounded-[26px] border border-white/[0.09]">
              {developer.coverImage ? (
                <img
                  src={developer.coverImage}
                  alt={`کاور ${developer.name}`}
                  className="h-44 w-full object-cover sm:h-56"
                />
              ) : (
                <CoverArt seed={developer.slug} className="h-44 w-full sm:h-56" label="تصویر نمایشی" />
              )}
            </div>

            <motion.div
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.08 }}
              className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_auto]"
            >
              <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                {developer.logo ? (
                  <img
                    src={developer.logo}
                    alt={`لوگوی ${developer.name}`}
                    className="h-14 w-14 shrink-0 rounded-2xl border border-white/10 object-cover sm:h-16 sm:w-16"
                  />
                ) : (
                  <Monogram
                    name={developer.name}
                    className="h-14 w-14 shrink-0 rounded-2xl text-[22px] sm:h-16 sm:w-16 sm:text-[24px]"
                  />
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {developer.isSample && (
                      <span className="rounded-full border border-white/20 bg-white/[0.05] px-2.5 py-1 text-[10px] font-bold text-mist-300">
                        نمونه
                      </span>
                    )}
                    {developer.featured && (
                      <span className="rounded-full border border-gold-500/40 bg-gold-500/[0.08] px-2.5 py-1 text-[10px] font-bold text-gold-300">
                        منتخب
                      </span>
                    )}
                  </div>
                  <h1 className="mt-2 text-[21px] leading-[1.45] font-black text-white sm:text-[27px] lg:text-[30px]">
                    {developer.name}
                  </h1>
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-mist-400">
                    <span>{developer.city}</span>
                    {developer.foundedYear && (
                      <>
                        <span aria-hidden className="text-mist-600">·</span>
                        <span>سال شروع فعالیت: {toFa(developer.foundedYear)}</span>
                      </>
                    )}
                    {developer.address && (
                      <>
                        <span aria-hidden className="text-mist-600">·</span>
                        <span>{developer.address}</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                <a href={DEVELOPERS_PATH} className="btn btn-navy px-4 text-[13px]">
                  بازگشت به فهرست
                </a>
                <a
                  href={sectionHref("contact")}
                  onClick={() => trackEvent("cta_developers", { placement: "profile-head", slug: developer.slug })}
                  className="btn btn-gold px-4 text-[13px]"
                >
                  درخواست مشاوره
                </a>
              </div>
            </motion.div>

            {developer.specialties.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {developer.specialties.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-gold-500/30 bg-gold-500/[0.07] px-3 py-1.5 text-[11.5px] font-medium text-gold-300"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* ── معرفی، تاریخچه و آمار ── */}
        <section aria-labelledby="developer-about-title" className="py-8 sm:py-10">
          <div className="shell grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="rounded-[22px] border border-white/[0.09] bg-[linear-gradient(160deg,rgba(16,29,56,0.7),rgba(11,18,32,0.94))] p-5 sm:p-6">
              <span className="eyebrow text-gold-500">OVERVIEW</span>
              <h2
                id="developer-about-title"
                className="mt-2 text-[18px] leading-[1.5] font-black text-white sm:text-[22px]"
              >
                معرفی و تاریخچهٔ فعالیت
              </h2>
              <div className="mt-4 space-y-4">
                {developer.description.split("\n\n").map((paragraph, index) => (
                  <p key={index} className="text-[13px] leading-[2.2] text-mist-300">
                    {paragraph}
                  </p>
                ))}
              </div>

              {developer.source && (
                <p className="mt-5 text-[11.5px] leading-[2] text-mist-500">
                  منبع اطلاعات:{" "}
                  <a
                    href={developer.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gold-400 transition-colors hover:text-gold-300"
                  >
                    {developer.source.label}
                  </a>
                </p>
              )}

              {contactItems.length > 0 && (
                <div className="mt-6 border-t border-white/[0.07] pt-5">
                  <h3 className="text-[13.5px] font-bold text-white">اطلاعات تماس سازنده</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {contactItems.map((item) => (
                      <li key={item.label}>
                        <a
                          href={item.href}
                          target={item.href.startsWith("http") ? "_blank" : undefined}
                          rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 py-2 text-[12px] text-mist-300 transition-colors hover:border-gold-500/40 hover:text-white"
                        >
                          <span className="text-[10.5px] text-mist-500">{item.label}</span>
                          <span dir="auto">{item.value}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <aside className="rounded-[22px] border border-white/[0.09] bg-navy-900/70 p-5">
              <h2 className="text-[13.5px] font-bold text-white">آمار پروژه‌ها</h2>
              <p className="mt-1 text-[10.5px] leading-[1.9] text-mist-500">
                به‌صورت خودکار از پروژه‌های ثبت‌شده محاسبه می‌شود.
              </p>
              <ul className="mt-4 space-y-2.5">
                {[
                  { label: "کل پروژه‌ها", value: stats.total, tone: "text-white" },
                  { label: PROJECT_STATUS_LABELS.completed, value: stats.completed, tone: "text-success" },
                  {
                    label: PROJECT_STATUS_LABELS["under-construction"],
                    value: stats.underConstruction,
                    tone: "text-gold-300",
                  },
                  { label: PROJECT_STATUS_LABELS["pre-sale"], value: stats.preSale, tone: "text-info" },
                ].map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"
                  >
                    <span className="text-[12px] text-mist-300">{item.label}</span>
                    <span className={`font-display text-[16px] font-bold ${item.tone}`}>
                      {toFa(item.value)}
                    </span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </section>

        {/* ── نقشهٔ پروژه‌های سازنده ── */}
        {mapProjects.length > 0 && (
          <section aria-labelledby="developer-map-title" className="py-6 sm:py-8">
            <div className="shell">
              <div className="mb-4">
                <span className="eyebrow text-gold-500">MAP</span>
                <h2
                  id="developer-map-title"
                  className="mt-2 text-[18px] leading-[1.5] font-black text-white sm:text-[22px]"
                >
                  موقعیت پروژه‌ها روی نقشهٔ نمایشی
                </h2>
                <p className="mt-2 max-w-2xl text-[12.5px] leading-[2] text-mist-400">
                  برای دیدن جزئیات هر پروژه، روی پین آن بزنید.
                </p>
              </div>
              <DevelopersMap
                items={mapProjects.map((project) => ({
                  project,
                  developerName: developer.name,
                }))}
                selectedId={selectedId ?? undefined}
                onSelect={(id) => setSelectedId((current) => (current === id ? null : id))}
                title={`پروژه‌های ${developer.name}`}
              />
            </div>
          </section>
        )}

        {/* ── پروژه‌های سازنده به تفکیک وضعیت ── */}
        <section aria-labelledby="developer-projects-title" className="py-8 sm:py-10">
          <div className="shell">
            <span className="eyebrow text-gold-500">PROJECTS</span>
            <h2
              id="developer-projects-title"
              className="mt-2 text-[18px] leading-[1.5] font-black text-white sm:text-[22px]"
            >
              پروژه‌های این سازنده
            </h2>

            {developer.projects.length === 0 ? (
              <p className="mt-5 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center text-[13px] text-mist-400">
                هنوز پروژه‌ای برای این سازنده ثبت نشده است.
              </p>
            ) : (
              <div className="mt-6 space-y-9">
                {PROJECT_STATUS_ORDER.map((status: ProjectStatus) => {
                  const list = grouped[status];
                  if (list.length === 0) return null;
                  return (
                    <div key={status}>
                      <div className="flex items-center gap-3">
                        <h3 className="text-[15px] font-bold text-white">
                          پروژه‌های {PROJECT_STATUS_LABELS[status]}
                        </h3>
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10.5px] text-mist-400">
                          {toFa(list.length)}
                        </span>
                        <span className="hairline hidden flex-1 sm:block" />
                      </div>
                      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {list.map((project, index) => (
                          <ProjectCard
                            key={project.id}
                            project={project}
                            developerName={developer.name}
                            index={index}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ── گالری اختیاری ── */}
        {developer.gallery.length > 0 && (
          <section aria-labelledby="developer-gallery-title" className="py-6 sm:py-8">
            <div className="shell">
              <h2
                id="developer-gallery-title"
                className="text-[18px] leading-[1.5] font-black text-white sm:text-[22px]"
              >
                گالری تصاویر
              </h2>
              <ul className="scroll-brand mt-4 flex gap-4 overflow-x-auto pb-3">
                {developer.gallery.map((src, index) => (
                  <li key={`${src}-${index}`} className="w-64 shrink-0 sm:w-72">
                    <img
                      src={src}
                      alt={`تصویر ${index + 1} از ${developer.name}`}
                      loading="lazy"
                      decoding="async"
                      className="h-44 w-full rounded-2xl border border-white/10 object-cover"
                    />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <ContactCTA
          title={`دربارهٔ ${developer.name} سؤالی دارید؟`}
          text="سوابق پروژه‌ها، شرایط قرارداد و وضعیت پروژه‌های در حال اجرا را می‌توانیم با هم مرور کنید."
        />
      </main>

      <Footer />
    </div>
  );
}
