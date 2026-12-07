import { useEffect, useRef, useState } from "react";
import type {
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { cn } from "@/utils/cn";
import {
  MAP_VIEWBOX,
  cityOutline,
  findAreaAt,
  mashhadAreas,
  nearestNeighborhood,
  polygonPath,
  polygonPoints,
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
const MIN_W = 300;

type ViewBox = { x: number; y: number; w: number; h: number };
const initialView: ViewBox = { x: 0, y: 0, w: MAP_W, h: MAP_H };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function MashhadMap({ areaId, neighborhood, point, onSelect }: MashhadMapProps) {
  const [view, setView] = useState<ViewBox>(initialView);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [status, setStatus] = useState("روی محدودهٔ ملک در نقشه بزنید یا از فهرست بالا انتخاب کنید.");
  const svgRef = useRef<SVGSVGElement | null>(null);
  const drag = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    view: ViewBox;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    if (!areaId) {
      setStatus("روی محدودهٔ ملک در نقشه بزنید یا از فهرست بالا انتخاب کنید.");
      return;
    }
    if (point) return;
    const area = mashhadAreas.find((item) => item.id === areaId);
    const hood = neighborhood && neighborhood !== area?.label ? `، ${neighborhood}` : "";
    setStatus(
      area ? `انتخاب دستی: ${area.label}${hood}.` : "محدودهٔ انتخابی معتبر نیست.",
    );
  }, [areaId, neighborhood, point]);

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
      setStatus("این نقطه خارج از محدوده‌های قابل برآورد است؛ محدوده را دستی انتخاب کنید.");
      return;
    }
    const hood = nearestNeighborhood(area, [x, y]);
    setStatus(`شناسایی شد: ${area.label}${hood.name !== area.label ? `، ${hood.name}` : ""}.`);
    onSelect(area, hood, [x, y]);
  };

  const onZoneKey = (area: ValuationArea) => {
    const hood = nearestNeighborhood(area, area.labelPoint);
    setStatus(`انتخاب شد: ${area.label}${hood.name !== area.label ? `، ${hood.name}` : ""}.`);
    onSelect(area, hood, area.labelPoint);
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

  const activeArea = mashhadAreas.find((item) => item.id === areaId);
  const zoomed = view.w < MAP_W - 1;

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
          نقشهٔ محله‌های مشهد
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
          aria-label="نقشه شماتیک محدوده‌های مشهد؛ برای انتخاب، روی محدوده کلیک کنید"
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
          </defs>

          <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="url(#map-glow)" />
          <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="url(#map-grid)" />

          {/* حلقهٔ بزرگراه و محورهای اصلی، فقط برای حس نقشه */}
          <g pointerEvents="none" opacity="0.5">
            <ellipse cx="500" cy="330" rx="330" ry="230" fill="none" stroke="rgba(233,197,46,0.22)" strokeWidth="2" strokeDasharray="10 8" />
            <path d="M170 120C260 250 300 380 285 560" fill="none" stroke="rgba(107,147,201,0.3)" strokeWidth="2.4" />
            <path d="M110 380C300 350 520 340 800 380" fill="none" stroke="rgba(107,147,201,0.3)" strokeWidth="2.4" />
            <path d="M600 110C610 260 640 400 705 560" fill="none" stroke="rgba(107,147,201,0.22)" strokeWidth="2" />
            <path d="M330 90C430 220 470 350 460 520" fill="none" stroke="rgba(233,197,46,0.16)" strokeWidth="2" />
          </g>

          <polygon
            points={polygonPoints(cityOutline)}
            fill="rgba(16,29,56,0.25)"
            stroke="rgba(233,197,46,0.28)"
            strokeWidth="2"
            pointerEvents="none"
          />

          {mashhadAreas.map((area) => {
            const selected = area.id === areaId;
            const hovered = area.id === hoverId;
            return (
              <g key={area.id}>
                <path
                  d={polygonPath(area.polygon)}
                  className="map-zone"
                  role="button"
                  tabIndex={0}
                  aria-label={`انتخاب محدوده ${area.label}`}
                  aria-pressed={selected}
                  fill={
                    selected
                      ? "rgba(233,197,46,0.16)"
                      : hovered
                        ? "rgba(34,80,143,0.45)"
                        : "rgba(20,36,67,0.5)"
                  }
                  stroke={selected ? "#E9C52E" : hovered ? "rgba(233,197,46,0.55)" : "rgba(107,147,201,0.34)"}
                  strokeWidth={selected ? 2.6 : 1.3}
                  strokeLinejoin="round"
                  onMouseEnter={() => setHoverId(area.id)}
                  onMouseLeave={() => setHoverId((current) => (current === area.id ? null : current))}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onZoneKey(area);
                    }
                  }}
                />
                <text
                  x={area.labelPoint[0]}
                  y={area.labelPoint[1]}
                  textAnchor="middle"
                  className="map-label pointer-events-none"
                  fill={selected ? "#F6E493" : hovered ? "#F2D75B" : "rgba(232,235,241,0.82)"}
                  fontSize="21"
                  fontWeight="700"
                >
                  {area.label}
                </text>
                {selected &&
                  area.neighborhoods
                    .filter((hood) => hood.name !== area.label)
                    .map((hood) => (
                    <g key={hood.name} pointerEvents="none">
                      <circle cx={hood.point[0]} cy={hood.point[1]} r="4.5" fill="#E9C52E" stroke="#0B1220" strokeWidth="1.5" />
                      <text
                        x={hood.point[0]}
                        y={hood.point[1] - 10}
                        textAnchor="middle"
                        fill="#F6E493"
                        fontSize="14"
                        fontWeight="600"
                        className="map-hood-label"
                      >
                        {hood.name}
                      </text>
                    </g>
                  ))}
              </g>
            );
          })}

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
            <g transform="translate(760 690)" opacity="0.65">
              <path d="M0 0H120" stroke="#A7AFBD" strokeWidth="2" />
              <path d="M0 -4V4M60 -4V4M120 -4V4" stroke="#A7AFBD" strokeWidth="2" />
              <text x="60" y="-8" textAnchor="middle" fill="#A7AFBD" fontSize="11">
                نمای شماتیک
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

      {activeArea && !point && (
        <div className="border-t border-white/[0.07] px-4 py-3">
          <p className="text-[11.5px] text-mist-400">محله‌های {activeArea.label}:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {activeArea.neighborhoods.map((hood) => (
              <button
                key={hood.name}
                type="button"
                onClick={() => {
                  setStatus(`انتخاب شد: ${activeArea.label}، ${hood.name}.`);
                  onSelect(activeArea, hood, hood.point);
                }}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-colors",
                  hood.name === neighborhood
                    ? "border-gold-500/70 bg-gold-500/12 text-gold-300"
                    : "border-white/10 bg-white/[0.03] text-mist-300 hover:border-gold-500/40 hover:text-white",
                )}
              >
                {hood.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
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
