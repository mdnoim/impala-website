/**
 * The only file that knows where content comes from.
 *
 * Today it reads the JSON in src/data. To connect a CRM or listing feed, replace the body of
 * these functions with a fetch and map the response to the types in ./types. Pages and
 * components call these functions and never import the JSON themselves.
 */
import areaGuides from "@/data/area-guides.json";
import agents from "@/data/agents.json";
import areas from "@/data/areas.json";
import home from "@/data/home.json";
import insightBodies from "@/data/insight-bodies.json";
import insights from "@/data/insights.json";
import legal from "@/data/legal.json";
import listings from "@/data/listings.json";
import market from "@/data/market.json";
import projectDetails from "@/data/project-details.json";
import projects from "@/data/projects.json";
import services from "@/data/services.json";
import type { Agent, Area, AreaGuide, Article, ArticleBody, Home, LegalPage, Listing, Market, Project, ProjectDetail, Service } from "./types";

export async function getListings(): Promise<Listing[]> {
  return listings as unknown as Listing[];
}
export async function getProjects(): Promise<Project[]> {
  return projects as unknown as Project[];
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

export async function getArticles(): Promise<Article[]> {
  return [...(insights as Article[])].sort((a, b) => b.updated.localeCompare(a.updated) || b.published.localeCompare(a.published));
}
export async function getArticleBody(slug: string) {
  return (insightBodies as unknown as Record<string, ArticleBody>)[slug];
}
export async function getProjectDetail(slug: string) {
  const d = (projectDetails as unknown as Record<string, ProjectDetail>)[slug];
  // The source sometimes lists the same picture again at smaller sizes.
  return d && { ...d, images: d.images.filter((i) => !d.images.includes(i.replace(/-(640|960|1280)(\.\w+)$/, "$2")) || !/-(640|960|1280)\.\w+$/.test(i)) };
}
/** The written guide for an area. The Dubai areas have figures and projects, but no guide yet. */
export async function getAreaGuide(slug: string) {
  return (areaGuides as unknown as Record<string, AreaGuide>)[slug] as AreaGuide | undefined;
}
export async function getMarket(slug: string) {
  return (market as Record<string, Market>)[slug] as Market | undefined;
}
export async function getLegal(slug: string) {
  return (legal as unknown as Record<string, LegalPage>)[slug] as LegalPage | undefined;
}
export const legalSlugs = Object.keys(legal);

export const toHome = (l: Listing): Home => ({
  id: l.id, purpose: l.purpose, offPlan: l.offPlan, type: l.type, building: l.building, area: l.area, emirate: l.emirate, price: l.price, period: l.period,
  beds: l.beds, baths: l.baths, sizeSqft: l.sizeSqft, listedOn: l.listedOn, location: l.location, image: l.images[0],
});

/** Places to live: everything except the towers that hold only offices and shops. */
export const isResidential = (p: Project) => p.types.some((t) => !["office", "retail"].includes(t)) && !p.commercial?.tower;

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
  const [l, all] = await Promise.all([getListings(), getProjects()]);
  const p = all.filter(isResidential);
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
      types: h.types,
      bedsMin: h.bedsMin,
      bedsMax: h.bedsMax,
      price: h.priceFrom,
    })),
  ];
}
