"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MapInstance, Marker } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";

export interface Pin { key: string; lat: number; lng: number; label: string; name: string; /** How many results are at this pin. */ count?: number }

const NONE: string[] = [];
const STYLE = "https://tiles.openfreemap.org/styles/positron";

/** A MapLibre map on OpenFreeMap tiles: free, no key, commercial use allowed. Loaded only when it is shown. */
export function MapView({ pins, active = NONE, onPick, many = "{n}", label, loading, failed, className = "", zoom = 13.5 }: {
  pins: Pin[]; active?: string[]; onPick?: (keys: string[]) => void; /** Names a group of pins, such as "{n} homes here". */ many?: string; label: string; loading: string; failed: string; className?: string; zoom?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MapInstance | null>(null);
  const markers = useRef<{ keys: string[]; el: HTMLElement; marker: Marker }[]>([]);
  const lib = useRef<typeof import("maplibre-gl") | null>(null);
  const pick = useRef(onPick);
  const on = useRef(active);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => { pick.current = onPick; }, [onPick]);

  useEffect(() => {
    let gone = false;
    const el = box.current;
    if (!el) return;
    const start = async () => {
      try {
        lib.current = (await import("maplibre-gl")).default as unknown as typeof import("maplibre-gl");
        if (gone) return;
        // Joins Arabic letters and sets them right to left. Without it Arabic place names are unreadable.
        if (lib.current.getRTLTextPluginStatus() === "unavailable") lib.current.setRTLTextPlugin(`${location.origin}/map/rtl-text.js`, true).catch(() => {});
        const m = new lib.current.Map({ container: el, style: STYLE, center: [54.6, 24.6], zoom: 8, attributionControl: { compact: true }, cooperativeGestures: true, dragRotate: false });
        m.addControl(new lib.current.NavigationControl({ showCompass: false }), "bottom-right");
        m.on("error", () => { if (!m.isStyleLoaded() && !gone) setState((s) => (s === "ready" ? s : "failed")); });
        m.on("load", () => { if (!gone) setState("ready"); });
        map.current = m;
      } catch {
        if (!gone) setState("failed"); // no WebGL
      }
    };
    // Wait until the map is near the screen; most visitors never scroll to it.
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); void start(); } }, { rootMargin: "300px" });
    seen.observe(el);
    return () => { gone = true; seen.disconnect(); map.current?.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    const m = map.current, gl = lib.current;
    if (state !== "ready" || !m || !gl) return;
    const fit = (l: Pin[], maxZoom: number, duration: number) => {
      const b = new gl.LngLatBounds();
      l.forEach((p) => b.extend([p.lng, p.lat]));
      m.fitBounds(b, { padding: { top: 70, bottom: 50, left: 60, right: 60 }, maxZoom, duration });
    };
    const draw = () => {
      // Pins whose labels would overlap at this zoom become one, showing how many results it holds.
      const groups: { x: number; y: number; w: number; pins: Pin[] }[] = [];
      for (const p of pins) {
        const { x, y } = m.project([p.lng, p.lat]), w = p.label.length * 7.5 + 30;
        const near = groups.find((g) => Math.abs(g.x - x) < (g.w + w) / 2 && Math.abs(g.y - y) < 32);
        if (near) near.pins.push(p);
        else groups.push({ x, y, w, pins: [p] });
      }
      const focused = markers.current.find((k) => k.el === document.activeElement)?.keys[0];
      markers.current.forEach((k) => k.marker.remove());
      markers.current = groups.map(({ pins: l }) => {
        const el = document.createElement(pick.current ? "button" : "div");
        const keys = l.map((p) => p.key), n = l.reduce((sum, p) => sum + (p.count ?? 1), 0);
        el.className = "map-pin";
        el.dir = "auto";
        el.textContent = l.length > 1 ? String(n) : l[0].label;
        if (pick.current) {
          el.setAttribute("type", "button");
          el.setAttribute("aria-label", l.length > 1 ? many.replace("{n}", String(n)) : `${l[0].name}: ${l[0].label}`);
          el.addEventListener("click", (e) => {
            e.stopPropagation();
            pick.current?.(keys);
            if (l.length > 1) fit(l, 16, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 700);
          });
        } else el.setAttribute("aria-hidden", "true");
        el.toggleAttribute("data-active", keys.some((k) => on.current.includes(k)));
        return { keys, el, marker: new gl.Marker({ element: el, anchor: "bottom" }).setLngLat([l[0].lng, l[0].lat]).addTo(m) };
      });
      if (focused) markers.current.find((k) => k.keys.includes(focused))?.el.focus({ preventScroll: true });
    };
    if (pins.length === 1) m.jumpTo({ center: [pins[0].lng, pins[0].lat], zoom });
    else if (pins.length) fit(pins, 13, 0);
    draw();
    m.on("zoomend", draw);
    return () => { m.off("zoomend", draw); };
  }, [pins, state, zoom, many]);

  useEffect(() => {
    on.current = active;
    markers.current.forEach((k) => k.el.toggleAttribute("data-active", k.keys.some((x) => active.includes(x))));
  }, [active]);

  return (
    <div role="region" aria-label={label} dir="ltr" className={`relative isolate overflow-hidden rounded-panel bg-sand ${className}`}>
      {/* Sized, not positioned: the library sets its own position on this element. */}
      <div ref={box} className="h-full w-full" />
      {state !== "ready" && (
        <p role="status" className="pointer-events-none absolute inset-0 grid place-items-center bg-sand p-6 text-center text-ink/75">{state === "failed" ? failed : loading}</p>
      )}
    </div>
  );
}
