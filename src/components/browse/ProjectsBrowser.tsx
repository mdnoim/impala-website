"use client";

import { useCallback, useMemo } from "react";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill, place } from "@/i18n/fill";
import { CommercialCard } from "@/components/cards/CommercialCard";
import { PrimeCard, bandLabel } from "@/components/cards/PrimeCard";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { useUi } from "@/components/ui/UiProvider";
import type { Project } from "@/lib/types";
import { MapResults } from "./MapResults";
import { MiniRow } from "./MiniRow";
import { Shell, type Field } from "./Shell";
import { areaOptions, cap, compact, stepOptions } from "./options";
import { useQuery } from "./useQuery";

export type ProjectsText = Pick<Dictionary, "filters" | "map" | "types" | "places" | "search" | "offPlan" | "project" | "commercial" | "prime">;

const M = 1_000_000;
const STEPS = [M, 1.5 * M, 2 * M, 3 * M, 5 * M, 10 * M, 20 * M, 50 * M];
const year = (p: Project) => (p.ready ? 0 : Number(p.handover?.match(/\d{4}/)?.[0] ?? 9999));
/** Orders "Q2 2029" and "February 2028" by quarter; a bare year counts as its end. */
const when = (p: Project) => {
  const q = p.handover?.match(/Q([1-4])/i);
  const m = p.handover?.match(/^[a-z]{3}/i) ? new Date(`${p.handover.slice(0, 3)} 1 2000`).getMonth() : null;
  return year(p) * 4 + (q ? Number(q[1]) : m !== null && !Number.isNaN(m) ? Math.floor(m / 3) + 1 : 4);
};

export function ProjectsBrowser({ projects, kind = "homes", phone, locale, t }: { projects: Project[]; kind?: "homes" | "commercial" | "prime"; phone: string; locale: Locale; t: ProjectsText }) {
  const f = t.filters;
  const office = kind === "commercial";
  const prime = kind === "prime";

  const { get } = useQuery();
  const { currency } = useUi();
  const [emirate, area, type, beds, min, max, by, band, sort] = ["emirate", "area", "type", "beds", "min", "max", "by", "band", "sort"].map(get);

  const fields: Field[] = useMemo(() => [
    { key: "emirate", label: f.emirate, options: areaOptions(projects.map((p) => p.emirate), t, locale) },
    ...(office
      ? [{ key: "type", label: f.use, options: [{ value: "", label: f.any }, { value: "office", label: t.commercial.kinds.office }, { value: "retail", label: t.commercial.kinds.retail }] }]
      : [
          { key: "area", label: f.area, options: areaOptions(projects.filter((p) => !emirate || p.emirate === emirate).map((p) => p.area || p.emirate), t, locale) },
          { key: "type", label: f.type, options: [{ value: "", label: f.any }, ...["apartment", "villa", "townhouse", "penthouse", "duplex"].map((v) => ({ value: v, label: cap(t.types[v]) }))] },
          { key: "beds", label: f.beds, options: [{ value: "", label: f.any }, { value: "0", label: f.studio }, ...[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: fill(f.plus, { n }) }))] },
        ]),
    ...(prime
      ? [{ key: "band", label: t.search.price, options: [{ value: "", label: f.any }, ...[...new Set(projects.map((p) => p.prime?.band).filter((b): b is string => Boolean(b)))].sort((a, b) => parseInt(a) - parseInt(b)).map((b) => ({ value: b, label: bandLabel(b, t) }))] }]
      : [
          { key: "min", label: `${f.min} (AED)`, options: stepOptions(STEPS, min, f.noMin, t) },
          { key: "max", label: `${f.max} (AED)`, options: stepOptions(STEPS, max, f.noMax, t) },
        ]),
    { key: "by", label: f.handover, options: [{ value: "", label: f.any }, { value: "ready", label: f.ready }, ...["2027", "2028", "2029", "2030", "2031"].map((y) => ({ value: y, label: y }))] },
  ], [projects, office, prime, emirate, locale, t, f, min, max]);

  const items = useMemo(() => {
    const kinds = (p: Project) => (p.commercial ? Object.keys(p.commercial.units) : p.types);
    const hit = projects.filter((p) =>
      (!emirate || p.emirate === emirate) && (!area || (p.area || p.emirate) === area) && (!type || (office ? kinds(p) : p.types).includes(type)) &&
      (!beds || (beds === "0" ? p.bedsMin === 0 : (p.bedsMax ?? -1) >= Number(beds))) &&
      (!band || p.prime?.band === band) && (!min || p.priceFrom >= Number(min)) && (!max || p.priceFrom <= Number(max)) &&
      (!by || (by === "ready" ? p.ready : !p.ready && year(p) <= Number(by))));
    // Prime homes are published by band, so they sort by it too.
    const cost = (p: Project) => (prime ? parseInt(p.prime?.band ?? "0") : p.priceFrom);
    const order: Record<string, (a: Project, b: Project) => number> = { low: (a, b) => cost(a) - cost(b), high: (a, b) => cost(b) - cost(a), soon: (a, b) => when(a) - when(b) };
    return sort in order ? hit.sort(order[sort]) : hit;
  }, [projects, office, prime, emirate, area, type, beds, min, max, by, band, sort]);

  const where = useCallback((p: Project) => (p.lat && p.lng ? { key: p.slug, lat: p.lat, lng: p.lng, name: p.name } : null), []);
  const label = useCallback((g: Project[]) => (prime && g[0].prime?.band ? bandLabel(g[0].prime.band, t) : compact(g[0].priceFrom, currency, t)), [prime, currency, t]);

  return (
    <Shell
      t={t} fields={fields} items={items} count={f.projects} phone={phone} itemKey={(p) => p.slug} grid={prime ? "sm:grid-cols-2" : undefined}
      sorts={[{ value: "", label: t.project.sortDefault }, { value: "low", label: f.low }, { value: "high", label: f.high }, { value: "soon", label: f.soon }]}
      render={(p) => (office ? <CommercialCard project={p} locale={locale} t={t} /> : prime ? <PrimeCard project={p} locale={locale} t={t} /> : <ProjectCard project={p} locale={locale} t={t} />)}
      map={(list) => (
        <MapResults
          items={list} where={where} label={label} count={t.map.projectsHere} note={t.offPlan.renders} t={t}
          render={(p) => <MiniRow href={href(locale, `/projects/${p.slug}/`)} image={p.image} title={p.name} sub={place(t, p.area || p.emirate)} price={prime && p.prime?.band ? bandLabel(p.prime.band, t) : p.priceFrom} />}
        />
      )}
    />
  );
}
