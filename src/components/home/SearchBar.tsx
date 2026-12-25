"use client";

import { ChevronDown, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill, place } from "@/i18n/fill";
import type { SearchMode, SearchRow } from "@/lib/data";

type Labels = Pick<Dictionary, "search" | "types" | "places">;
type Band = [min: number, max: number | null];

const MODES: SearchMode[] = ["buy", "rent", "off-plan"];
const M = 1_000_000;
const K = 1_000;
const BANDS: Record<SearchMode, Band[]> = {
  buy: [[0, 2 * M], [2 * M, 5 * M], [5 * M, 10 * M], [10 * M, null]],
  rent: [[0, 100 * K], [100 * K, 200 * K], [200 * K, 400 * K], [400 * K, null]],
  "off-plan": [[0, 1.5 * M], [1.5 * M, 3 * M], [3 * M, 10 * M], [10 * M, null]],
};

function Field({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  const id = useId();
  return (
    <div className="relative rounded-2xl transition-colors hover:bg-white/45">
      <label htmlFor={id} className="pointer-events-none absolute start-4 top-2.5 text-[0.8125rem] text-ink/75">{label}</label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-16 w-full cursor-pointer appearance-none truncate rounded-2xl bg-transparent ps-4 pe-9 pt-6 pb-1.5 text-base font-medium text-ink"
      >
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute end-3.5 bottom-4 size-4 text-ink/70" strokeWidth={1.8} />
    </div>
  );
}

export function SearchBar({ ask, rows, locale, t }: { ask?: React.ReactNode; rows: SearchRow[]; locale: Locale; t: Labels }) {
  const router = useRouter();
  const s = t.search;
  const [mode, setMode] = useState<SearchMode>("buy");
  const [area, setArea] = useState("");
  const [type, setType] = useState("");
  const [beds, setBeds] = useState("");
  const [band, setBand] = useState("");

  const inMode = useMemo(() => rows.filter((r) => r.mode === mode), [rows, mode]);
  const areas = useMemo(
    () => [...new Set(inMode.map((r) => r.area))].map((a) => ({ value: a, label: place(t, a) })).sort((a, b) => a.label.localeCompare(b.label, locale)),
    [inMode, t, locale],
  );
  const types = useMemo(() => [...new Set(inMode.flatMap((r) => r.types))], [inMode]);

  const count = useMemo(() => {
    const [min, max] = band ? BANDS[mode][Number(band)] : [0, null];
    return inMode.filter((r) => {
      if (area && r.area !== area) return false;
      if (type && !r.types.includes(type)) return false;
      if (beds === "0" && r.bedsMin !== 0) return false;
      if (beds && beds !== "0" && (r.bedsMax === null || r.bedsMax < Number(beds))) return false;
      return r.price >= min && (max === null || r.price <= max);
    }).length;
  }, [inMode, area, type, beds, band, mode]);

  const short = (n: number) => (n >= M ? fill(s.million, { n: n / M }) : fill(s.thousand, { n: n / K }));
  const bandLabel = ([min, max]: Band) =>
    max === null ? fill(s.over, { a: short(min) }) : min === 0 ? fill(s.under, { a: short(max) }) : fill(s.between, { a: short(min), b: short(max) });

  function switchMode(next: SearchMode) {
    const available = rows.filter((r) => r.mode === next);
    setMode(next);
    setBand(""); // each mode has its own price bands
    if (!available.some((r) => r.area === area)) setArea("");
    if (!available.some((r) => r.types.includes(type))) setType("");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (count > 0) {
      if (area) q.set("area", area);
      if (type) q.set("type", type);
      if (beds) q.set("beds", beds);
      if (band) {
        const [min, max] = BANDS[mode][Number(band)];
        if (min) q.set("min", String(min));
        if (max) q.set("max", String(max));
      }
    }
    router.push(href(locale, `/${mode}/`) + (q.size ? `?${q}` : ""));
  }

  const plural = mode === "off-plan" ? s.showProjects : s.show;
  const action = count === 0 ? s.none : count === 1 ? plural.one : fill(plural.many, { n: count });

  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label={s.label}
      className="rounded-panel border border-white/60 bg-paper/78 p-2.5 shadow-lift backdrop-blur-xl backdrop-saturate-150 sm:p-3"
    >
      <div role="group" aria-label={s.label} className="flex gap-1">
        {MODES.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => switchMode(m)}
            className={`min-h-11 rounded-full px-5 text-[0.9375rem] font-medium transition-colors duration-200 ${mode === m ? "bg-ink text-paper" : "text-ink/80 hover:bg-white/60 hover:text-ink"}`}
          >
            {s.tabs[m]}
          </button>
        ))}
        {ask}
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-x-1 lg:grid-cols-[1.35fr_1fr_0.8fr_1.1fr_auto] lg:items-center">
        <Field label={s.area} value={area} onChange={setArea}>
          <option value="">{s.anyArea}</option>
          {areas.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
        </Field>
        <Field label={s.type} value={type} onChange={setType}>
          <option value="">{s.anyType}</option>
          {types.map((v) => <option key={v} value={v}>{(t.types[v] ?? v).replace(/^./, (c) => c.toUpperCase())}</option>)}
        </Field>
        <Field label={s.beds} value={beds} onChange={setBeds}>
          <option value="">{s.anyBeds}</option>
          <option value="0">{s.studio}</option>
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{fill(s.plus, { n })}</option>)}
        </Field>
        <Field label={`${s.price} (AED)`} value={band} onChange={setBand}>
          <option value="">{s.anyPrice}</option>
          {BANDS[mode].map((b, i) => <option key={i} value={i}>{bandLabel(b)}</option>)}
        </Field>
        <button
          type="submit"
          className="col-span-2 mt-1.5 flex min-h-14 items-center justify-center gap-2.5 rounded-full bg-clay-deep px-7 text-base font-medium text-white transition-colors duration-300 hover:bg-ink lg:col-span-1 lg:mt-0 lg:ms-2 lg:min-w-56"
        >
          <Search aria-hidden className="size-4.5" strokeWidth={1.9} />
          <span aria-live="polite">{action}</span>
        </button>
      </div>
    </form>
  );
}
