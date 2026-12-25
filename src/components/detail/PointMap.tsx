"use client";

import { useMemo } from "react";
import type { Dictionary } from "@/i18n";
import { MapView } from "@/components/browse/MapView";

/** One marked place, with a link out to Google Maps for directions. */
export function PointMap({ lat, lng, name, note, link, zoom, t }: { lat: number; lng: number; name: string; note?: string; link?: string; zoom?: number; t: Dictionary["map"] }) {
  const pins = useMemo(() => [{ key: "one", lat, lng, label: name, name }], [lat, lng, name]);
  return (
    <div>
      <MapView pins={pins} zoom={zoom} label={`${t.label}: ${name}`} loading={t.loading} failed={t.failed} className="h-[22rem] lg:h-[27rem]" />
      <p className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-[0.875rem] text-muted">
        <span>{note}</span>
        <a href={link ?? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`} target="_blank" rel="noopener" className="text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{t.google}</a>
      </p>
    </div>
  );
}
