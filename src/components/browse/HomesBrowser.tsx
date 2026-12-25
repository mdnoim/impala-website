"use client";

import { useCallback, useMemo } from "react";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill, homeTitle, place } from "@/i18n/fill";
import { ListingCard } from "@/components/cards/ListingCard";
import { useUi } from "@/components/ui/UiProvider";
import { number } from "@/lib/format";
import type { Home } from "@/lib/types";
import { MapResults } from "./MapResults";
import { MiniRow } from "./MiniRow";
import { Shell, type Field } from "./Shell";
import { areaOptions, cap, compact, stepOptions } from "./options";
import { useQuery } from "./useQuery";

export type BrowseText = Pick<Dictionary, "filters" | "map" | "listing" | "types" | "places" | "search">;

const M = 1_000_000;
const STEPS = {
  sale: [0.5 * M, M, 1.5 * M, 2 * M, 3 * M, 5 * M, 8 * M, 10 * M, 15 * M],
  rent: [50_000, 75_000, 100_000, 150_000, 200_000, 300_000, 400_000],
};

export function HomesBrowser({ homes, purpose, phone, locale, t }: { homes: Home[]; purpose: "sale" | "rent"; phone: string; locale: Locale; t: BrowseText }) {
  const f = t.filters;
  const { get } = useQuery();
  const { currency } = useUi();
  const [area, type, beds, baths, min, max, size, sort] = ["area", "type", "beds", "baths", "min", "max", "size", "sort"].map(get);

  const fields: Field[] = useMemo(() => [
    { key: "area", label: f.area, options: areaOptions(homes.map((h) => h.area), t, locale) },
    { key: "type", label: f.type, options: [{ value: "", label: f.any }, ...[...new Set(homes.map((h) => h.type))].map((v) => ({ value: v, label: cap(t.types[v] ?? v) }))] },
    { key: "beds", label: f.beds, options: [{ value: "", label: f.any }, { value: "0", label: f.studio }, ...[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: fill(f.plus, { n }) }))] },
    { key: "baths", label: f.baths, options: [{ value: "", label: f.any }, ...[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: fill(f.plus, { n }) }))] },
    { key: "min", label: `${f.min} (AED)`, options: stepOptions(STEPS[purpose], min, f.noMin, t) },
    { key: "max", label: `${f.max} (AED)`, options: stepOptions(STEPS[purpose], max, f.noMax, t) },
    { key: "size", label: f.size, options: [{ value: "", label: f.any }, ...[500, 1000, 1500, 2000, 3000, 4000].map((n) => ({ value: String(n), label: fill(f.sizeValue, { n: number(n, locale) }) }))] },
  ], [homes, purpose, locale, t, f, min, max]);

  const items = useMemo(() => {
    const hit = homes.filter((h) =>
      (!area || h.area === area) && (!type || h.type === type) &&
      (!beds || (beds === "0" ? h.beds === 0 : h.beds >= Number(beds))) && (!baths || h.baths >= Number(baths)) &&
      (!min || h.price >= Number(min)) && (!max || h.price <= Number(max)) && (!size || h.sizeSqft >= Number(size)));
    const by: Record<string, (a: Home, b: Home) => number> = {
      low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, large: (a, b) => b.sizeSqft - a.sizeSqft,
    };
    return hit.sort(by[sort] ?? ((a, b) => b.listedOn.localeCompare(a.listedOn)));
  }, [homes, area, type, beds, baths, min, max, size, sort]);

  const where = useCallback((h: Home) => h.location && {
    key: `${h.location.lat},${h.location.lng}`, lat: h.location.lat, lng: h.location.lng, name: h.location.exact ? h.building : place(t, h.area),
  }, [t]);
  const label = useCallback((g: Home[]) => (g.length > 1 ? String(g.length) : compact(g[0].price, currency, t)), [currency, t]);

  return (
    <Shell
      t={t} fields={fields} items={items} count={f.homes} phone={phone} itemKey={(h) => h.id}
      sorts={[{ value: "", label: f.newest }, { value: "low", label: f.low }, { value: "high", label: f.high }, { value: "large", label: f.large }]}
      render={(h) => <ListingCard listing={h} locale={locale} t={t} />}
      map={(list) => (
        <MapResults
          items={list} where={where} label={label} count={t.map.here} note={t.map.approx} t={t}
          render={(h) => <MiniRow href={href(locale, `/listing/${h.id}/`)} image={h.image} title={homeTitle(t, locale, h.beds, h.type)} sub={[h.building, place(t, h.area)].filter(Boolean).join(locale === "ar" ? "، " : ", ")} price={h.price} suffix={h.period ? t.listing.perYear : undefined} />}
        />
      )}
    />
  );
}
