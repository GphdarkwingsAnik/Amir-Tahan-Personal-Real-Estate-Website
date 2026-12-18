import { motion, useReducedMotion } from "framer-motion";
import { projectHref } from "@/utils/routes";
import { trackEvent } from "@/lib/track";
import { CoverArt, Monogram } from "./CoverArt";
import { StatusBadge } from "./StatusBadge";
import type { Project } from "./types";

const EASE = [0.22, 1, 0.36, 1] as const;

function keySpecs(project: Project): string[] {
  return [project.units, project.area, project.floors].filter(Boolean).slice(0, 3) as string[];
}

export function ProjectCard({
  project,
  developerName,
  index = 0,
  compact = false,
}: {
  project: Project;
  developerName: string;
  index?: number;
  compact?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.article
      initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: EASE, delay: Math.min(index * 0.06, 0.3) }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[linear-gradient(160deg,rgba(16,29,56,0.75),rgba(11,18,32,0.95))] transition-colors hover:border-gold-500/40"
    >
      <div className="relative">
        {project.coverImage ? (
          <img
            src={project.coverImage}
            alt={`کاور پروژهٔ ${project.name}`}
            loading="lazy"
            decoding="async"
            className="h-40 w-full object-cover"
          />
        ) : (
          <CoverArt seed={project.slug} className="h-40 w-full" label="تصویر نمایشی" />
        )}
        <div className="absolute top-3 right-3 flex flex-wrap items-center gap-2">
          <StatusBadge status={project.status} size="sm" />
          {project.isSample && (
            <span className="rounded-full border border-white/20 bg-navy-950/80 px-2 py-0.5 text-[9.5px] font-bold text-mist-300 backdrop-blur">
              نمونه
            </span>
          )}
        </div>
        {project.coverNote && (
          <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-navy-950/85 px-2 py-0.5 text-[9.5px] font-bold text-mist-300 backdrop-blur">
            {project.coverNote}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2 text-[11px] text-mist-400">
          <Monogram name={developerName} className="h-6 w-6 rounded-lg text-[11px]" />
          <span className="truncate">{developerName}</span>
        </div>

        <h3 className="mt-2.5 text-[15px] leading-[1.6] font-bold text-white">
          <a
            href={projectHref(project.slug)}
            onClick={() => trackEvent("project_open", { slug: project.slug, placement: "card" })}
            className="transition-colors hover:text-gold-300"
          >
            {project.name}
          </a>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-[2] text-mist-400">
          {project.address}
        </p>

        {!compact && keySpecs(project).length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {keySpecs(project).map((spec) => (
              <li
                key={spec}
                className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[10.5px] text-mist-300"
              >
                {spec}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="text-[10.5px] text-mist-500">{project.city}</span>
          <a
            href={projectHref(project.slug)}
            onClick={() => trackEvent("project_open", { slug: project.slug, placement: "card-link" })}
            className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-gold-400 transition-colors hover:text-gold-300"
          >
            جزئیات پروژه
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
          </a>
        </div>
      </div>
    </motion.article>
  );
}
