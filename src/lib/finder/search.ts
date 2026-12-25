import { getListings, getProjectDetail, getProjects, isResidential } from "@/lib/data";
import type { Listing, Project } from "@/lib/types";

export interface Filters {
  purpose?: "buy" | "rent" | "off-plan";
  areas?: string[];
  emirate?: string;
  type?: string;
  /** Exact, unless `bedsUp` is set. 0 is a studio. */
  beds?: number;
  bedsUp?: boolean;
  baths?: number;
  minPrice?: number;
  maxPrice?: number;
  minSize?: number;
  /** Latest handover year, or 0 for homes that are ready now. Projects only. */
  by?: number;
  sort?: "low" | "high" | "large";
  /** Refs the visitor has already seen. */
  exclude?: string[];
}

export type Item = { kind: "home"; ref: string; home: Listing } | { kind: "project"; ref: string; project: Project; /** Published starting price for the size asked about. */ bedFrom: number | null };

export type Relaxed = "beds" | "price" | "area" | "type";
export interface Result { items: Item[]; relaxed: Relaxed[] }

/** How many near misses are enough. */
const CLOSE = 3;
const OFFICE = ["office", "retail"];
export const cost = (i: Item) => (i.kind === "home" ? i.home.price : (i.bedFrom ?? i.project.priceFrom));
const size = (i: Item) => (i.kind === "home" ? i.home.sizeSqft : 0);
const emirateOf = (i: Item) => (i.kind === "home" ? i.home.emirate : i.project.emirate);
export const areaOf = (i: Item) => (i.kind === "home" ? i.home.area : i.project.area || i.project.emirate);

export const homeItem = (home: Listing): Item => ({ kind: "home", ref: `home:${home.id}`, home });

/** The lowest published price for one bedroom count, when the developer gives one. */
async function bedFrom(p: Project, beds?: number) {
  if (beds === undefined) return null;
  const d = await getProjectDetail(p.slug);
  const row = d?.beds.find((b) => (b.label === "Studio" ? 0 : parseInt(b.label)) === beds);
  return row?.price?.[0] ?? null;
}
export const projectItem = async (project: Project, beds?: number): Promise<Item> => ({ kind: "project", ref: `project:${project.slug}`, project, bedFrom: await bedFrom(project, beds) });

/** Finds one home or project by its ref. Returns null for anything that isn't in the data. */
export async function find(ref: string): Promise<Item | null> {
  const [kind, id] = ref.split(":");
  if (kind === "home") {
    const home = (await getListings()).find((l) => l.id === id);
    return home ? homeItem(home) : null;
  }
  const project = kind === "project" ? (await getProjects()).find((p) => p.slug === id) : undefined;
  return project ? projectItem(project) : null;
}

function fits(i: Item, f: Filters) {
  if (f.exclude?.includes(i.ref)) return false;
  if (f.areas?.length && !f.areas.includes(areaOf(i))) return false;
  if (f.emirate && emirateOf(i) !== f.emirate) return false;
  if (f.minPrice && cost(i) < f.minPrice) return false;
  if (f.maxPrice && cost(i) > f.maxPrice) return false;
  if (i.kind === "home") {
    const h = i.home;
    return (!f.type || h.type === f.type) && (f.beds === undefined || (f.bedsUp ? h.beds >= f.beds : h.beds === f.beds)) &&
      (!f.baths || h.baths >= f.baths) && (!f.minSize || h.sizeSqft >= f.minSize) && (f.by === undefined || (f.by === 0 && !h.offPlan));
  }
  const p = i.project;
  if (f.type && !(p.commercial ? [...p.types, ...Object.keys(p.commercial.units)] : p.types).includes(f.type)) return false;
  if (f.beds !== undefined && !((p.bedsMax ?? -1) >= f.beds && (f.bedsUp || (p.bedsMin ?? 99) <= f.beds))) return false;
  if (f.baths || f.minSize) return false; // not published per project
  // The starting price may be for a smaller home, so it can't show that this size is within budget.
  if (f.maxPrice && f.beds !== undefined && i.bedFrom === null && (p.bedsMin ?? 0) < f.beds) return false;
  if (f.by !== undefined) {
    const year = Number(p.handover?.match(/\d{4}/)?.[0]);
    if (f.by === 0 ? !p.ready : !p.ready && !(year <= f.by)) return false;
  }
  return true;
}

/**
 * Exact matches first. When there are none, it gives up one wish at a time until it has a few homes
 * and says which wishes went, so an answer never passes off a near miss as a match.
 */
export async function search(f: Filters): Promise<Result> {
  const [listings, projects] = await Promise.all([getListings(), getProjects()]);
  const office = Boolean(f.type && OFFICE.includes(f.type));
  const homes = f.purpose === "off-plan" || office ? [] : listings.filter((l) => l.purpose === (f.purpose === "rent" ? "rent" : "sale")).sort((a, b) => b.listedOn.localeCompare(a.listedOn)).map(homeItem);
  const plans = f.purpose === "rent" ? [] : await Promise.all(projects.filter((p) => (office ? p.commercial : isResidential(p))).map((p) => projectItem(p, f.beds)));
  const all = [...homes, ...plans];

  const pick = (g: Filters) => {
    const hits = all.filter((i) => fits(i, g));
    const own = hits.filter((i) => i.kind === "home");
    // Impala's own homes answer a buyer first; projects fill in when there are none.
    const list = f.purpose !== "off-plan" && own.length ? own : hits;
    const by = { low: (a: Item, b: Item) => cost(a) - cost(b), high: (a: Item, b: Item) => cost(b) - cost(a), large: (a: Item, b: Item) => size(b) - size(a) };
    return f.sort ? list.sort(by[f.sort]) : list;
  };

  const exact = pick(f);
  if (exact.length) return { items: exact, relaxed: [] };

  const looser = f.maxPrice && f.maxPrice * 1.1;
  const near = all.find((i) => f.areas?.includes(areaOf(i)));
  const wide: Filters = { ...f, areas: undefined, emirate: f.emirate ?? (near && emirateOf(near)) };
  const sized = f.beds !== undefined;
  const steps: ([Filters, Relaxed[]] | false | undefined | 0)[] = [
    looser && [{ ...f, maxPrice: looser }, ["price"]],
    sized && [{ ...f, bedsUp: true }, ["beds"]],
    sized && looser && [{ ...f, bedsUp: true, maxPrice: looser }, ["beds", "price"]],
    Boolean(f.type) && [{ ...f, type: undefined }, ["type"]],
    f.areas?.length && [wide, ["area"]],
    (f.maxPrice || f.minPrice) && [{ ...f, maxPrice: undefined, minPrice: undefined }, ["price"]],
    f.areas?.length && sized && [{ ...wide, bedsUp: true }, ["area", "beds"]],
  ];
  const items: Item[] = [], relaxed = new Set<Relaxed>();
  for (const step of steps) {
    if (!step || items.length >= CLOSE) continue;
    const [g, gone] = step;
    const hits = pick(g).filter((i) => !items.some((x) => x.ref === i.ref));
    // Nearest price first when the budget had to give.
    if (gone.includes("price")) hits.sort((a, b) => cost(a) - cost(b));
    if (!hits.length) continue;
    items.push(...hits.slice(0, items.length ? 1 : 2));
    gone.forEach((r) => relaxed.add(r));
  }
  return { items, relaxed: [...relaxed] };
}

/** The page on the site that lists the same homes, or null when it can't show the same filters. */
export function listPath(f: Filters, items: Item[]) {
  if (!items.length) return null;
  const own = items[0].kind === "home";
  const base = own ? (f.purpose === "rent" ? "/rent/" : "/buy/") : f.type && OFFICE.includes(f.type) ? "/commercial/" : "/off-plan/";
  const q = new URLSearchParams();
  if (f.areas?.length === 1 && base !== "/commercial/") q.set("area", f.areas[0]);
  if (!own && f.emirate) q.set("emirate", f.emirate);
  if (f.type) q.set("type", f.type);
  if (f.beds !== undefined && base !== "/commercial/") q.set("beds", String(Math.min(f.beds, 5)));
  if (f.minPrice) q.set("min", String(f.minPrice));
  if (f.maxPrice) q.set("max", String(f.maxPrice));
  if (own && f.baths) q.set("baths", String(f.baths));
  if (own && f.minSize) q.set("size", String(f.minSize));
  if (!own && f.by !== undefined) q.set("by", f.by === 0 ? "ready" : String(f.by));
  if (f.sort && !(f.sort === "large" && !own)) q.set("sort", f.sort);
  return `${base}${q.size ? `?${q}` : ""}`;
}
