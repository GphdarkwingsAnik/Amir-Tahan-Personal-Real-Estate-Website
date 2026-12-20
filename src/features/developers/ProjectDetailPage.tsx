import { useEffect, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { toFa } from "@/config/site";
import { trackEvent } from "@/lib/track";
import { DEVELOPERS_PATH, developerHref, projectHref, sectionHref } from "@/utils/routes";
import { Breadcrumbs } from "./Breadcrumbs";
import { ContactCTA } from "./ContactCTA";
import { CoverArt, Monogram } from "./CoverArt";
import { DevelopersMap } from "./DevelopersMap";
import { NotFound } from "./NotFound";
import { ProjectCard } from "./ProjectCard";
import { StatusBadge } from "./StatusBadge";
import { getProjectBySlug, relatedProjects } from "./selectors";
import { PROJECT_STATUS_LABELS, type ProjectStatus } from "./types";
import { usePageMeta } from "./usePageMeta";

const EASE = [0.22, 1, 0.36, 1] as const;

const TIMELINE: { key: ProjectStatus; label: string }[] = [
  { key: "pre-sale", label: "پیش‌فروش" },
  { key: "under-construction", label: "در حال اجرا" },
  { key: "completed", label: "تکمیل‌شده" },
];

export function ProjectDetailPage({ slug }: { slug: string }) {
  const reduce = useReducedMotion();
  const found = getProjectBySlug(slug);
  const project = found?.project;
  const developer = found?.developer;

  usePageMeta({
    title: project ? `${project.name} — ${PROJECT_STATUS_LABELS[project.status]} | امیر طهان` : "پروژه پیدا نشد | امیر طهان",
    description: project
      ? `${project.name}؛ ${PROJECT_STATUS_LABELS[project.status]}، ${project.address}. مشخصات فنی و معرفی پروژه.`
      : "پروژهٔ درخواستی وجود ندارد.",
    path: projectHref(slug),
    noIndex: !project,
  });

  useEffect(() => {
    if (!project) return;
    trackEvent("project_open", { slug: project.slug, placement: "page" });
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [project]);

  const others = useMemo(
    () => (project && developer ? relatedProjects(developer, project.slug, 3) : []),
    [project, developer],
  );

  if (!project || !developer) {
    return <NotFound kind="project" slug={slug} />;
  }

  const specs: { label: string; value?: string }[] = [
    { label: "نوع بنا", value: project.buildingType },
    { label: "تعداد طبقات", value: project.floors },
    { label: "تعداد واحدها", value: project.units },
    { label: "زیربنا", value: project.area },
    { label: "تاریخ شروع", value: project.startDate },
    { label: "تحویل پیش‌بینی‌شده", value: project.estimatedCompletionDate },
    { label: "تاریخ تکمیل", value: project.completionDate },
  ].filter((item) => item.value) as { label: string; value: string }[];

  const timelineIndex = TIMELINE.findIndex((item) => item.key === project.status);

  return (
    <div className="min-h-screen bg-navy-950">
      <Header />

      <main>
        {/* ── هدر پروژه ── */}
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
                { label: developer.name, href: developerHref(developer.slug) },
                { label: project.name },
              ]}
            />

            <div className="mt-5 overflow-hidden rounded-[26px] border border-white/[0.09]">
              {project.coverImage ? (
                <div className="relative">
                  <img
                    src={project.coverImage}
                    alt={`کاور پروژهٔ ${project.name}`}
                    className="h-52 w-full object-cover sm:h-72"
                  />
                  {project.coverNote && (
                    <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-navy-950/85 px-3 py-1 text-[10.5px] font-bold text-mist-200 backdrop-blur">
                      {project.coverNote}
                    </span>
                  )}
                </div>
              ) : (
                <CoverArt seed={project.slug} className="h-52 w-full sm:h-72" label="تصویر نمایشی" />
              )}
            </div>

            <motion.div
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.08 }}
              className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_auto]"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={project.status} />
                  {project.isSample && (
                    <span className="rounded-full border border-white/20 bg-white/[0.05] px-2.5 py-1 text-[10px] font-bold text-mist-300">
                      نمونه
                    </span>
                  )}
                </div>
                <h1 className="mt-3 text-[22px] leading-[1.45] font-black text-white sm:text-[30px]">
                  {project.name}
                </h1>
                <p className="mt-2 text-[12.5px] leading-[2] text-mist-400">
                  {project.address}
                </p>

                <a
                  href={developerHref(developer.slug)}
                  onClick={() =>
                    trackEvent("developer_profile_open", { slug: developer.slug, placement: "project-head" })
                  }
                  className="mt-4 inline-flex items-center gap-3 rounded-2xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2.5 transition-colors hover:border-gold-500/45"
                >
                  {developer.logo ? (
                    <img
                      src={developer.logo}
                      alt=""
                      className="h-9 w-9 rounded-lg object-cover"
                      aria-hidden="true"
                    />
                  ) : (
                    <Monogram name={developer.name} className="h-9 w-9 rounded-lg text-[14px]" />
                  )}
                  <span className="text-right">
                    <span className="block text-[10.5px] text-mist-500">سازندهٔ پروژه</span>
                    <span className="block text-[13px] font-bold text-white">{developer.name}</span>
                  </span>
                  <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 12H5M11 18l-6-6 6-6" />
                  </svg>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                <a href={DEVELOPERS_PATH} className="btn btn-navy px-4 text-[13px]">
                  فهرست سازندگان
                </a>
                <a
                  href={sectionHref("contact")}
                  onClick={() => trackEvent("cta_developers", { placement: "project-head", slug: project.slug })}
                  className="btn btn-gold px-4 text-[13px]"
                >
                  درخواست اطلاعات و مشاوره
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── موقعیت + معرفی + مشخصات ── */}
        <section aria-labelledby="project-overview-title" className="py-8 sm:py-10">
          <div className="shell grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-6">
              <div className="rounded-[22px] border border-white/[0.09] bg-[linear-gradient(160deg,rgba(16,29,56,0.7),rgba(11,18,32,0.94))] p-5 sm:p-6">
                <span className="eyebrow text-gold-500">ABOUT</span>
                <h2
                  id="project-overview-title"
                  className="mt-2 text-[18px] leading-[1.5] font-black text-white sm:text-[22px]"
                >
                  معرفی پروژه
                </h2>
                <div className="mt-4 space-y-4">
                  {project.description.split("\n\n").map((paragraph, index) => (
                    <p key={index} className="text-[13px] leading-[2.2] text-mist-300">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {project.sourceUrl && (
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2.5 text-[12px] font-semibold text-gold-300 transition-colors hover:border-gold-500/45"
                  >
                    منبع: پست رسمی سازنده
                    <svg
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <path d="M15 3h6v6" />
                      <path d="M10 14 21 3" />
                    </svg>
                  </a>
                )}

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
                    <span className="text-[10.5px] text-mist-500">شهر</span>
                    <p className="mt-0.5 text-[13px] font-semibold text-white">{project.city}</p>
                  </div>
                  {project.location && (
                    <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
                      <span className="text-[10.5px] text-mist-500">محله / موقعیت</span>
                      <p className="mt-0.5 text-[13px] font-semibold text-white">{project.location}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* خط زمانی وضعیت */}
              <div className="rounded-[22px] border border-white/[0.09] bg-navy-900/70 p-5">
                <h2 className="text-[14px] font-bold text-white">وضعیت پروژه</h2>
                <ol className="mt-4 grid gap-3 sm:grid-cols-3">
                  {TIMELINE.map((step, index) => {
                    const active = index <= timelineIndex;
                    const current = index === timelineIndex;
                    return (
                      <li key={step.key} className="relative">
                        <div
                          className={`rounded-xl border px-3.5 py-3 transition-colors ${
                            current
                              ? "border-gold-500/55 bg-gold-500/[0.09]"
                              : active
                                ? "border-white/15 bg-white/[0.04]"
                                : "border-white/[0.07] bg-white/[0.02]"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold ${
                                current
                                  ? "bg-gold-500 text-navy-950"
                                  : active
                                    ? "bg-navy-700 text-white"
                                    : "bg-white/[0.06] text-mist-500"
                              }`}
                              aria-hidden="true"
                            >
                              {toFa(index + 1)}
                            </span>
                            <span
                              className={`text-[12.5px] font-semibold ${
                                current ? "text-gold-300" : active ? "text-mist-200" : "text-mist-500"
                              }`}
                            >
                              {step.label}
                            </span>
                          </div>
                          <p className="mt-1.5 text-[10.5px] leading-[1.9] text-mist-500">
                            {index === 0 && "آغاز عرضه و پیش‌فروش"}
                            {index === 1 && "در حال اجرا و ساخت"}
                            {index === 2 && "تحویل و پایان پروژه"}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
                <p className="mt-3 text-[10.5px] leading-[1.9] text-mist-500">
                  وضعیت ثبت‌شده: {PROJECT_STATUS_LABELS[project.status]}.
                </p>
              </div>
            </div>

            <aside className="space-y-6">
              <div className="rounded-[22px] border border-white/[0.09] bg-navy-900/70 p-5">
                <h2 className="text-[13.5px] font-bold text-white">مشخصات فنی</h2>
                {specs.length === 0 ? (
                  <p className="mt-4 rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-4 text-center text-[12px] leading-[2] text-mist-400">
                    این بخش پس از دریافت اطلاعات تأییدشده از سازنده تکمیل می‌شود.
                  </p>
                ) : (
                  <dl className="mt-4 space-y-2.5">
                    {specs.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"
                      >
                        <dt className="text-[11.5px] text-mist-400">{item.label}</dt>
                        <dd className="text-[12.5px] font-semibold text-mist-100">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>

              {project.mapPoint && (
                <div className="rounded-[22px] border border-white/[0.09] bg-navy-900/70 p-5">
                  <h2 className="text-[13.5px] font-bold text-white">موقعیت روی نقشه</h2>
                  <div className="mt-3">
                    <DevelopersMap
                      items={[{ project, developerName: developer.name }]}
                      selectedId={project.id}
                      title="موقعیت پروژه"
                    />
                  </div>
                </div>
              )}
            </aside>
          </div>
        </section>

        {/* ── گالری تصاویر ── */}
        {project.gallery.length > 0 && (
          <section aria-labelledby="project-gallery-title" className="py-6 sm:py-8">
            <div className="shell">
              <h2
                id="project-gallery-title"
                className="text-[18px] leading-[1.5] font-black text-white sm:text-[22px]"
              >
                گالری تصاویر
              </h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {project.gallery.map((src, index) => (
                  <li key={`${src}-${index}`} className="overflow-hidden rounded-2xl border border-white/10">
                    <img
                      src={src}
                      alt={`تصویر ${index + 1} پروژهٔ ${project.name}`}
                      loading="lazy"
                      decoding="async"
                      className="h-52 w-full object-cover"
                    />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* ── پروژه‌های دیگر همان سازنده ── */}
        {others.length > 0 && (
          <section aria-labelledby="related-projects-title" className="py-8 sm:py-10">
            <div className="shell">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="eyebrow text-gold-500">MORE PROJECTS</span>
                  <h2
                    id="related-projects-title"
                    className="mt-2 text-[18px] leading-[1.5] font-black text-white sm:text-[22px]"
                  >
                    پروژه‌های دیگر {developer.name}
                  </h2>
                </div>
                <a
                  href={developerHref(developer.slug)}
                  className="hidden text-[11.5px] font-bold text-gold-400 transition-colors hover:text-gold-300 sm:inline-flex sm:items-center sm:gap-1.5"
                >
                  مشاهدهٔ پروفایل سازنده
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 12H5M11 18l-6-6 6-6" />
                  </svg>
                </a>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((item, index) => (
                  <ProjectCard
                    key={item.id}
                    project={item}
                    developerName={developer.name}
                    index={index}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        <ContactCTA
          title={`دربارهٔ «${project.name}» اطلاعات بیشتری می‌خواهید؟`}
          text="شرایط پروژه، وضعیت پیشرفت و گزینههای مشابه را می‌توانیم با هم بررسی کنیم."
        />
      </main>

      <Footer />
    </div>
  );
}
