import { useEffect, useRef, useState } from "react";
import type {
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { cn } from "@/utils/cn";
import {
  MAP_VIEWBOX,
  comingSoonAreas,
  findAreaAt,
  findNeighborhoodAt,
  mapRoads,
  mashhadAreas,
  nearestNeighborhood,
  polygonPath,
  polygonPoints,
  qasemabad,
  type Neighborhood,
  type ValuationArea,
  type Vec2,
} from "./areas";

interface MashhadMapProps {
  areaId: string;
  neighborhood: string;
  point: Vec2 | null;
  onSelect: (area: ValuationArea, hood: Neighborhood, point: Vec2) => void;
}

const MAP_W = MAP_VIEWBOX.width;
const MAP_H = MAP_VIEWBOX.height;
const MIN_W = 280;

type ViewBox = { x: number; y: number; w: number; h: number };
const initialView: ViewBox = { x: 0, y: 0, w: MAP_W, h: MAP_H };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function labelLines(name: string): string[] {
  const words = name.split(" ");
  if (name.length <= 12 || words.length < 2) return [name];
  let best = 1;
  let diff = Number.POSITIVE_INFINITY;
  for (let i = 1; i < words.length; i += 1) {
    const first = words.slice(0, i).join(" ").length;
    const second = words.slice(i).join(" ").length;
    if (Math.abs(first - second) < diff) {
      diff = Math.abs(first - second);
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

export function MashhadMap({ areaId, neighborhood, point, onSelect }: MashhadMapProps) {
  const [view, setView] = useState<ViewBox>(initialView);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [status, setStatus] = useState("روی محلهٔ ملک در نقشه بزنید یا از فهرست زیر انتخاب کنید.");
  const svgRef = useRef<SVGSVGElement | null>(null);
  const drag = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    view: ViewBox;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    if (point) return;
    if (neighborhood) {
      setStatus(`انتخاب از فهرست: ${neighborhood}.`);
      return;
    }
    setStatus("روی محلهٔ ملک در نقشه بزنید یا از فهرست زیر انتخاب کنید.");
  }, [neighborhood, point]);

  const zoom = (factor: number) => {
    setView((current) => {
      const w = clamp(current.w * factor, MIN_W, MAP_W);
      const h = (w / MAP_W) * MAP_H;
      const cx = current.x + current.w / 2;
      const cy = current.y + current.h / 2;
      return {
        x: clamp(cx - w / 2, 0, MAP_W - w),
        y: clamp(cy - h / 2, 0, MAP_H - h),
        w,
        h,
      };
    });
  };

  const resetView = () => setView(initialView);

  const selectPoint = (x: number, y: number) => {
    const area = findAreaAt([x, y]);
    if (!area) {
      setStatus("این نقطه خارج از محدودهٔ قاسم‌آباد است.");
      return;
    }
    const hood = findNeighborhoodAt(area, [x, y]) ?? nearestNeighborhood(area, [x, y]);
    setStatus(`شناسایی شد: ${hood.name}.`);
    onSelect(area, hood, [x, y]);
  };

  const selectHood = (area: ValuationArea, hood: Neighborhood) => {
    setStatus(`انتخاب شد: ${hood.name}.`);
    onSelect(area, hood, hood.point);
  };

  const onPointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      view,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    const state = drag.current;
    if (!state || state.pointerId !== event.pointerId) return;
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    if (!state.moved && Math.abs(dx) + Math.abs(dy) > 5) state.moved = true;
    if (!state.moved) return;
    const svgDx = (dx / rect.width) * state.view.w;
    const svgDy = (dy / rect.height) * state.view.h;
    setView({
      x: clamp(state.view.x - svgDx, 0, MAP_W - state.view.w),
      y: clamp(state.view.y - svgDy, 0, MAP_H - state.view.h),
      w: state.view.w,
      h: state.view.h,
    });
  };

  const endDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    const state = drag.current;
    if (!state || state.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    window.setTimeout(() => {
      drag.current = null;
    }, 0);
  };

  const onMapClick = (event: ReactMouseEvent<SVGSVGElement>) => {
    if (drag.current?.moved) return;
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = view.x + ((event.clientX - rect.left) / rect.width) * view.w;
    const y = view.y + ((event.clientY - rect.top) / rect.height) * view.h;
    selectPoint(x, y);
  };

  const activeArea = mashhadAreas.find((item) => item.id === areaId) ?? qasemabad;
  const zoomed = view.w < MAP_W - 1;
  const selectedName = activeArea.neighborhoods.some((item) => item.name === neighborhood)
    ? neighborhood
    : "";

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
          نقشهٔ محله‌های قاسم‌آباد
          <span className="hidden rounded-full border border-gold-500/30 bg-gold-500/[0.08] px-2 py-0.5 text-[10px] font-semibold text-gold-300 sm:inline">
            شهرک غرب
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapButton label="بزرگ‌نمایی نقشه" onClick={() => zoom(0.78)} disabled={view.w <= MIN_W + 1}>
            <path d="M12 5v14M5 12h14" />
          </MapButton>
          <MapButton label="کوچک‌نمایی نقشه" onClick={() => zoom(1.28)} disabled={!zoomed}>
            <path d="M5 12h14" />
          </MapButton>
          <MapButton label="بازنشانی نمای نقشه" onClick={resetView} disabled={!zoomed}>
            <path d="M4 4v6h6M20 20v-6h-6" />
            <path d="M20 9a8 8 0 00-14.5-3M4 15a8 8 0 0014.5 3" />
          </MapButton>
        </div>
      </div>

      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
          role="group"
          aria-label="نقشهٔ محله‌های قاسم‌آباد مشهد؛ برای انتخاب، روی محلهٔ موردنظر کلیک کنید"
          className="block w-full cursor-grab touch-none select-none active:cursor-grabbing"
          style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClick={onMapClick}
        >
          <defs>
            <pattern id="map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M40 0H0V40" fill="none" stroke="rgba(143,178,224,0.08)" strokeWidth="1" />
            </pattern>
            <radialGradient id="map-glow" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#142443" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#0B1220" stopOpacity="1" />
            </radialGradient>
            <filter id="pin-glow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <clipPath id="qasemabad-clip">
              <polygon points={polygonPoints(qasemabad.polygon)} />
            </clipPath>
          </defs>

          <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="url(#map-glow)" />
          <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="url(#map-grid)" />

          <polygon
            points={polygonPoints(qasemabad.polygon)}
            fill="rgba(16,29,56,0.55)"
            pointerEvents="none"
          />

          {/* پوشش محله‌ها — کلیک‌پذیر */}
          {activeArea.neighborhoods.map((hood) => {
            const selected = hood.name === selectedName;
            const hovered = hood.name === hoverId;
            return (
              <path
                key={`fill-${hood.name}`}
                d={polygonPath(hood.polygon)}
                className="map-zone"
                role="button"
                tabIndex={0}
                aria-label={`انتخاب محله ${hood.name}`}
                aria-pressed={selected}
                fill={
                  selected
                    ? "rgba(233,197,46,0.2)"
                    : hovered
                      ? "rgba(34,80,143,0.62)"
                      : "rgba(28,48,88,0.55)"
                }
                stroke="none"
                onMouseEnter={() => setHoverId(hood.name)}
                onMouseLeave={() => setHoverId((current) => (current === hood.name ? null : current))}
                onClick={(event) => {
                  event.stopPropagation();
                  if (drag.current?.moved) return;
                  selectHood(activeArea, hood);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    selectHood(activeArea, hood);
                  }
                }}
              />
            );
          })}

          {/* معابر واقعی، بریده‌شده در مرز محدوده */}
          <g clipPath="url(#qasemabad-clip)" pointerEvents="none">
            <g stroke="rgba(107,147,201,0.55)" strokeWidth="1.5" fill="none" strokeLinecap="round">
              {mapRoads.major.map((road, index) => (
                <path key={`maj-${index}`} d={polylinePath(road)} />
              ))}
            </g>
            <g stroke="rgba(143,178,224,0.34)" strokeWidth="0.95" fill="none" strokeLinecap="round">
              {mapRoads.minor.map((road, index) => (
                <path key={`min-${index}`} d={polylinePath(road)} />
              ))}
            </g>
          </g>

          {/* مرز محله‌ها روی معابر */}
          <g pointerEvents="none" fill="none">
            {activeArea.neighborhoods.map((hood) => {
              const selected = hood.name === selectedName;
              const hovered = hood.name === hoverId;
              return (
                <path
                  key={`line-${hood.name}`}
                  d={polygonPath(hood.polygon)}
                  stroke={
                    selected
                      ? "#E9C52E"
                      : hovered
                        ? "rgba(233,197,46,0.6)"
                        : "rgba(107,147,201,0.35)"
                  }
                  strokeWidth={selected ? 2.4 : 1}
                  strokeLinejoin="round"
                />
              );
            })}
            <polygon
              points={polygonPoints(qasemabad.polygon)}
              stroke="rgba(233,197,46,0.5)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>

          {/* برچسب محله‌ها */}
          <g pointerEvents="none">
            {activeArea.neighborhoods.map((hood) => {
              const selected = hood.name === selectedName;
              const hovered = hood.name === hoverId;
              const lines = labelLines(hood.name);
              return (
                <text
                  key={`label-${hood.name}`}
                  x={hood.point[0]}
                  y={hood.point[1] - (lines.length - 1) * 7}
                  textAnchor="middle"
                  className="map-hood-label"
                  fill={selected ? "#F6E493" : hovered ? "#F2D75B" : "rgba(232,235,241,0.78)"}
                  fontSize={selected || hovered ? 15.5 : 13.5}
                  fontWeight={selected ? 700 : 600}
                  stroke="#0B1220"
                  strokeWidth="3"
                  paintOrder="stroke"
                  strokeLinejoin="round"
                >
                  {lines.map((line, index) => (
                    <tspan key={line} x={hood.point[0]} dy={index === 0 ? 0 : 14}>
                      {line}
                    </tspan>
                  ))}
                </text>
              );
            })}
          </g>

          {point && (
            <g pointerEvents="none" filter="url(#pin-glow)">
              <circle cx={point[0]} cy={point[1]} r="15" fill="none" stroke="rgba(233,197,46,0.5)" strokeWidth="2" className="anim-ring pin-ring" />
              <path
                d={`M${point[0]} ${point[1] - 20}c-7 0-12 5-12 11 0 8 12 19 12 19s12-11 12-19c0-6-5-11-12-11z`}
                fill="#E9C52E"
                stroke="#0B1220"
                strokeWidth="2"
              />
              <circle cx={point[0]} cy={point[1] - 9} r="4" fill="#0B1220" />
            </g>
          )}

          <g pointerEvents="none" aria-hidden="true">
            <g transform="translate(66 32)" opacity="0.8">
              <circle r="14" fill="rgba(11,18,32,0.7)" stroke="rgba(233,197,46,0.4)" />
              <path d="M0 -8L4 5L0 2L-4 5Z" fill="#E9C52E" />
              <text y="-18" textAnchor="middle" fill="#F6E493" fontSize="11" fontWeight="700" fontFamily="Sora, sans-serif">
                N
              </text>
            </g>
          </g>
        </svg>

        <p
          role="status"
          aria-live="polite"
          className={cn(
            "border-t px-4 py-2.5 text-[12px] leading-[1.9]",
            status.startsWith("شناسایی") || status.startsWith("انتخاب")
              ? "border-success/20 bg-success/[0.06] text-success"
              : status.startsWith("این نقطه")
                ? "border-warning/25 bg-warning/[0.07] text-warning"
                : "border-white/[0.07] bg-white/[0.02] text-mist-400",
          )}
        >
          {status}
        </p>
      </div>

      <div className="border-t border-white/[0.07] px-4 py-3">
        <p className="text-[11.5px] text-mist-400">محله‌های {activeArea.label}:</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {activeArea.neighborhoods.map((hood) => (
            <button
              key={hood.name}
              type="button"
              onClick={() => selectHood(activeArea, hood)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-colors",
                hood.name === selectedName
                  ? "border-gold-500/70 bg-gold-500/12 text-gold-300"
                  : "border-white/10 bg-white/[0.03] text-mist-300 hover:border-gold-500/40 hover:text-white",
              )}
            >
              {hood.name}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-white/[0.07] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11.5px] text-mist-400">سایر محدوده‌های مشهد</span>
          <span className="rounded bg-gold-500/15 px-1.5 py-0.5 text-[9.5px] font-bold text-gold-300">
            به‌زودی
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {comingSoonAreas.map((name) => (
            <span
              key={name}
              aria-disabled="true"
              className="cursor-default rounded-md border border-dashed border-white/12 bg-white/[0.02] px-2 py-1 text-[11px] text-mist-500"
            >
              {name}
            </span>
          ))}
          <span className="cursor-default rounded-md border border-dashed border-white/12 bg-white/[0.02] px-2 py-1 text-[11px] text-mist-500">
            …
          </span>
        </div>
      </div>

      <div className="border-t border-white/[0.07] px-4 py-2">
        <p className="text-[10px] text-mist-500/80" dir="ltr">
          Map data © OpenStreetMap contributors (ODbL)
        </p>
      </div>
    </div>
  );
}

function polylinePath(points: Vec2[]): string {
  return points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join(" ");
}

function MapButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-mist-300 transition-colors hover:border-gold-500/45 hover:text-gold-400 disabled:cursor-not-allowed disabled:opacity-35"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}
