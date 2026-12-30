"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  ACT_TITLES,
  CHARACTERS,
  ENEMIES,
  ENEMY_ORDER,
  REGIONS,
  STORY_SEEDS,
  enemyName,
  getChapterDef,
  loc,
} from "@/game/content";
import { PH_MAP_H, PH_MAP_W, PH_REGION_SHAPES } from "@/game/data/ph-map";
import { isChapterUnlocked, isCharacterUnlocked } from "@/game/profile";
import type { CharacterId, RegionId } from "@/game/types";
import { MenuFrame, TopBar, type MenuChromeProps } from "./Menus";
import {
  ArrowRightIcon,
  CheckIcon,
  CompassIcon,
  LockIcon,
  MapIcon,
  SwordsIcon,
} from "./icons";

/** Hand-placed label anchors (map viewBox coordinates) so labels never collide. */
const LABEL_POS: Record<string, [number, number]> = {
  region1: [332, 470],
  region2: [520, 250],
  car: [404, 382],
  region3: [486, 556],
  ncr: [418, 668],
  region4a: [548, 708],
  mimaropa: [188, 1088],
  region5: [700, 772],
  region6: [520, 1008],
  region7: [700, 1138],
  region8: [842, 1002],
  region9: [566, 1382],
  region10: [782, 1250],
  region11: [928, 1480],
  region12: [792, 1524],
  caraga: [930, 1222],
  barmm: [628, 1460],
};

const STAR = (n: number) => "★".repeat(n) + "☆".repeat(Math.max(0, 5 - n));

export function WorldMapScreen(
  props: MenuChromeProps & {
    onBack: () => void;
    selectedChar: CharacterId;
    onSelectChar: (id: CharacterId) => void;
    onStart: (chapterId: string, charId: CharacterId) => void;
    onOpenStory: (storyId: string) => void;
  },
) {
  const {
    t,
    lang,
    profile,
    onBack,
    selectedChar,
    onSelectChar,
    onStart,
    onOpenStory,
    ...chrome
  } = props;

  const svgRef = useRef<SVGSVGElement>(null);
  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const drag = useRef<{
    startX: number;
    startY: number;
    vbX: number;
    vbY: number;
    moved: boolean;
  } | null>(null);
  const pinch = useRef<{ dist: number; cx: number; cy: number; w: number; h: number; x: number; y: number } | null>(null);
  const [view, setView] = useState({ x: 0, y: 0, w: PH_MAP_W, h: PH_MAP_H });
  const [selected, setSelected] = useState<RegionId | null>(null);
  const [hover, setHover] = useState<RegionId | null>(null);

  const clampView = useCallback((v: { x: number; y: number; w: number; h: number }) => {
    let w = Math.max(170, Math.min(PH_MAP_W + 40, v.w));
    let h = w * (PH_MAP_H / PH_MAP_W);
    if (h > PH_MAP_H + 40) {
      h = PH_MAP_H + 40;
      w = h * (PH_MAP_W / PH_MAP_H);
    }
    let x = v.x;
    let y = v.y;
    if (w >= PH_MAP_W) x = (PH_MAP_W - w) / 2;
    else x = Math.max(0, Math.min(PH_MAP_W - w, x));
    if (h >= PH_MAP_H) y = (PH_MAP_H - h) / 2;
    else y = Math.max(0, Math.min(PH_MAP_H - h, y));
    return { x, y, w, h };
  }, []);

  const zoomAt = useCallback(
    (factor: number, clientX?: number, clientY?: number) => {
      setView((prev) => {
        const newW = Math.max(170, Math.min(PH_MAP_W + 40, prev.w / factor));
        const newH = newW * (PH_MAP_H / PH_MAP_W);
        const el = svgRef.current;
        let cx = prev.x + prev.w / 2;
        let cy = prev.y + prev.h / 2;
        if (el && clientX !== undefined && clientY !== undefined) {
          const rect = el.getBoundingClientRect();
          const scale = Math.min(rect.width / prev.w, rect.height / prev.h);
          const renderedW = prev.w * scale;
          const renderedH = prev.h * scale;
          const offX = rect.left + (rect.width - renderedW) / 2;
          const offY = rect.top + (rect.height - renderedH) / 2;
          cx = prev.x + (clientX - offX) / scale;
          cy = prev.y + (clientY - offY) / scale;
        }
        const nx = cx - ((cx - prev.x) * newW) / prev.w;
        const ny = cy - ((cy - prev.y) * newH) / prev.h;
        return clampView({ x: nx, y: ny, w: newW, h: newH });
      });
    },
    [clampView],
  );

  const onWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.2 : 1 / 1.2;
    zoomAt(factor, e.clientX, e.clientY);
  };

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if ((e.target as Element).closest("[data-map-control]")) return;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      drag.current = {
        startX: e.clientX,
        startY: e.clientY,
        vbX: view.x,
        vbY: view.y,
        moved: false,
      };
      pinch.current = null;
    } else if (pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values());
      pinch.current = {
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        cx: (a.x + b.x) / 2,
        cy: (a.y + b.y) / 2,
        w: view.w,
        h: view.h,
        x: view.x,
        y: view.y,
      };
      drag.current = null;
    }
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const el = svgRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = Array.from(pointers.current.values());
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const ratio = dist / pinch.current.dist;
      const base = pinch.current;
      const newW = Math.max(170, Math.min(PH_MAP_W + 40, base.w / ratio));
      const newH = newW * (PH_MAP_H / PH_MAP_W);
      const scale = Math.min(rect.width / base.w, rect.height / base.h);
      const renderedW = base.w * scale;
      const renderedH = base.h * scale;
      const offX = rect.left + (rect.width - renderedW) / 2;
      const offY = rect.top + (rect.height - renderedH) / 2;
      const px = base.x + (base.cx - offX) / scale;
      const py = base.y + (base.cy - offY) / scale;
      const nx = px - ((px - base.x) * newW) / base.w;
      const ny = py - ((py - base.y) * newH) / base.h;
      setView(clampView({ x: nx, y: ny, w: newW, h: newH }));
      return;
    }
    if (drag.current) {
      const d = drag.current;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (Math.hypot(dx, dy) > 5) d.moved = true;
      // Convert pixel delta to viewBox units using the meet-scale
      const scale = Math.min(rect.width / view.w, rect.height / view.h);
      setView((prev) =>
        clampView({
          x: d.vbX - dx / scale,
          y: d.vbY - dy / scale,
          w: prev.w,
          h: prev.h,
        }),
      );
    }
  };

  const endPointer = (e: ReactPointerEvent<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) {
      window.setTimeout(() => {
        drag.current = null;
      }, 0);
    }
  };

  const zoom = PH_MAP_W / view.w;

  const interesting = useMemo(() => {
    if (!selected) return null;
    const reg = REGIONS[selected];
    const discovered = profile.discoveredRegions.includes(selected);
    const creatures = ENEMY_ORDER.filter((id) => ENEMIES[id]?.regionId === selected);
    const seenCount = creatures.filter((id) => profile.seenEnemies.includes(id)).length;
    const stories = STORY_SEEDS.filter((s) => s.regionId === selected);
    const doneCount = stories.filter((s) => profile.completedChapters.includes(s.id)).length;
    return { reg, discovered, creatures, seenCount, stories, doneCount };
  }, [selected, profile.discoveredRegions, profile.seenEnemies, profile.completedChapters]);

  const discoveredCount = profile.discoveredRegions.length;
  const chosenChar: CharacterId = isCharacterUnlocked(selectedChar, profile) ? selectedChar : "babaylan";
  const unlockedHeroes = Object.values(CHARACTERS).filter((c) => isCharacterUnlocked(c.id, profile));

  const handleRegionClick = (id: string) => {
    if (drag.current?.moved) return;
    setSelected(id as RegionId);
  };

  return (
    <MenuFrame bg="/art/maps/map-dagat.svg">
      <TopBar {...chrome} t={t} lang={lang} profile={profile} onBack={onBack} showGold />

      <header className="mb-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.32em] text-[#8bead8]/90">
              <CompassIcon className="h-4 w-4" />
              {t("mapa.eyebrow")}
            </p>
            <h1 className="mt-1 font-display text-3xl font-black text-[#fff3c4] sm:text-4xl">
              {t("mapa.title")}
            </h1>
          </div>
          <div className="min-w-[170px] rounded-2xl border border-[#8bead8]/25 bg-black/40 px-3.5 py-2">
            <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8bead8]/85">
              <span>{t("mapa.exploreProgress")}</span>
              <span>
                {discoveredCount}/{Object.keys(REGIONS).length}
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-black/60">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2f8a8a] via-[#8bead8] to-[#ffe6a3] transition-[width] duration-500"
                style={{ width: `${(discoveredCount / Object.keys(REGIONS).length) * 100}%` }}
              />
            </div>
          </div>
        </div>
        <p className="mt-1.5 max-w-3xl text-sm text-[#f4ead2]/65">{t("mapa.sub")}</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
        {/* MAP */}
        <div className="relative min-w-0 overflow-hidden rounded-3xl border border-[#8bead8]/25 bg-[#04121a] shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(80,170,190,0.22),transparent_62%)]" />
          {/* compass rose */}
          <div className="pointer-events-none absolute bottom-3 right-3 hidden h-20 w-20 opacity-45 sm:block">
            <svg viewBox="0 0 100 100" className="h-full w-full">
              <circle cx="50" cy="50" r="44" fill="none" stroke="#8bead8" strokeWidth="1.4" strokeDasharray="3 5" />
              <circle cx="50" cy="50" r="30" fill="none" stroke="#8bead8" strokeWidth="1" />
              <path d="M50 8 L56 44 L92 50 L56 56 L50 92 L44 56 L8 50 L44 44 Z" fill="#8bead8" opacity="0.22" />
              <path d="M50 16 L54 46 L84 50 L54 54 L50 84 L46 54 L16 50 L46 46 Z" fill="none" stroke="#8bead8" strokeWidth="1.3" />
              <text x="50" y="20" textAnchor="middle" fontSize="10" fill="#c9fff5" fontWeight="700">N</text>
            </svg>
          </div>

          {/* overlays */}
          <div className="absolute left-3 top-3 z-10 flex flex-col gap-1.5">
            <button
              type="button"
              data-map-control
              onClick={() => zoomAt(1.35)}
              aria-label={t("mapa.zoomIn")}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#8bead8]/35 bg-[#04100d]/85 text-lg font-bold text-[#c9fff5] shadow-lg transition hover:border-[#8bead8]"
            >
              +
            </button>
            <button
              type="button"
              data-map-control
              onClick={() => zoomAt(1 / 1.35)}
              aria-label={t("mapa.zoomOut")}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#8bead8]/35 bg-[#04100d]/85 text-lg font-bold text-[#c9fff5] shadow-lg transition hover:border-[#8bead8]"
            >
              −
            </button>
            <button
              type="button"
              data-map-control
              onClick={() => setView({ x: 0, y: 0, w: PH_MAP_W, h: PH_MAP_H })}
              aria-label={t("mapa.reset")}
              title={t("mapa.reset")}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#8bead8]/35 bg-[#04100d]/85 text-[#c9fff5] shadow-lg transition hover:border-[#8bead8]"
            >
              ⟲
            </button>
          </div>

          <div className="absolute right-3 top-3 z-10 flex flex-col gap-1 rounded-xl border border-white/10 bg-[#04100d]/80 px-2.5 py-2 text-[10px] font-semibold text-[#f4ead2]/75 backdrop-blur-sm">
            <span className="flex items-center gap-1.5">
              <i className="inline-block h-2.5 w-2.5 rounded-sm bg-[#8bead8]" />
              {t("mapa.discoveredLegend")}
            </span>
            <span className="flex items-center gap-1.5">
              <i className="inline-block h-2.5 w-2.5 rounded-sm border border-white/25 bg-[#1c2c30]" />
              {t("mapa.undiscoveredLegend")}
            </span>
          </div>

          <div className="flex h-[430px] items-center justify-center sm:h-[560px] lg:h-[calc(100vh-250px)] lg:min-h-[430px]">
            <svg
              ref={svgRef}
              viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
              preserveAspectRatio="xMidYMid meet"
              className="h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
              role="img"
              aria-label={t("mapa.title")}
              onWheel={onWheel}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endPointer}
              onPointerCancel={endPointer}
              onPointerLeave={endPointer}
            >
              <defs>
                <filter id="mapGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="10" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <radialGradient id="oceanGrad" cx="0.5" cy="0.4" r="0.7">
                  <stop offset="0" stopColor="#0f3d4a" />
                  <stop offset="0.65" stopColor="#082433" />
                  <stop offset="1" stopColor="#04121a" />
                </radialGradient>
                <pattern id="mapGrid" width="50" height="50" patternUnits="userSpaceOnUse">
                  <path d="M50 0H0V50" fill="none" stroke="#8bead8" strokeOpacity="0.06" strokeWidth="1.2" />
                </pattern>
              </defs>
              <rect x="-60" y="-60" width={PH_MAP_W + 120} height={PH_MAP_H + 120} fill="url(#oceanGrad)" />
              <rect x="-60" y="-60" width={PH_MAP_W + 120} height={PH_MAP_H + 120} fill="url(#mapGrid)" />

              {/* Region shapes */}
              {PH_REGION_SHAPES.map((shape) => {
                const reg = REGIONS[shape.id as RegionId];
                if (!reg) return null;
                const isSelected = selected === shape.id;
                const isHover = hover === shape.id;
                const isDiscovered = profile.discoveredRegions.includes(shape.id as RegionId);
                return (
                  <g key={shape.id}>
                    <path
                      d={shape.d}
                      data-region={shape.id}
                      fillRule="evenodd"
                      fill={isDiscovered ? reg.color : "#1b2d31"}
                      fillOpacity={isSelected ? 0.98 : isHover ? 0.82 : isDiscovered ? 0.62 : 0.72}
                      stroke={isSelected ? "#fff3c6" : isDiscovered ? reg.color : "#5b7b82"}
                      strokeOpacity={isSelected ? 1 : 0.55}
                      strokeWidth={(isSelected ? 4.5 : 1.8) / Math.sqrt(zoom)}
                      vectorEffect="non-scaling-stroke"
                      className="cursor-pointer transition-[fill-opacity] duration-150"
                      filter={isSelected ? "url(#mapGlow)" : undefined}
                      onClick={() => handleRegionClick(shape.id)}
                      onPointerEnter={() => setHover(shape.id as RegionId)}
                      onPointerLeave={() => setHover((h) => (h === shape.id ? null : h))}
                    />
                  </g>
                );
              })}

              {/* Landmark pins for discovered regions + selected region */}
              {PH_REGION_SHAPES.map((shape) => {
                const reg = REGIONS[shape.id as RegionId];
                if (!reg) return null;
                const discovered = profile.discoveredRegions.includes(shape.id as RegionId);
                const isSelected = selected === shape.id;
                if (!discovered && !isSelected) return null;
                return reg.landmarks.map((lm, i) => (
                  <g key={shape.id + i} transform={`translate(${lm.x} ${lm.y})`}>
                    <circle r={isSelected ? 13 : 8} fill={reg.color} opacity={0.25} />
                    <path
                      d="M0 -9 L7 0 L0 9 L-7 0 Z"
                      fill={discovered ? "#fff3c6" : "transparent"}
                      stroke="#fff3c6"
                      strokeWidth={2}
                      opacity={discovered ? 0.95 : 0.5}
                    />
                  </g>
                ));
              })}

              {/* Region labels */}
              {PH_REGION_SHAPES.map((shape) => {
                const reg = REGIONS[shape.id as RegionId];
                if (!reg) return null;
                const [lx, ly] = LABEL_POS[shape.id] ?? [shape.cx, shape.cy];
                const isSelected = selected === shape.id;
                const discovered = profile.discoveredRegions.includes(shape.id as RegionId);
                return (
                  <text
                    key={shape.id + "-label"}
                    data-label={shape.id}
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    fontSize={shape.id === "ncr" ? 24 : 31}
                    fontWeight={isSelected ? 800 : 700}
                    fill={isSelected ? "#fff3c6" : discovered ? "#f4ead2" : "#a9c2c8"}
                    stroke="#04121a"
                    strokeWidth={8}
                    paintOrder="stroke"
                    pointerEvents="none"
                    className="font-display"
                  >
                    {reg.label}
                  </text>
                );
              })}
            </svg>
          </div>

          <p className="border-t border-white/10 bg-[#04100d]/60 px-3 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-[#c9fff5]/60">
            {t("mapa.zoomHint")}
          </p>
        </div>

        {/* SIDE PANEL */}
        <div className="min-w-0 lg:sticky lg:top-4 lg:self-start">
          {!selected || !interesting ? (
            <div className="rounded-3xl border border-white/10 bg-black/40 p-8 text-center backdrop-blur-sm">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#8bead8]/40 bg-[#8bead8]/10 text-[#8bead8]">
                <MapIcon className="h-7 w-7" />
              </span>
              <p className="mt-3 text-sm text-[#f4ead2]/70">{t("mapa.selectRegion")}</p>
            </div>
          ) : (
            <article className="thin-scroll overflow-hidden rounded-3xl border border-[#8bead8]/25 bg-gradient-to-b from-[#0e262c] to-[#07120f] shadow-[0_24px_70px_rgba(0,0,0,0.5)] lg:max-h-[calc(100vh-230px)] lg:overflow-y-auto">
              <div
                className="relative px-5 pb-4 pt-5"
                style={{
                  background: `linear-gradient(160deg, ${interesting.reg.color}33, transparent 70%)`,
                }}
              >
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em]">
                  <span className="rounded-full border border-white/15 bg-black/35 px-2.5 py-1 text-[#f4ead2]/80">
                    {interesting.reg.islandGroup}
                  </span>
                  <span className="rounded-full border border-white/15 bg-black/35 px-2.5 py-1 text-[#f4ead2]/80">
                    {interesting.reg.culturalGroups.slice(0, 2).join(" · ")}
                  </span>
                  {interesting.discovered ? (
                    <span className="rounded-full bg-[#2f8a62]/35 px-2.5 py-1 text-[#a9f2c8]">
                      <CheckIcon className="mr-1 inline h-3 w-3" />
                      {t("mapa.discoveredLegend")}
                    </span>
                  ) : (
                    <span className="rounded-full bg-black/50 px-2.5 py-1 text-[#f4ead2]/55">
                      <LockIcon className="mr-1 inline h-3 w-3" />
                      {t("mapa.undiscoveredLegend")}
                    </span>
                  )}
                </div>
                <h2 className="mt-2 font-display text-2xl font-black text-[#fff3c4] sm:text-3xl">
                  {loc(interesting.reg.nameL, lang)}
                </h2>
                <p className="mt-1 text-[13px] leading-relaxed text-[#f4ead2]/75">
                  {loc(interesting.reg.blurbL, lang)}
                </p>
              </div>

              <div className="space-y-4 p-5 pt-2">
                {/* Peoples */}
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#8bead8]/80">
                    {t("mapa.peoples")}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {interesting.reg.culturalGroups.map((g) => (
                      <span
                        key={g}
                        className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[11px] text-[#f4ead2]/80"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                {interesting.discovered ? (
                  <>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#8bead8]/80">
                        {t("mapa.folklore")}
                      </p>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[#f4ead2]/85">
                        {loc(interesting.reg.folkloreL, lang)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#8bead8]/80">
                        {t("mapa.landmarks")}
                      </p>
                      <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                        {interesting.reg.landmarks.map((lm, i) => (
                          <div
                            key={i}
                            className="rounded-xl border border-white/10 bg-black/25 p-2.5"
                          >
                            <p className="flex items-start gap-1.5 text-xs font-bold text-[#fff3d6]">
                              <span className="mt-0.5 text-[#ffd166]">◆</span>
                              {loc(lm.nameL, lang)}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-[#f4ead2]/65">
                              {loc(lm.descL, lang)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="rounded-xl border border-[#8bead8]/20 bg-[#8bead8]/[0.06] px-3 py-2.5 text-xs leading-relaxed text-[#c9fff5]/80">
                    {t("mapa.undiscoveredHint")}
                  </p>
                )}

                {/* Discovery reward */}
                <div
                  className={`rounded-xl border px-3 py-2 text-[11px] leading-relaxed ${
                    interesting.discovered
                      ? "border-[#7ee0a8]/30 bg-[#7ee0a8]/[0.06] text-[#a9f2c8]"
                      : "border-[#ffd166]/25 bg-[#ffd166]/[0.06] text-[#ffe6a3]/85"
                  }`}
                >
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em]">
                    {t("result.rewards")}
                  </p>
                  <p className="mt-0.5">
                    {interesting.discovered ? t("mapa.rewardClaimed") : t("mapa.rewardHint")}
                  </p>
                </div>

                {/* Creatures */}
                <div>
                  <div className="flex items-end justify-between gap-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#8bead8]/80">
                      {t("mapa.creatures")}
                    </p>
                    <span className="text-[10px] font-semibold text-[#f4ead2]/50">
                      {t("mapa.creaturesSeen", {
                        seen: interesting.seenCount,
                        total: interesting.creatures.length,
                      })}
                    </span>
                  </div>
                  {interesting.discovered ? (
                    <div className="thin-scroll mt-1.5 flex max-h-44 flex-wrap gap-1.5 overflow-y-auto pr-1">
                      {interesting.creatures.map((id) => {
                        const seen = profile.seenEnemies.includes(id);
                        if (!seen) {
                          return (
                            <span
                              key={id}
                              className="rounded-full border border-white/5 bg-black/25 px-2.5 py-1 text-[11px] italic text-[#f4ead2]/35"
                            >
                              {t("mapa.unknownCreature")}
                            </span>
                          );
                        }
                        const e = ENEMIES[id];
                        return (
                          <span
                            key={id}
                            className={`rounded-full border px-2.5 py-1 text-[11px] ${
                              e.boss
                                ? "border-[#ff8a3d]/45 bg-[#ff8a3d]/10 text-[#ffd9a8]"
                                : "border-white/10 bg-black/30 text-[#f4ead2]/80"
                            }`}
                          >
                            {e.boss ? "★ " : ""}
                            {enemyName(id, lang)}
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-1.5 text-[11px] italic text-[#f4ead2]/40">
                      {interesting.creatures.length} {t("mapa.creatures")} · {t("mapa.undiscoveredLegend")}
                    </p>
                  )}
                </div>

                {/* Hero quick pick */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f4ead2]/60">
                    {t("mapa.hero")}
                    <select
                      value={chosenChar}
                      onChange={(e) => onSelectChar(e.target.value)}
                      className="ml-2 rounded-lg border border-white/15 bg-[#04100d] px-2 py-1 text-xs font-semibold normal-case tracking-normal text-[#fff3d6] outline-none focus:border-[#f2c14e]"
                    >
                      {unlockedHeroes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {loc(c.nameL, lang)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <span className="text-[11px] font-semibold text-[#ffe6a3]">
                    {t("mapa.storiesDone", {
                      done: interesting.doneCount,
                      total: interesting.stories.length,
                    })}
                  </span>
                </div>

                {/* Stories */}
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#8bead8]/80">
                    {t("mapa.stories")}
                  </p>
                  <div className="mt-1.5 space-y-1.5">
                    {interesting.stories.map((s) => {
                      const ch = getChapterDef(s.id);
                      const unlocked = isChapterUnlocked(s.id, profile);
                      const done = profile.completedChapters.includes(s.id);
                      return (
                        <div
                          key={s.id}
                          className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 ${
                            done
                              ? "border-[#2f8a62]/40 bg-[#2f8a62]/[0.08]"
                              : unlocked
                                ? "border-white/10 bg-black/30"
                                : "border-white/5 bg-black/20 opacity-70"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onOpenStory(s.id)}
                            className="min-w-0 flex-1 text-left"
                          >
                            <p className="truncate text-[13px] font-bold text-[#fff3d6]">
                              #{s.index} · {loc(s.titleL, lang)}
                            </p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10px] text-[#f4ead2]/55">
                              <span>{loc(ACT_TITLES[s.act], lang)}</span>
                              <span className="text-[#ffd166]">{STAR(s.difficulty)}</span>
                              <span>
                                {t("alamat.boss")}: {enemyName(s.bossId, lang)}
                              </span>
                            </p>
                          </button>
                          {done ? (
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2f8a62]/40 text-[#a9f2c8]">
                              <CheckIcon className="h-3.5 w-3.5" />
                            </span>
                          ) : unlocked ? (
                            <button
                              type="button"
                              onClick={() => onStart(s.id, chosenChar)}
                              className="flex shrink-0 items-center gap-1 rounded-full border border-[#f2c14e]/50 bg-[#f2c14e]/15 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffe6a3] transition hover:bg-[#f2c14e] hover:text-[#1a0e03]"
                              title={ch?.objectiveL ? loc(ch.objectiveL, lang) : undefined}
                            >
                              <SwordsIcon className="h-3 w-3" />
                              {t("mapa.play")}
                            </button>
                          ) : (
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 text-[#f4ead2]/45">
                              <LockIcon className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenStory(interesting.stories[0]?.id ?? "s001")}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8bead8] hover:underline"
                  >
                    {t("title.alamat")} · {t("mapa.stories")}
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Sources */}
                <details className="rounded-xl border border-white/10 bg-black/25 p-2.5">
                  <summary className="cursor-pointer text-[10px] font-bold uppercase tracking-[0.22em] text-[#8bead8]/75">
                    {t("mapa.sources")}
                  </summary>
                  <ul className="mt-1.5 space-y-1 text-[11px] leading-snug text-[#f4ead2]/60">
                    {interesting.reg.sources.map((src, i) => (
                      <li key={i}>• {src}</li>
                    ))}
                  </ul>
                </details>
              </div>
            </article>
          )}
        </div>
      </div>
    </MenuFrame>
  );
}
