"use client";

import { useMemo, useState } from "react";
import type { Dictionary } from "@/i18n";
import { fill } from "@/i18n/fill";
import { MapView, type Pin } from "./MapView";

export interface Place { key: string; lat: number; lng: number; name: string }

/** Results grouped by where they are: pick a marker, see what is there. */
export function MapResults<T>({ items, where, render, label, count, note, t }: {
  items: T[]; where: (x: T) => Place | null; render: (x: T) => React.ReactNode; label: (group: T[], name: string) => string; count: { one: string; many: string }; note: string; t: Pick<Dictionary, "map">;
}) {
  const [active, setActive] = useState<string[]>([]);
  const groups = useMemo(() => {
    const g = new Map<string, { place: Place; items: T[] }>();
    for (const x of items) {
      const p = where(x);
      if (!p) continue;
      const at = g.get(p.key) ?? { place: p, items: [] };
      at.items.push(x);
      g.set(p.key, at);
    }
    return g;
  }, [items, where]);
  const pins = useMemo<Pin[]>(() => [...groups.values()].map(({ place: p, items: l }) => ({ ...p, label: label(l, p.name), count: l.length })), [groups, label]);
  const picked = active.map((k) => groups.get(k)).filter((g) => !!g);
  const list = picked.length ? picked.flatMap((g) => g.items) : items;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
      <div className="min-w-0">
        <MapView pins={pins} active={active} onPick={setActive} many={count.many} label={t.map.label} loading={t.map.loading} failed={t.map.failed} className="h-[min(70vh,26rem)] lg:h-[40rem]" />
        <p className="mt-3 text-[0.8125rem] text-muted">{note}</p>
      </div>
      <div className="flex min-h-0 min-w-0 flex-col lg:h-[40rem]">
        <div className="flex min-h-11 items-center justify-between gap-4 px-2">
          <p aria-live="polite" className="font-medium">{picked.length ? <>{picked.length === 1 && <>{picked[0].place.name} · </>}<span className="font-normal text-muted">{list.length === 1 ? count.one : fill(count.many, { n: list.length })}</span></> : <span className="font-normal text-muted">{t.map.pick}</span>}</p>
          {picked.length > 0 && <button type="button" onClick={() => setActive([])} className="shrink-0 py-2 text-[0.9375rem] underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{t.map.showAll}</button>}
        </div>
        <ul tabIndex={0} aria-label={t.map.label} className="mt-2 min-h-0 flex-1 space-y-1 overflow-y-auto max-lg:max-h-[28rem]">
          {list.map((x, i) => <li key={i}>{render(x)}</li>)}
        </ul>
      </div>
    </div>
  );
}
