"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MapInstance, Marker } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";

export interface Pin { key: string; lat: number; lng: number; label: string; name: string }

const STYLE = "https://tiles.openfreemap.org/styles/positron";

/** A MapLibre map on OpenFreeMap tiles: free, no key, commercial use allowed. Loaded only when it is shown. */
export function MapView({ pins, active, onPick, label, loading, failed, className = "", zoom = 13.5 }: {
  pins: Pin[]; active?: string; onPick?: (key: string) => void; label: string; loading: string; failed: string; className?: string; zoom?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MapInstance | null>(null);
  const markers = useRef<{ key: string; el: HTMLElement; marker: Marker }[]>([]);
  const lib = useRef<typeof import("maplibre-gl") | null>(null);
  const pick = useRef(onPick);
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
    markers.current.forEach((x) => x.marker.remove());
    markers.current = pins.map((p) => {
      const el = document.createElement(pick.current ? "button" : "div");
      el.className = "map-pin";
      el.textContent = p.label;
      if (pick.current) {
        el.setAttribute("type", "button");
        el.setAttribute("aria-label", `${p.name}: ${p.label}`);
        el.addEventListener("click", (e) => { e.stopPropagation(); pick.current?.(p.key); });
      } else el.setAttribute("aria-hidden", "true");
      return { key: p.key, el, marker: new gl.Marker({ element: el, anchor: "bottom" }).setLngLat([p.lng, p.lat]).addTo(m) };
    });
    if (pins.length === 1) m.jumpTo({ center: [pins[0].lng, pins[0].lat], zoom });
    else if (pins.length) {
      const b = new gl.LngLatBounds();
      pins.forEach((p) => b.extend([p.lng, p.lat]));
      m.fitBounds(b, { padding: { top: 70, bottom: 50, left: 60, right: 60 }, maxZoom: 13, duration: 0 });
    }
  }, [pins, state, zoom]);

  useEffect(() => {
    markers.current.forEach((x) => { x.el.toggleAttribute("data-active", x.key === active); x.el.style.zIndex = x.key === active ? "3" : ""; });
  }, [active, state, pins]);

  return (
    <div role="region" aria-label={label} dir="ltr" className={`relative isolate overflow-hidden rounded-panel bg-sand ${className}`}>
      <div ref={box} className="absolute inset-0" />
      {state !== "ready" && (
        <p role="status" className="pointer-events-none absolute inset-0 grid place-items-center bg-sand p-6 text-center text-ink/75">{state === "failed" ? failed : loading}</p>
      )}
    </div>
  );
}
