"use client";

import { LayoutGrid, Map as MapIcon, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import type { Dictionary } from "@/i18n";
import { fill } from "@/i18n/fill";
import { Select, type Option } from "@/components/ui/Select";
import { whatsapp } from "@/lib/format";
import { useQuery } from "./useQuery";

export interface Field { key: string; label: string; options: Option[] }

interface Props<T> {
  t: Pick<Dictionary, "filters">;
  fields: Field[];
  sorts: Option[];
  items: T[];
  count: { one: string; many: string };
  phone: string;
  render: (item: T) => React.ReactNode;
  itemKey: (item: T) => string;
  map: (items: T[]) => React.ReactNode;
  /** Grid columns for the cards. */
  grid?: string;
  page?: number;
}

/** Filters, sorting, the count and the grid or map switch. The caller filters and sorts. */
export function Shell<T>({ t, fields, sorts, items, count, phone, render, itemKey, map, grid = "sm:grid-cols-2 lg:grid-cols-3", page = 18 }: Props<T>) {
  const f = t.filters;
  const { get, set } = useQuery();
  const [open, setOpen] = useState(false);
  const [limit, setLimit] = useState(page);
  const active = fields.filter((x) => get(x.key)).length;
  const onMap = get("view") === "map";
  const clear = () => set(Object.fromEntries(fields.map((x) => [x.key, ""])));
  const n = items.length;
  const shown = items.slice(0, limit);

  return (
    <div className="shell pb-18 lg:pb-28">
      <div className="rounded-panel bg-sand p-2.5 sm:p-3">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full font-medium lg:hidden"
        >
          <SlidersHorizontal aria-hidden className="size-4.5" strokeWidth={1.7} />
          {open ? f.hide : f.show}{!open && active > 0 && ` (${active})`}
        </button>
        <div role="group" aria-label={f.title} className={`${open ? "grid" : "hidden"} grid-cols-2 gap-2 max-lg:mt-2 lg:flex`}>
          {fields.map((x) => (
            <Select key={x.key} label={x.label} value={get(x.key)} options={x.options} className="min-w-0 lg:flex-1" onChange={(v) => { set({ [x.key]: v }); setLimit(page); }} />
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex items-center gap-4">
          <h2 aria-live="polite" className="text-lg font-medium">{n === 1 ? count.one : fill(count.many, { n })}</h2>
          {active > 0 && <button type="button" onClick={clear} className="py-1.5 text-[0.9375rem] underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{f.clear}</button>}
        </div>
        <div className="flex items-center gap-2 max-sm:w-full max-sm:justify-between">
          <label className="flex min-w-0 items-center gap-2 text-[0.9375rem]">
            <span className="text-muted max-sm:sr-only">{f.sort}</span>
            <select value={get("sort")} onChange={(e) => set({ sort: e.target.value })} className="h-11 min-w-0 cursor-pointer rounded-full max-sm:w-full border border-ink/20 bg-transparent px-4 font-medium hover:border-ink">
              {sorts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
          <div role="group" aria-label={f.view} className="flex shrink-0 rounded-full bg-sand p-1">
            {([["", f.grid, LayoutGrid], ["map", f.map, MapIcon]] as const).map(([v, label, Icon]) => (
              <button key={v} type="button" aria-pressed={onMap === (v === "map")} onClick={() => set({ view: v })} className={`flex h-9 items-center gap-2 rounded-full px-3 text-[0.875rem] sm:px-4 font-medium transition-colors ${onMap === (v === "map") ? "bg-paper shadow-sm" : "text-ink/75 hover:text-ink"}`}>
                <Icon aria-hidden className="size-4" strokeWidth={1.7} />{label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {n === 0 ? (
        <div className="mt-8 rounded-panel border border-line px-6 py-16 text-center">
          <p className="display display-sm text-[1.75rem]">{f.none}</p>
          <p className="mx-auto mt-3 max-w-[48ch] text-muted">{f.noneText}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={clear} className="min-h-12 rounded-full bg-ink px-6 font-medium text-paper transition-colors hover:bg-clay-deep">{f.clear}</button>
            <a href={whatsapp(phone)} target="_blank" rel="noopener" className="grid min-h-12 place-items-center rounded-full border border-ink/20 px-6 font-medium hover:border-ink">{f.ask}</a>
          </div>
        </div>
      ) : onMap ? (
        <div className="mt-6">{map(items)}</div>
      ) : (
        <>
          <ul className={`mt-8 grid gap-x-7 gap-y-12 ${grid}`}>
            {shown.map((x) => <li key={itemKey(x)}>{render(x)}</li>)}
          </ul>
          {n > limit && (
            <div className="mt-14 text-center">
              <button type="button" onClick={() => setLimit(limit + page)} className="min-h-13 rounded-full border border-ink/20 px-8 font-medium transition-colors hover:border-ink">
                {fill(f.more, { n: Math.min(page, n - limit) })}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
