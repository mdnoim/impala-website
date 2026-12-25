import type { Dictionary } from "@/i18n";

/** Paths match the current site, so existing links and search results keep working. */
export const paths = {
  buy: "/buy/", rent: "/rent/", offPlan: "/off-plan/", areas: "/areas/", prime: "/prime/", commercial: "/commercial/",
  mortgages: "/mortgages/", insights: "/insights/", team: "/agents/", services: "/services/", about: "/about/", contact: "/contact/",
} as const;

export type NavKey = keyof typeof paths;
export const navKeys = Object.keys(paths) as NavKey[];
export const navLabel = (t: Dictionary, k: NavKey) => t.nav[k];
