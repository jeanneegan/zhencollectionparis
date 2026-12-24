"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/app/artists/[slug]/data";

type City = {
  id: string;
  names: Record<Locale, string>;
  coordinates: [number, number];
  copies: number[];
};

const demoCities: City[] = [
  { id: "paris", names: { zh: "巴黎", fr: "Paris", en: "Paris" }, coordinates: [2.3522, 48.8566], copies: [1, 32, 45, 85, 125, 350] },
  { id: "beijing", names: { zh: "北京", fr: "Pékin", en: "Beijing" }, coordinates: [116.4074, 39.9042], copies: [6, 56, 109] },
  { id: "new-york", names: { zh: "纽约", fr: "New York", en: "New York" }, coordinates: [-74.006, 40.7128], copies: [18, 156] },
  { id: "shenzhen", names: { zh: "深圳", fr: "Shenzhen", en: "Shenzhen" }, coordinates: [114.0579, 22.5431], copies: [67, 180, 290] },
  { id: "milan", names: { zh: "米兰", fr: "Milan", en: "Milan" }, coordinates: [9.19, 45.4642], copies: [23, 95, 215] },
  { id: "hong-kong", names: { zh: "香港", fr: "Hong Kong", en: "Hong Kong" }, coordinates: [114.1694, 22.3193], copies: [12] },
];

type Projection = {
  (coordinates: [number, number]): [number, number] | null;
  rotate(value: [number, number, number]): Projection;
  clipAngle(value: number): Projection;
  scale(): number;
  scale(value: number): Projection;
  translate(value: [number, number]): Projection;
  fitExtent(extent: [[number, number], [number, number]], object: unknown): Projection;
};

type GeoApi = {
  geoOrthographic: () => Projection;
  geoNaturalEarth1: () => Projection;
  geoPath: (projection: Projection, context?: CanvasRenderingContext2D) => (object: unknown) => void;
  geoGraticule10: () => unknown;
  geoDistance: (a: [number, number], b: [number, number]) => number;
};

type TopoApi = {
  feature: (topology: unknown, object: unknown) => unknown;
};

declare global {
  interface Window {
    d3?: GeoApi;
    topojson?: TopoApi;
  }
}

const scriptLoaders = new Map<string, Promise<void>>();

function loadLocalScript(src: string): Promise<void> {
  const cached = scriptLoaders.get(src);
  if (cached) return cached;

  const loading = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing?.dataset.loaded === "true") {
      resolve();
      return;
    }

    const script = existing ?? document.createElement("script");
    script.src = src;
    script.async = false;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error(`Could not load ${src}`));
    if (!existing) document.head.append(script);
  });
  scriptLoaders.set(src, loading);
  return loading;
}

const copyCity = new Map(demoCities.flatMap((city) => city.copies.map((copy) => [copy, city] as const)));

const copyLabels: Record<Locale, {
  section: string;
  kicker: string;
  title: string;
  subtitle: string;
  demo: string;
  mapView: string;
  globeView: string;
  mapHelp: string;
  zoomIn: string;
  zoomOut: string;
  reset: string;
  cityList: string;
  allCities: string;
  cities: string;
  collected: string;
  notCollected: string;
  calendar: string;
  calendarIntro: (count: number) => string;
  edition: string;
  date: string;
  city: string;
  dateNote: string;
  calendarHelp: string;
  noCity: string;
}> = {
  zh: {
    section: "全球收藏",
    kicker: "COLLECTION · 收藏",
    title: "全球收藏地图",
    subtitle: "一件作品，连接不同城市。",
    demo: "设计预览 · 示例数据，不代表真实收藏记录",
    mapView: "世界地图",
    globeView: "旋转地球",
    mapHelp: "拖动地图探索 · 选择城市查看作品",
    zoomIn: "放大地图",
    zoomOut: "缩小地图",
    reset: "重置地图",
    cityList: "收藏城市",
    allCities: "全部城市",
    cities: "个城市",
    collected: "示例收藏",
    notCollected: "尚无公开收藏",
    calendar: "收藏日历",
    calendarIntro: (count) => `正式版次为 ${count} 份 · 此处为闰年日历设计预览`,
    edition: "版次编号",
    date: "对应日期",
    city: "公开城市",
    dateNote: "日期仅用于日历编号展示，不代表藏家的实际生日。",
    calendarHelp: "选择日期查看版次编号和示例城市；选择城市可高亮对应版次。",
    noCity: "暂无经确认可公开的收藏城市。",
  },
  fr: {
    section: "Collection mondiale",
    kicker: "COLLECTION · ZCP",
    title: "Carte des collections",
    subtitle: "Une œuvre relie des villes différentes.",
    demo: "Aperçu de conception · Données indicatives, sans lien avec les collections réelles",
    mapView: "Carte du monde",
    globeView: "Globe rotatif",
    mapHelp: "Faire glisser pour explorer · Choisir une ville",
    zoomIn: "Agrandir la carte",
    zoomOut: "Réduire la carte",
    reset: "Réinitialiser la carte",
    cityList: "Villes de collection",
    allCities: "Toutes les villes",
    cities: "villes",
    collected: "Collections indicatives",
    notCollected: "Aucune collection publique",
    calendar: "Calendrier de collection",
    calendarIntro: (count) => `Tirage réel de ${count} exemplaires · Aperçu du calendrier bissextile`,
    edition: "Numéro d’exemplaire",
    date: "Date correspondante",
    city: "Ville publiée",
    dateNote: "La date sert à la numérotation du calendrier, pas à indiquer l’anniversaire du collectionneur.",
    calendarHelp: "Choisir une date pour consulter le numéro et la ville indicative. Choisir une ville pour mettre ses exemplaires en évidence.",
    noCity: "Aucune ville de collection confirmée pour publication.",
  },
  en: {
    section: "Global collection",
    kicker: "COLLECTION · ZCP",
    title: "Global collection map",
    subtitle: "One artwork connects cities around the world.",
    demo: "Design preview · Illustrative data, not actual collection records",
    mapView: "World map",
    globeView: "Rotating globe",
    mapHelp: "Drag to explore · Select a city",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    reset: "Reset map",
    cityList: "Collection cities",
    allCities: "All cities",
    cities: "cities",
    collected: "Illustrative collections",
    notCollected: "No public collection records",
    calendar: "collection calendar",
    calendarIntro: (count) => `The actual edition has ${count} copies · Preview of a leap-year calendar`,
    edition: "Edition number",
    date: "Calendar date",
    city: "Public city",
    dateNote: "Dates are for calendar numbering only and do not represent collectors’ birthdays.",
    calendarHelp: "Select a date to see its edition number and illustrative city. Select a city to highlight its editions.",
    noCity: "No confirmed collection cities are cleared for publication.",
  },
};

function CalendarDaysTotal() {
  return (
    <span className="whitespace-nowrap">
      365<sup className="ml-px text-[0.58em] font-normal leading-none">+1</sup>
    </span>
  );
}

function formatCalendarDate(day: number, locale: Locale): string {
  const date = new Date(Date.UTC(2024, 0, day));
  return new Intl.DateTimeFormat(
    locale === "zh" ? "zh-CN" : locale === "fr" ? "fr-FR" : "en-GB",
    { month: "long", day: "numeric", timeZone: "UTC" },
  ).format(date);
}

export function EditionCollectionExperience({
  locale,
  editionTotal,
  previewMode,
}: {
  locale: Locale;
  editionTotal: number;
  previewMode: boolean;
}) {
  const labels = copyLabels[locale];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const redrawMapRef = useRef<(() => void) | null>(null);
  const [selected, setSelected] = useState(1);
  const [activeCity, setActiveCity] = useState<string | null>(null);
  const [mode, setMode] = useState<"world" | "globe">("world");
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);
  const shownCities = useMemo(() => previewMode ? demoCities : [], [previewMode]);
  const displayedDays = previewMode ? 366 : Math.max(editionTotal, 1);
  const collectedCopies = previewMode ? copyCity.size : 0;
  const selectedCity = previewMode ? copyCity.get(selected) : undefined;
  const selectedCityName = selectedCity?.names[locale] ?? "—";
  const selectedIsCollected = Boolean(selectedCity);

  const calendarDays = useMemo(
    () => Array.from({ length: displayedDays }, (_, index) => index + 1),
    [displayedDays],
  );

  const [zoom, setZoom] = useState(1);
  const mapStateRef = useRef({ mode, zoom, selected, activeCity });
  useEffect(() => {
    mapStateRef.current = { mode, zoom, selected, activeCity };
  }, [mode, zoom, selected, activeCity]);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        await loadLocalScript("/edition/passport-map/array.js");
        await loadLocalScript("/edition/passport-map/geo.js");
        await loadLocalScript("/edition/passport-map/topo.js");
        const response = await fetch("/edition/passport-map/land.json");
        if (!response.ok) throw new Error("Map data unavailable");
        const topology: unknown = await response.json();
        if (!cancelled) {
          const land = window.topojson?.feature(
            topology,
            (topology as { objects?: { land?: unknown } }).objects?.land,
          );
          if (land) setMapReady(true);
          else setMapError(true);
        }
      } catch {
        if (!cancelled) setMapError(true);
      }
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const d3 = window.d3;
    const topo = window.topojson;
    if (!canvas || !mapReady || !d3 || !topo) return;
    let land: unknown;
    let width = 0;
    let height = 0;
    let pins: { id: string; x: number; y: number }[] = [];
    const rotation: [number, number, number] = [-10, -22, 0];
    let offset: [number, number] = [0, 0];
    let drag: { x: number; y: number; startX: number; startY: number; moved: boolean } | null = null;
    const context = canvas.getContext("2d");
    if (!context) return;

    const draw = () => {
      if (!land || !width || !height) return;
      const current = mapStateRef.current;
      canvas.dataset.mapMode = current.mode;
      context.clearRect(0, 0, width, height);
      const projection = current.mode === "globe"
        ? d3.geoOrthographic()
            .rotate(rotation)
            .clipAngle(90)
            .scale(Math.min(width, height) * 0.43 * current.zoom)
            .translate([width / 2 + offset[0], height / 2 + offset[1]])
        : (() => {
            const world = d3.geoNaturalEarth1().fitExtent(
              [[15, 40], [width - 15, height - 25]],
              { type: "Sphere" },
            );
            return world
              .scale(world.scale() * current.zoom)
              .translate([width / 2 + offset[0], height / 2 + offset[1]]);
          })();
      const path = d3.geoPath(projection, context);
      context.beginPath();
      path({ type: "Sphere" });
      context.fillStyle = current.mode === "globe" ? "#fafaf9" : "#f5f5f4";
      context.fill();
      if (current.mode === "globe") {
        context.strokeStyle = "#cfc8ba";
        context.lineWidth = 1;
        context.stroke();
        context.beginPath();
        path(d3.geoGraticule10());
        context.strokeStyle = "#e4dfd5";
        context.stroke();
      }
      context.beginPath();
      path(land);
      context.fillStyle = "#d6d3d1";
      context.fill();

      pins = [];
      const center: [number, number] = [-rotation[0], -rotation[1]];
      shownCities.forEach((city) => {
        if (current.mode === "globe" && d3.geoDistance(center, city.coordinates) > Math.PI / 2) return;
        const point = projection(city.coordinates);
        if (!point || point[0] < 0 || point[0] > width || point[1] < 0 || point[1] > height) return;
        const [x, y] = point;
        const highlighted = current.activeCity === city.id || selectedCity?.id === city.id;
        const radius = highlighted ? 7 : 5;
        context.beginPath();
        context.arc(x, y, radius + 3, 0, Math.PI * 2);
        context.fillStyle = highlighted ? "#ab815044" : "#ffffffaa";
        context.fill();
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fillStyle = highlighted ? "#79562f" : "#ab8150";
        context.fill();
        pins.push({ id: city.id, x, y });
        if (width > 460 || highlighted) {
          context.font = "12px sans-serif";
          context.fillStyle = "#322f29";
          context.fillText(city.names[locale], x + 10, y - 8);
        }
      });
    };
    redrawMapRef.current = draw;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };
    const position = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      return [event.clientX - bounds.left, event.clientY - bounds.top] as const;
    };
    const hit = (x: number, y: number) =>
      pins
        .map((pin) => ({ ...pin, distance: Math.hypot(pin.x - x, pin.y - y) }))
        .filter((pin) => pin.distance < 18)
        .sort((a, b) => a.distance - b.distance)[0];
    const pointerDown = (event: PointerEvent) => {
      const [x, y] = position(event);
      drag = { x, y, startX: x, startY: y, moved: false };
      canvas.setPointerCapture(event.pointerId);
    };
    const pointerMove = (event: PointerEvent) => {
      const [x, y] = position(event);
      if (!drag) return;
      if (Math.hypot(x - drag.startX, y - drag.startY) > 4) drag.moved = true;
      if (!drag.moved) return;
      const dx = x - drag.x;
      const dy = y - drag.y;
      if (mapStateRef.current.mode === "globe") {
        rotation[0] += dx * 0.35 / mapStateRef.current.zoom;
        rotation[1] = Math.max(-85, Math.min(85, rotation[1] - dy * 0.35 / mapStateRef.current.zoom));
      } else {
        offset = [offset[0] + dx, offset[1] + dy];
      }
      drag.x = x;
      drag.y = y;
      draw();
    };
    const pointerUp = (event: PointerEvent) => {
      if (drag && !drag.moved) {
        const target = hit(...position(event));
        if (target) setActiveCity((current) => current === target.id ? null : target.id);
      }
      drag = null;
    };
    const pointerCancel = () => { drag = null; };

    const topologyResponse = fetch("/edition/passport-map/land.json");
    void topologyResponse.then((response) => response.json()).then((topology: unknown) => {
      if (canvas.isConnected) {
        land = topo.feature(topology, (topology as { objects?: { land?: unknown } }).objects?.land);
        resize();
      }
    });
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerup", pointerUp);
    canvas.addEventListener("pointercancel", pointerCancel);
    return () => {
      redrawMapRef.current = null;
      observer.disconnect();
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("pointerup", pointerUp);
      canvas.removeEventListener("pointercancel", pointerCancel);
    };
  }, [locale, mapReady, selectedCity, shownCities]);

  useEffect(() => {
    redrawMapRef.current?.();
  }, [mode, zoom, selected, activeCity]);

  const switchMapMode = (nextMode: "world" | "globe") => {
    mapStateRef.current = { ...mapStateRef.current, mode: nextMode };
    setMode(nextMode);
    redrawMapRef.current?.();
  };

  const selectCity = (cityId: string | null) => {
    setActiveCity(cityId);
    if (cityId) {
      const city = shownCities.find((cityItem) => cityItem.id === cityId);
      const firstCopy = city?.copies[0];
      if (firstCopy) setSelected(firstCopy);
    }
  };
  const chooseEdition = (copyNumber: number) => {
    setSelected(copyNumber);
    setActiveCity(copyCity.get(copyNumber)?.id ?? null);
  };

  return (
    <section
      aria-labelledby="edition-collection-title"
      className="mx-auto max-w-7xl border-t border-stone-200 px-6 py-14 md:px-10 md:py-16"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-stone-400">{labels.kicker}</p>
          <h2 id="edition-collection-title" className="mt-2 text-xl font-light tracking-tight text-stone-900 md:text-2xl">
            {labels.title}
          </h2>
          <p className="mt-2 text-sm text-stone-500">{labels.subtitle}</p>
        </div>
        <p className="max-w-md rounded-sm border border-stone-200 px-3 py-2 text-xs leading-relaxed text-stone-500">{labels.demo}</p>
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,2fr)_minmax(250px,1fr)]">
        <div className="relative min-h-[300px] overflow-hidden border border-stone-200 bg-stone-100 md:min-h-[400px]">
          <canvas
            ref={canvasRef}
            className="absolute inset-0 h-full w-full touch-none cursor-grab active:cursor-grabbing"
            aria-label={labels.title}
            role="img"
          />
          {!mapReady && (
            <p className="absolute inset-0 grid place-items-center text-sm text-stone-500">
              {mapError ? labels.notCollected : "…"}
            </p>
          )}
          <div className="absolute left-3 top-3 flex rounded-sm border border-stone-200 bg-white p-1">
            <button type="button" aria-pressed={mode === "world"} onClick={() => switchMapMode("world")} className={`px-3 py-1.5 text-xs ${mode === "world" ? "bg-stone-200 text-stone-900" : "text-stone-500"}`}>
              {labels.mapView}
            </button>
            <button type="button" aria-pressed={mode === "globe"} onClick={() => switchMapMode("globe")} className={`px-3 py-1.5 text-xs ${mode === "globe" ? "bg-stone-200 text-stone-900" : "text-stone-500"}`}>
              {labels.globeView}
            </button>
          </div>
          <div className="absolute bottom-3 right-3 flex flex-col divide-y divide-stone-200 overflow-hidden rounded-sm border border-stone-200 bg-white">
            <button type="button" aria-label={labels.zoomIn} onClick={() => setZoom((value) => Math.min(4, value * 1.25))} className="h-9 w-9 text-lg">+</button>
            <button type="button" aria-label={labels.zoomOut} onClick={() => setZoom((value) => Math.max(0.7, value / 1.25))} className="h-9 w-9 text-lg">−</button>
            <button type="button" aria-label={labels.reset} onClick={() => { setZoom(1); setMode("world"); setActiveCity(null); }} className="h-9 w-9 text-sm">⌂</button>
          </div>
          <p className="absolute bottom-3 left-3 max-w-[65%] text-[11px] text-stone-500">{labels.mapHelp}</p>
        </div>

        <aside aria-label={labels.cityList} className="min-w-0">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <strong className="block text-3xl font-light tabular-nums text-stone-900">{shownCities.length}</strong>
              <span className="text-xs text-stone-500">{labels.cities}</span>
            </div>
            <div>
              <strong className="block text-3xl font-light tabular-nums text-stone-900">{collectedCopies}<span className="text-base text-stone-400"> / {previewMode ? <CalendarDaysTotal /> : editionTotal}</span></strong>
              <span className="text-xs text-stone-500">{previewMode ? labels.collected : labels.notCollected}</span>
            </div>
          </div>
          <div className="mt-5 h-px bg-stone-200">
          <div className="h-full bg-[#ab8150]" style={{ width: `${previewMode ? (collectedCopies / 366) * 100 : 0}%` }} />
          </div>
          <div className="mt-6 flex items-center justify-between border-b border-stone-200 pb-2 text-sm font-medium">
            <span>{labels.cityList}</span>
            <button type="button" onClick={() => selectCity(null)} className="text-xs text-stone-500">{labels.allCities}</button>
          </div>
          {shownCities.length ? (
            <ul className="mt-1">
              {shownCities.map((city) => (
                <li key={city.id}>
                  <button
                    type="button"
                    aria-pressed={activeCity === city.id}
                    onClick={() => selectCity(activeCity === city.id ? null : city.id)}
                    className={`flex w-full items-center gap-2 border-b border-stone-200 px-1 py-2.5 text-left text-sm ${activeCity === city.id ? "bg-stone-100 text-stone-900" : "text-stone-700"}`}
                  >
                    <span aria-hidden className="h-2 w-2 rounded-full bg-[#ab8150]" />
                    <span>{city.names[locale]}</span>
                    <span className="ml-auto tabular-nums text-stone-500">{city.copies.length}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 text-sm leading-relaxed text-stone-500">{labels.noCity}</p>}
        </aside>
      </div>

      <div className="mt-14 border-t border-stone-200 pt-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-light tracking-tight text-stone-900 md:text-2xl">
              {locale === "fr" ? (
                <>{labels.calendar} · <CalendarDaysTotal /> jours</>
              ) : (
                <><CalendarDaysTotal /> {labels.calendar}</>
              )}
            </h2>
            <p className="mt-2 text-sm text-stone-500">{labels.calendarIntro(editionTotal)}</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-stone-500">
            <span className="inline-flex items-center gap-2"><i className="h-2 w-2 bg-[#ab8150]" />{labels.collected}</span>
            <span className="inline-flex items-center gap-2"><i className="h-2 w-2 bg-stone-200" />{labels.notCollected}</span>
          </div>
        </div>
        <div className="grid gap-8 xl:grid-cols-[minmax(0,2fr)_minmax(250px,1fr)]">
          <div
            aria-label={labels.calendar}
            className="grid grid-cols-10 gap-1 sm:grid-cols-14 md:grid-cols-20 lg:grid-cols-[repeat(31,minmax(0,1fr))]"
          >
            {calendarDays.map((day) => (
              <button
                key={day}
                type="button"
                aria-pressed={selected === day}
                aria-label={`${String(day).padStart(3, "0")} · ${formatCalendarDate(day, locale)} · ${copyCity.has(day) ? copyCity.get(day)?.names[locale] : labels.notCollected}`}
                onClick={() => chooseEdition(day)}
                className={`aspect-square min-h-6 rounded-[2px] border text-[7px] tabular-nums leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-900 sm:text-[8px] ${copyCity.has(day) && previewMode ? "border-[#ab8150] bg-[#ab8150] text-white" : "border-transparent bg-stone-200 text-stone-600"} ${selected === day ? "ring-2 ring-stone-800 ring-offset-1" : ""} ${activeCity && copyCity.get(day)?.id !== activeCity && copyCity.has(day) ? "opacity-35" : ""}`}
                title={`${String(day).padStart(3, "0")} · ${formatCalendarDate(day, locale)}`}
              >
                {String(day).padStart(3, "0")}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="h-fit border border-stone-200 bg-white p-5 md:p-6">
            <p className="text-xs text-[#8e6e45]">{selectedIsCollected ? labels.collected : labels.notCollected}</p>
            <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.15em] text-stone-400">{labels.edition}</p>
            <strong className="mt-1 block text-3xl font-light tracking-tight text-stone-900">
              {String(selected).padStart(3, "0")} / {previewMode ? <CalendarDaysTotal /> : displayedDays}
            </strong>
            <div className="mt-4 flex justify-between gap-3 border-t border-stone-200 py-3 text-sm">
              <span className="text-stone-500">{labels.date}</span>
              <strong className="font-medium">{formatCalendarDate(selected, locale)}</strong>
            </div>
            <div className="flex justify-between gap-3 border-t border-stone-200 py-3 text-sm">
              <span className="text-stone-500">{labels.city}</span>
              <strong className="font-medium">{selectedCityName}</strong>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-stone-400">{labels.dateNote}</p>
          </div>
        </div>
        <p className="mt-5 text-xs leading-relaxed text-stone-500">{labels.calendarHelp}</p>
      </div>
    </section>
  );
}
