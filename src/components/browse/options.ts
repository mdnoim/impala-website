import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { fill, place } from "@/i18n/fill";
import type { Option } from "@/components/ui/Select";
import type { Currency } from "@/lib/format";
import site from "@/data/site.json";

type Text = Pick<Dictionary, "filters" | "places" | "search">;

export const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

/** "2.6M" or "85K", in the visitor's currency. */
export function compact(aed: number, currency: Currency, t: Pick<Dictionary, "search">) {
  const v = currency === "USD" ? aed / site.usdRate : aed;
  return v >= 999_500 ? fill(t.search.million, { n: Math.round(v / 100_000) / 10 }) : fill(t.search.thousand, { n: Math.round(v / 1000) });
}

export const areaOptions = (areas: string[], t: Text, locale: Locale): Option[] => [
  { value: "", label: t.filters.any },
  ...[...new Set(areas.filter(Boolean))].map((a) => ({ value: a, label: place(t, a) })).sort((a, b) => a.label.localeCompare(b.label, locale)),
];

/** Price steps, plus whatever value is already in the address if it isn't one of them. */
export function stepOptions(steps: number[], current: string, none: string, t: Pick<Dictionary, "search">): Option[] {
  const n = Number(current);
  const all = n > 0 && !steps.includes(n) ? [...steps, n].sort((a, b) => a - b) : steps;
  return [{ value: "", label: none }, ...all.map((v) => ({ value: String(v), label: compact(v, "AED", t) }))];
}
