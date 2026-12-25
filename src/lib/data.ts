/**
 * The only file that knows where content comes from.
 *
 * Today it reads the JSON in src/data. To connect a CRM or listing feed, replace the body of
 * these functions with a fetch and map the response to the types in ./types. Pages and
 * components call these functions and never import the JSON themselves.
 */
import agents from "@/data/agents.json";
import areas from "@/data/areas.json";
import home from "@/data/home.json";
import insights from "@/data/insights.json";
import listings from "@/data/listings.json";
import media from "@/data/media.json";
import projects from "@/data/projects.json";
import services from "@/data/services.json";
import type { Agent, Area, Article, Listing, Project, Service } from "./types";

const local = new Set<string>(media);

/** Photos saved in public/media are served by us; the rest still load from the current site. */
export const mediaUrl = (path: string) =>
  local.has(path) ? `/media${path}` : `https://impalarealestate.com${path}`;

export async function getListings(): Promise<Listing[]> {
  return listings as unknown as Listing[];
}
export async function getProjects(): Promise<Project[]> {
  return projects as Project[];
}
export async function getAreas(): Promise<Area[]> {
  return areas as Area[];
}
export async function getAgents(): Promise<Agent[]> {
  return agents as Agent[];
}
export async function getServices(): Promise<Service[]> {
  return services as Service[];
}

const pick = <T>(all: T[], keys: string[], key: (x: T) => string) =>
  keys.map((k) => all.find((x) => key(x) === k)).filter((x): x is T => Boolean(x));

/** Everything the homepage shows. The selection itself is edited in src/data/home.json. */
export async function getHome() {
  const [allListings, allProjects] = await Promise.all([getListings(), getProjects()]);
  return {
    ...home,
    listings: pick(allListings, home.listings, (l) => l.id),
    projects: pick(allProjects, home.projects, (p) => p.slug),
    insights: pick(insights as Article[], home.insights, (a) => a.slug),
  };
}

export type SearchMode = "buy" | "rent" | "off-plan";
export interface SearchRow {
  mode: SearchMode;
  area: string;
  types: string[];
  bedsMin: number | null;
  bedsMax: number | null;
  price: number;
}

/** A small index of every home, so the search bar can count matches without a request. */
export async function getSearchIndex(): Promise<SearchRow[]> {
  const [l, p] = await Promise.all([getListings(), getProjects()]);
  return [
    ...l.map((h): SearchRow => ({
      mode: h.purpose === "sale" ? "buy" : "rent",
      area: h.area,
      types: [h.type],
      bedsMin: h.beds,
      bedsMax: h.beds,
      price: h.price,
    })),
    ...p.map((h): SearchRow => ({
      mode: "off-plan",
      area: h.area || h.emirate,
      types: h.types.map((t) => t.replace(/s$/, "")),
      bedsMin: h.bedsMin,
      bedsMax: h.bedsMax,
      price: h.priceFrom,
    })),
  ];
}
