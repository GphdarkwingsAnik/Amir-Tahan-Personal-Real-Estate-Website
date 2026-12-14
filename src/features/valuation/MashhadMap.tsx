import { useEffect, useMemo, useRef, useState } from "react";
import type {
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { cn } from "@/utils/cn";
import {
  MAP_VIEWBOX,
  QASEMABAD_DISTRICT_ID,
  cityOutline,
  districtLoaders,
  findAreaAt,
  findNeighborhoodAt,
  getArea,
  mapRoads,
  mashhadDistricts,
  nearestNeighborhood,
  pointInRing,
  polygonPath,
  polygonPoints,
  polygonsPath,
  qasemabad,
  type DistrictDetail,
  type DistrictSummary,
  type Neighborhood,
  type ValuationArea,
  type Vec2,
} from "./areas";
import { MAP_DATA_MONTH_FA, MAP_DATA_SOURCE_FA } from "./mashhadMapData";

interface MashhadMapProps {
  areaId: string;
  neighborhood: string;
  point: Vec2 | null;
  onSelect: (area: ValuationArea, hood: Neighborhood, point: Vec2) => void;
  onAreaChange: (area: ValuationArea | null) => void;
}

const MAP_W = MAP_VIEWBOX.width;
const MAP_H = MAP_VIEWBOX.height;
const CITY_MIN_W = 280;
const DISTRICT_MIN_W = 90;
const INITIAL_VIEW: ViewBox = { x: 0, y: 0, w: MAP_W, h: MAP_H };

type ViewBox = { x: number; y: number; w: number; h: number };
type Mode = "city" | "district" | "qasemabad";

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

function fitView(bbox: [number, number, number, number]): ViewBox {
  const [x0, y0, x1, y1] = bbox;
  const padX = Math.max(4, (x1 - x0) * 0.06);
  const padY = Math.max(4, (y1 - y0) * 0.06);
  const rawW = x1 - x0 + padX * 2;
  const rawH = y1 - y0 + padY * 2;
  const w = Math.max(rawW, rawH * (MAP_W / MAP_H), DISTRICT_MIN_W);
  const h = w / (MAP_W / MAP_H);
  return {
    x: clamp((x0 + x1) / 2 - w / 2, 0, Math.max(0, MAP_W - w)),
    y: clamp((y0 + y1) / 2 - h / 2, 0, Math.max(0, MAP_H - h)),
    w,
    h,
  };
}

function inPolygons(point: Vec2, rings: Vec2[][]): boolean {
  let inside = false;
  for (const ring of rings) {
    if (ring.length >= 3 && pointInRing(point, ring)) inside = !inside;
  }
  return inside;
}

function findDistrictAt(point: Vec2): DistrictSummary | undefined {
  return mashhadDistricts.find((district) => inPolygons(point, district.polygons));
}

function polylinePath(points: Vec2[]): string {
  return points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join(" ");
}

export function MashhadMap({
  areaId,
  neighborhood,
  point,
  onSelect,
  onAreaChange,
}: MashhadMapProps) {
  const [view, setView] = useState<ViewBox>(INITIAL_VIEW);
  const [hoverHood, setHoverHood] = useState<string | null>(null);
  const [hoverDistrict, setHoverDistrict] = useState<string | null>(null);
  const [detail, setDetail] = useState<DistrictDetail | null>(null);
  const [detailError, setDetailError] = useState(false);
  const [status, setStatus] = useState("روی یکی از مناطق مشهد بزنید تا محله‌های آن باز شود.");
  const svgRef = useRef<SVGSVGElement | null>(null);
  const drag = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    view: ViewBox;
    moved: boolean;
  } | null>(null);

  const district = mashhadDistricts.find(
    (item) => item.id === areaId && item.id !== QASEMABAD_DISTRICT_ID,
  );
  const mode: Mode = areaId === qasemabad.id ? "qasemabad" : district ? "district" : "city";
  const activeArea = getArea(areaId) ?? qasemabad;

  const baseView = useMemo(
    () => (district ? fitView(district.bbox) : INITIAL_VIEW),
    [district],
  );
  const minW = mode === "district" ? DISTRICT_MIN_W : CITY_MIN_W;

  useEffect(() => {
    setView(baseView);
  }, [baseView]);

  useEffect(() => {
    setDetail(null);
    setDetailError(false);
    if (!district) return;
    let alive = true;
    const loader = districtLoaders[district.id];
    if (!loader) {
      setDetailError(true);
      return;
    }
    loader()
      .then((module) => {
        if (alive) setDetail(module.default);
      })
      .catch(() => {
        if (alive) setDetailError(true);
      });
    return () => {
      alive = false;
    };
  }, [district]);

  useEffect(() => {
    if (point) return;
    if (neighborhood && mode !== "city") {
      setStatus(`انتخاب از فهرست: ${neighborhood}.`);
      return;
    }
    if (mode === "city") {
      setStatus("روی یکی از مناطق مشهد بزنید تا محله‌های آن باز شود.");
    } else if (mode === "qasemabad") {
      setStatus("روی محلهٔ ملک در نقشه بزنید یا از فهرست زیر انتخاب کنید.");
    } else if (detail) {
      setStatus("روی محلهٔ ملک در نقشه بزنید یا از فهرست زیر انتخاب کنید.");
    } else if (detailError) {
      setStatus("بارگذاری نقشهٔ این منطقه ناموفق بود؛ محله را از فهرست زیر انتخاب کنید.");
    } else {
      setStatus("در حال بارگذاری محله‌های منطقه…");
    }
  }, [neighborhood, point, mode, detail, detailError]);

  const zoom = (factor: number) => {
    setView((current) => {
      const w = clamp(current.w * factor, minW, MAP_W);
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

  const resetView = () => setView(baseView);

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

  const selectHood = (hood: Neighborhood) => {
    setStatus(`انتخاب شد: ${hood.name}.`);
    onSelect(activeArea, hood, hood.point);
  };

  const chooseDistrict = (item: DistrictSummary) => {
    if (item.id === QASEMABAD_DISTRICT_ID) {
      setStatus("قاسم‌آباد انتخاب شد؛ نقشهٔ تفصیلی محله‌ها باز شد.");
      onAreaChange(qasemabad);
      return;
    }
    const area = getArea(item.id);
    if (!area) return;
    setStatus(`منطقه انتخاب شد: ${item.name}.`);
    onAreaChange(area);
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

  const eventPoint = (event: ReactMouseEvent<SVGSVGElement>): Vec2 | null => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return [
      view.x + ((event.clientX - rect.left) / rect.width) * view.w,
      view.y + ((event.clientY - rect.top) / rect.height) * view.h,
    ];
  };

  const onMapClick = (event: ReactMouseEvent<SVGSVGElement>) => {
    if (drag.current?.moved) return;
    const coords = eventPoint(event);
    if (!coords) return;
    if (mode === "qasemabad") {
      selectPoint(coords[0], coords[1]);
      return;
    }
    if (mode === "city") {
      const hit = findDistrictAt(coords);
      if (hit) {
        chooseDistrict(hit);
      } else {
        setStatus("این نقطه خارج از محدودهٔ مناطق مشهد است.");
      }
      return;
    }
    setStatus("برای انتخاب محله، روی محدودهٔ آن بزنید یا از فهرست زیر انتخاب کنید.");
  };

  const selectedName =
    mode !== "city" && activeArea.neighborhoods.some((item) => item.name === neighborhood)
      ? neighborhood
      : "";
  const zoomed = view.w < MAP_W - 1;
  const labelScale = view.w / MAP_W;
  const pinScale = labelScale;

  const title =
    mode === "city"
      ? "نقشهٔ مناطق مشهد"
      : mode === "qasemabad"
        ? "نقشهٔ محله‌های قاسم‌آباد"
        : `نقشهٔ محله‌های ${district?.name ?? ""}`;
  const badge =
    mode === "city" ? "۱۳ منطقه" : mode === "qasemabad" ? "شهرک غرب" : "مشهد";

  const hoodRings = (hood: Neighborhood): Vec2[][] => {
    if (mode === "qasemabad") return hood.polygon.length ? [hood.polygon] : [];
    if (!detail || !hood.id) return [];
    return detail.hoodPolygons[hood.id] ?? [];
  };

  const activeRoads =
    mode === "district" && detail
      ? detail.roads
      : mode === "qasemabad"
        ? mapRoads
        : null;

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
          <span className="hidden rounded-full border border-gold-500/30 bg-gold-500/[0.08] px-2 py-0.5 text-[10px] font-semibold text-gold-300 sm:inline">
            {badge}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {mode !== "city" && (
            <MapButton label="بازگشت به نقشه شهر" onClick={() => onAreaChange(null)}>
              <path d="M15 18l-6-6 6-6" />
            </MapButton>
          )}
          <MapButton label="بزرگ‌نمایی نقشه" onClick={() => zoom(0.78)} disabled={view.w <= minW + 1}>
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
          aria-label={`${title}؛ برای انتخاب، روی محدودهٔ موردنظر کلیک کنید`}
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
            {mode === "district" && district && (
              <clipPath id="district-clip">
                <path d={polygonsPath(district.polygons)} fillRule="evenodd" />
              </clipPath>
            )}
          </defs>

          <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="url(#map-glow)" />
          <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="url(#map-grid)" />

          {mode === "city" && (
            <>
              <path
                d={polygonsPath(cityOutline)}
                fill="rgba(16,29,56,0.45)"
                stroke="rgba(233,197,46,0.3)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
              />

              {/* مناطق شهرداری — کلیک‌پذیر */}
              {mashhadDistricts.map((item) => {
                const special = item.id === QASEMABAD_DISTRICT_ID;
                const hovered = hoverDistrict === item.id;
                return (
                  <path
                    key={`district-${item.id}`}
                    d={polygonsPath(item.polygons)}
                    fillRule="evenodd"
                    className="map-zone"
                    role="button"
                    tabIndex={0}
                    aria-label={`نمایش محله‌های ${item.displayName}`}
                    fill={
                      hovered
                        ? "rgba(34,80,143,0.62)"
                        : special
                          ? "rgba(233,197,46,0.12)"
                          : "rgba(28,48,88,0.55)"
                    }
                    stroke={special ? "rgba(233,197,46,0.65)" : "rgba(107,147,201,0.35)"}
                    strokeWidth={special ? 1.8 : 1}
                    vectorEffect="non-scaling-stroke"
                    onMouseEnter={() => setHoverDistrict(item.id)}
                    onMouseLeave={() => setHoverDistrict((current) => (current === item.id ? null : current))}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (drag.current?.moved) return;
                      chooseDistrict(item);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        chooseDistrict(item);
                      }
                    }}
                  />
                );
              })}

              <g pointerEvents="none">
                {mashhadDistricts.map((item) => {
                  const special = item.id === QASEMABAD_DISTRICT_ID;
                  const hovered = hoverDistrict === item.id;
                  const lines = special ? ["قاسم‌آباد", "نقشهٔ تفصیلی"] : [item.displayName];
                  return (
                    <g
                      key={`district-label-${item.id}`}
                      transform={`translate(${item.labelPoint[0]} ${item.labelPoint[1]}) scale(${labelScale})`}
                    >
                      <text
                        textAnchor="middle"
                        className="map-hood-label"
                        fill={hovered || special ? "#F6E493" : "rgba(232,235,241,0.8)"}
                        fontSize={special ? 14.5 : 12.5}
                        fontWeight={special ? 700 : 600}
                        stroke="#0B1220"
                        strokeWidth="3"
                        paintOrder="stroke"
                        strokeLinejoin="round"
                      >
                        {lines.map((line, index) => (
                          <tspan key={line} x={0} dy={index === 0 ? 0 : 13} fontSize={index === 0 ? undefined : 9.5}>
                            {line}
                          </tspan>
                        ))}
                      </text>
                    </g>
                  );
                })}
              </g>
            </>
          )}

          {mode === "qasemabad" && (
            <>
              <polygon
                points={polygonPoints(qasemabad.polygon)}
                fill="rgba(16,29,56,0.55)"
                pointerEvents="none"
              />

              {/* پوشش محله‌ها — کلیک‌پذیر */}
              {qasemabad.neighborhoods.map((hood) => {
                const selected = hood.name === selectedName;
                const hovered = hood.name === hoverHood;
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
                    onMouseEnter={() => setHoverHood(hood.name)}
                    onMouseLeave={() => setHoverHood((current) => (current === hood.name ? null : current))}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (drag.current?.moved) return;
                      selectHood(hood);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        selectHood(hood);
                      }
                    }}
                  />
                );
              })}

              <g clipPath="url(#qasemabad-clip)" pointerEvents="none">
                <Roads roads={mapRoads} />
              </g>

              <g pointerEvents="none" fill="none">
                {qasemabad.neighborhoods.map((hood) => {
                  const selected = hood.name === selectedName;
                  const hovered = hood.name === hoverHood;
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

              <HoodLabels
                hoods={qasemabad.neighborhoods}
                selectedName={selectedName}
                hoverHood={hoverHood}
                labelScale={1}
              />
            </>
          )}

          {mode === "district" && district && (
            <>
              <path
                d={polygonsPath(district.polygons)}
                fillRule="evenodd"
                fill="rgba(16,29,56,0.55)"
                pointerEvents="none"
              />

              {activeArea.neighborhoods.map((hood) => {
                const rings = hoodRings(hood);
                if (!rings.length) return null;
                const selected = hood.name === selectedName;
                const hovered = hood.name === hoverHood;
                return (
                  <path
                    key={`fill-${hood.id ?? hood.name}`}
                    d={polygonsPath(rings)}
                    fillRule="evenodd"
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
                    onMouseEnter={() => setHoverHood(hood.name)}
                    onMouseLeave={() => setHoverHood((current) => (current === hood.name ? null : current))}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (drag.current?.moved) return;
                      selectHood(hood);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        selectHood(hood);
                      }
                    }}
                  />
                );
              })}

              {activeRoads && (
                <g clipPath="url(#district-clip)" pointerEvents="none">
                  <Roads roads={activeRoads} />
                </g>
              )}

              <g pointerEvents="none" fill="none">
                {activeArea.neighborhoods.map((hood) => {
                  const rings = hoodRings(hood);
                  if (!rings.length) return null;
                  const selected = hood.name === selectedName;
                  const hovered = hood.name === hoverHood;
                  return rings.map((ring, index) => (
                    <path
                      key={`line-${hood.id ?? hood.name}-${index}`}
                      d={polygonPath(ring)}
                      stroke={
                        selected
                          ? "#E9C52E"
                          : hovered
                            ? "rgba(233,197,46,0.6)"
                            : "rgba(107,147,201,0.35)"
                      }
                      strokeWidth={selected ? 2.4 : 1}
                      vectorEffect="non-scaling-stroke"
                      strokeLinejoin="round"
                    />
                  ));
                })}
                <path
                  d={polygonsPath(district.polygons)}
                  fillRule="evenodd"
                  stroke="rgba(233,197,46,0.5)"
                  strokeWidth="1.6"
                  vectorEffect="non-scaling-stroke"
                  strokeLinejoin="round"
                />
              </g>

              <HoodLabels
                hoods={activeArea.neighborhoods}
                selectedName={selectedName}
                hoverHood={hoverHood}
                labelScale={labelScale}
              />
            </>
          )}

          {point && mode !== "city" && (
            <g
              pointerEvents="none"
              filter="url(#pin-glow)"
              transform={`translate(${point[0]} ${point[1]}) scale(${pinScale})`}
            >
              <circle cx="0" cy="0" r="15" fill="none" stroke="rgba(233,197,46,0.5)" strokeWidth="2" className="anim-ring pin-ring" />
              <path
                d="M0 -20c-7 0-12 5-12 11 0 8 12 19 12 19s12-11 12-19c0-6-5-11-12-11z"
                fill="#E9C52E"
                stroke="#0B1220"
                strokeWidth="2"
              />
              <circle cx="0" cy="-9" r="4" fill="#0B1220" />
            </g>
          )}

          <g pointerEvents="none" aria-hidden="true">
            <g
              transform={`translate(${view.x + 30 * labelScale} ${view.y + 30 * labelScale}) scale(${labelScale})`}
              opacity="0.8"
            >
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

      {mode === "city" && (
        <div className="border-t border-white/[0.07] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11.5px] text-mist-400">۱۳ منطقهٔ شهرداری مشهد</span>
            <span className="rounded bg-gold-500/15 px-1.5 py-0.5 text-[9.5px] font-bold text-gold-300">
              روی نقشه انتخاب کنید
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {mashhadDistricts.map((item) => (
              <button
                key={`district-chip-${item.id}`}
                type="button"
                onClick={() => chooseDistrict(item)}
                className={cn(
                  "rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
                  item.id === QASEMABAD_DISTRICT_ID
                    ? "border-gold-500/50 bg-gold-500/10 text-gold-300 hover:border-gold-500/80"
                    : "border-white/12 bg-white/[0.03] text-mist-300 hover:border-gold-500/40 hover:text-white",
                )}
              >
                {item.displayName}
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-[10.5px] leading-[1.9] text-mist-500">
            محله‌های هر منطقه به‌صورت جداگانه بارگذاری می‌شوند؛ قاسم‌آباد نقشهٔ تفصیلی خود را دارد.
          </p>
        </div>
      )}

      {mode !== "city" && (
        <div className="border-t border-white/[0.07] px-4 py-3">
          <p className="text-[11.5px] text-mist-400">محله‌های {activeArea.label}:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {activeArea.neighborhoods.map((hood) => (
              <button
                key={hood.id ?? hood.name}
                type="button"
                onClick={() => selectHood(hood)}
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
          <p className="mt-2.5 text-[10.5px] leading-[1.9] text-mist-500">
            {mode === "district"
              ? "نرخ محله‌هایی که نمونهٔ کافی ندارند، از میانهٔ منطقه برآورد شده و در خلاصهٔ برآورد «تقریبی» علامت می‌خورد."
              : "برای محله‌های قاسم‌آباد، نرخ‌های بازبینی‌شدهٔ محلی به‌کار می‌رود."}
          </p>
        </div>
      )}

      <div className="border-t border-white/[0.07] px-4 py-2">
        <p className="text-[10px] leading-[1.8] text-mist-500/80">
          <span dir="ltr">Map data © OpenStreetMap contributors (ODbL)</span>
          {" · "}
          {MAP_DATA_SOURCE_FA} ({MAP_DATA_MONTH_FA})
        </p>
      </div>
    </div>
  );
}

function Roads({ roads }: { roads: { major: Vec2[][]; minor: Vec2[][] } }) {
  return (
    <>
      <g
        stroke="rgba(107,147,201,0.55)"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      >
        {roads.major.map((road, index) => (
          <path key={`maj-${index}`} d={polylinePath(road)} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      <g
        stroke="rgba(143,178,224,0.34)"
        strokeWidth="0.95"
        fill="none"
        strokeLinecap="round"
      >
        {roads.minor.map((road, index) => (
          <path key={`min-${index}`} d={polylinePath(road)} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </>
  );
}

function HoodLabels({
  hoods,
  selectedName,
  hoverHood,
  labelScale,
}: {
  hoods: Neighborhood[];
  selectedName: string;
  hoverHood: string | null;
  labelScale: number;
}) {
  return (
    <g pointerEvents="none">
      {hoods.map((hood) => {
        const selected = hood.name === selectedName;
        const hovered = hood.name === hoverHood;
        const lines = labelLines(hood.name);
        return (
          <g
            key={hood.id ?? hood.name}
            transform={`translate(${hood.point[0]} ${hood.point[1]}) scale(${labelScale})`}
          >
            <text
              x={0}
              y={-(lines.length - 1) * 7}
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
                <tspan key={line} x={0} dy={index === 0 ? 0 : 14}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </g>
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
