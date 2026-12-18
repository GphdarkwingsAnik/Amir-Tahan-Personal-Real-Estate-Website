import { useId, useState } from "react";
import { cn } from "@/utils/cn";
import { projectHref } from "@/utils/routes";
import { trackEvent } from "@/lib/track";
import { StatusBadge } from "./StatusBadge";
import type { Project, ProjectStatus } from "./types";

/**
 * نقشهٔ کاملاً نمایشی با زمینهٔ هوایی (aerial) — دست‌ساز با SVG و بدون هیچ
 * دادهٔ جغرافیایی واقعی: بافت شهری، خیابانها، پارکها و رودخانه صرفاً جنبهٔ
 * تزئینی دارند. پین طلایی و جزئیات عمداً کم نگه داشته شده است.
 */

const VIEW_W = 1000;
const VIEW_H = 620;

interface Block {
  x: number;
  y: number;
  w: number;
  h: number;
  tone: number;
  op: number;
}

/** تولیدکنندهٔ قطعی — خروجی در هر رندر یکسان است. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** بلوکهای ساختمانی در ۱۶ خوشه — شکل و اندازهها کاملاً نمایشیاند. */
function buildBlocks(): Block[] {
  const rand = seededRandom(9261218);
  const blocks: Block[] = [];
  for (let cluster = 0; cluster < 16; cluster++) {
    const cx = rand() * VIEW_W;
    const cy = rand() * VIEW_H;
    const count = 8 + Math.floor(rand() * 9);
    for (let i = 0; i < count; i++) {
      const w = 12 + rand() * 42;
      const h = 9 + rand() * 28;
      const x = Math.min(Math.max(cx + (rand() - 0.5) * 260, 4), VIEW_W - w - 4);
      const y = Math.min(Math.max(cy + (rand() - 0.5) * 200, 4), VIEW_H - h - 4);
      blocks.push({
        x,
        y,
        w,
        h,
        tone: Math.floor(rand() * 4),
        op: 0.5 + rand() * 0.35,
      });
    }
  }
  return blocks;
}

const BLOCKS = buildBlocks();
const BLOCK_TONES = ["#2c3547", "#343e53", "#3b465c", "#262d3d"];

/** فضاهای سبز و پارکها — مختصات صرفاً نمایشی است. */
const PARKS = [
  { cx: 150, cy: 110, rx: 95, ry: 52 },
  { cx: 660, cy: 92, rx: 120, ry: 46 },
  { cx: 872, cy: 500, rx: 104, ry: 58 },
  { cx: 128, cy: 492, rx: 86, ry: 54 },
  { cx: 545, cy: 545, rx: 110, ry: 42 },
];

/** شریانهای اصلی و فرعی شبکهٔ خیابانها (نمایشی). */
const ARTERIALS = [
  "M-20 236C180 214 360 262 560 244 760 226 900 208 1020 226",
  "M432 -20C446 160 402 372 452 640",
  "M-20 556L330 386L640 424L1020 344",
];

const SECONDARY = [
  "M148 -20L166 640",
  "M756 -20L738 640",
  "M-20 132L1020 152",
  "M-20 448L1020 430",
  "M258 60L274 470",
  "M580 150L600 640",
  "M860 60L878 460",
  "M20 320L420 300L700 330L1020 300",
];

/** میدانها و پیچهای شبکهٔ خیابان. */
const ROUNDABOUTS = [
  { cx: 432, cy: 240, r: 24 },
  { cx: 640, cy: 424, r: 20 },
  { cx: 166, cy: 448, r: 18 },
];

/** رودخانهٔ نمایشی در بخش بالای نقشه. */
const RIVER = "M-20 84C150 52 320 122 520 88 720 54 880 40 1020 72";

const PIN_TONES: Record<ProjectStatus, { fill: string; ring: string }> = {
  "under-construction": { fill: "#E9C52E", ring: "rgba(233,197,46,0.55)" },
  completed: { fill: "#6B93C9", ring: "rgba(107,147,201,0.45)" },
  "pre-sale": { fill: "#3A86C8", ring: "rgba(58,134,200,0.45)" },
};

export interface MapProject {
  project: Project;
  developerName: string;
}

export function DevelopersMap({
  items,
  selectedId,
  onSelect,
  title = "موقعیت پروژه‌ها",
  hint,
}: {
  items: MapProject[];
  selectedId?: number;
  onSelect?: (id: number) => void;
  title?: string;
  hint?: string;
}) {
  const gradientId = useId().replace(/:/g, "");
  const [hoverId, setHoverId] = useState<number | null>(null);
  const selected = items.find((item) => item.project.id === selectedId) ?? null;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-950/60">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-3">
        <div className="flex items-center gap-2 text-[12.5px] text-mist-300">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-gold-500/12 text-gold-500">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M9 4l6-2 6 2v16l-6 2-6-2-6 2V6l6-2z" />
              <path d="M9 4v16M15 6v16" />
            </svg>
          </span>
          {title}
        </div>
        <span className="rounded-full border border-gold-500/30 bg-gold-500/[0.08] px-2.5 py-0.5 text-[10px] font-semibold text-gold-300">
          نقشهٔ نمایشی
        </span>
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          role="group"
          aria-label={`${title}؛ نقشه نمایشی، برای دیدن جزئیات روی پین بزنید`}
          className="block w-full"
          style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }}
        >
          <defs>
            <radialGradient id={`bg-${gradientId}`} cx="50%" cy="42%" r="75%">
              <stop offset="0%" stopColor="#1a2130" stopOpacity="1" />
              <stop offset="100%" stopColor="#0d1420" stopOpacity="1" />
            </radialGradient>
            <radialGradient id={`vignette-${gradientId}`} cx="50%" cy="46%" r="72%">
              <stop offset="0%" stopColor="#0B1220" stopOpacity="0" />
              <stop offset="70%" stopColor="#0B1220" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0B1220" stopOpacity="0.72" />
            </radialGradient>
            <filter id={`glow-${gradientId}`} x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* زمینهٔ خاکی تیره با تُن برند */}
          <rect width={VIEW_W} height={VIEW_H} fill={`url(#bg-${gradientId})`} />

          {/* پارکها و فضای سبز */}
          {PARKS.map((park, index) => (
            <ellipse
              key={`park-${index}`}
              cx={park.cx}
              cy={park.cy}
              rx={park.rx}
              ry={park.ry}
              fill="#24402c"
              opacity="0.6"
            />
          ))}

          {/* بافت بلوکهای شهری */}
          <g aria-hidden="true">
            {BLOCKS.map((block, index) => (
              <rect
                key={`block-${index}`}
                x={block.x}
                y={block.y}
                width={block.w}
                height={block.h}
                rx="2"
                fill={BLOCK_TONES[block.tone]}
                opacity={block.op}
              />
            ))}
          </g>

          {/* رودخانهٔ نمایشی */}
          <path d={RIVER} fill="none" stroke="#2c628f" strokeWidth="30" strokeOpacity="0.55" strokeLinecap="round" />
          <path d={RIVER} fill="none" stroke="#4a8cc4" strokeWidth="10" strokeOpacity="0.4" strokeLinecap="round" />

          {/* خیابانهای فرعی */}
          <g fill="none" stroke="#8d95a3" strokeOpacity="0.38" strokeWidth="6" strokeLinecap="round">
            {SECONDARY.map((path) => (
              <path key={path} d={path} />
            ))}
          </g>

          {/* شریانهای اصلی */}
          <g fill="none" stroke="#aab2bd" strokeOpacity="0.55" strokeWidth="13" strokeLinecap="round">
            {ARTERIALS.map((path) => (
              <path key={path} d={path} />
            ))}
          </g>

          {/* میدانها */}
          <g fill="none" stroke="#aab2bd" strokeOpacity="0.5" strokeWidth="9">
            {ROUNDABOUTS.map((item) => (
              <circle key={`${item.cx}-${item.cy}`} cx={item.cx} cy={item.cy} r={item.r} />
            ))}
          </g>

          {/* تُن نیروی برند روی کل نقشه */}
          <rect width={VIEW_W} height={VIEW_H} fill="#0B1220" opacity="0.42" />
          <rect width={VIEW_W} height={VIEW_H} fill={`url(#vignette-${gradientId})`} />

          {items.map(({ project, developerName }) => {
            if (!project.mapPoint) return null;
            const x = (project.mapPoint.x / 100) * VIEW_W;
            const y = (project.mapPoint.y / 100) * VIEW_H;
            const active = project.id === selectedId;
            const hovered = project.id === hoverId;
            const tone = PIN_TONES[project.status];

            return (
              <g
                key={project.id}
                transform={`translate(${x} ${y})`}
                role="button"
                tabIndex={0}
                aria-label={`نمایش جزئیات ${project.name}`}
                aria-pressed={active}
                className="cursor-pointer focus:outline-none"
                onMouseEnter={() => setHoverId(project.id)}
                onMouseLeave={() => setHoverId((current) => (current === project.id ? null : current))}
                onClick={() => onSelect?.(project.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect?.(project.id);
                  }
                }}
              >
                {(active || hovered) && (
                  <circle
                    r="26"
                    fill="none"
                    stroke={tone.ring}
                    strokeWidth="2"
                    className="anim-ring"
                  />
                )}
                <g filter={`url(#glow-${gradientId})`}>
                  <path
                    d="M0 -34c-11 0-19 8-19 17 0 13 19 31 19 31s19-18 19-31c0-9-8-17-19-17z"
                    fill={active ? "#F6E493" : tone.fill}
                    stroke="#0B1220"
                    strokeWidth="3"
                  />
                  <circle cx="0" cy="-17" r="6.5" fill="#0B1220" />
                </g>

                {(active || hovered) && (
                  <g transform="translate(0 -52)">
                    <rect
                      x={-Math.max(70, project.name.length * 7.6)}
                      y={-24}
                      width={Math.max(140, project.name.length * 15.2)}
                      height={34}
                      rx="9"
                      fill="rgba(11,18,32,0.94)"
                      stroke="rgba(233,197,46,0.55)"
                      strokeWidth="1.5"
                    />
                    <text
                      x="0"
                      y={-2}
                      textAnchor="middle"
                      fill="#F6E493"
                      fontSize="15"
                      fontWeight="700"
                    >
                      {project.name}
                    </text>
                    <text
                      x="0"
                      y={14}
                      textAnchor="middle"
                      fill="rgba(211,217,227,0.85)"
                      fontSize="11"
                    >
                      {developerName}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          <g transform={`translate(${VIEW_W - 60} 56)`} aria-hidden="true">
            <circle r="24" fill="rgba(11,18,32,0.72)" stroke="rgba(233,197,46,0.4)" />
            <path d="M0 -13L7 9L0 4L-7 9Z" fill="#E9C52E" />
            <text y="-32" textAnchor="middle" fill="#F6E493" fontSize="15" fontWeight="700" fontFamily="Sora, sans-serif">
              N
            </text>
          </g>
        </svg>

        {items.length === 0 && (
          <p className="absolute inset-0 grid place-items-center px-6 text-center text-[12.5px] text-mist-500">
            پروژه‌ای با موقعیت نمایشی ثبت نشده است.
          </p>
        )}

        {/* کارت جزئیات پروژهٔ انتخاب‌شده */}
        {selected && (
          <div className="absolute right-3 bottom-3 left-3 sm:right-4 sm:bottom-4 sm:left-auto sm:w-[330px]">
            <div className="rounded-xl border border-gold-500/40 bg-navy-950/92 p-3.5 shadow-[0_30px_60px_-40px_rgba(0,0,0,1)] backdrop-blur">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[10.5px] text-mist-500">{selected.developerName}</p>
                  <h3 className="mt-0.5 truncate text-[14px] font-bold text-white">
                    {selected.project.name}
                  </h3>
                </div>
                <StatusBadge status={selected.project.status} size="sm" />
              </div>
              <p className="mt-2 line-clamp-2 text-[11.5px] leading-[1.9] text-mist-400">
                {selected.project.address}
              </p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-[10.5px] text-mist-500">{selected.project.city}</span>
                <a
                  href={projectHref(selected.project.slug)}
                  onClick={() =>
                    trackEvent("project_open", { slug: selected.project.slug, placement: "map" })
                  }
                  className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-gold-400 transition-colors hover:text-gold-300"
                >
                  مشاهده پروژه
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 12H5M11 18l-6-6 6-6" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-white/[0.07] px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-mist-400">
          <span className={cn("flex items-center gap-1.5")}>
            <span className="h-2 w-2 rounded-full bg-gold-500" />
            در حال اجرا
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-navy-400" />
            تکمیل‌شده
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-info" />
            پیش‌فروش
          </span>
        </div>
        <p className="mt-2 text-[10.5px] leading-[1.9] text-mist-500/90">
          {hint ??
            "پینها از روی نقشهٔ پروژه‌های فعال استخراج شده‌اند؛ زمینهٔ نقشه نمایشی است و دقت جغرافیایی ندارد."}
        </p>
      </div>
    </div>
  );
}
