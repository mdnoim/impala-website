export type Purpose = "sale" | "rent";

/** One home from Impala's own portfolio. A CRM feed should be mapped to this shape. */
export interface Listing {
  id: string;
  purpose: Purpose;
  offPlan: boolean;
  type: string;
  title: string;
  headline: string;
  building: string;
  area: string;
  emirate: string;
  /** AED. For rentals this is the yearly rent. */
  price: number;
  period: "year" | null;
  beds: number;
  baths: number;
  sizeSqft: number;
  permit: string | null;
  listedOn: string;
  agent: string;
  description: string[];
  features: Record<string, string[]>;
  images: string[];
  /** exact: the building itself. Otherwise the centre of the area, shown as approximate. */
  location: { lat: number; lng: number; exact: boolean } | null;
}

/** What a card, filter or map needs. Sent to the browser, so it leaves the long text out. */
export type Home = Pick<Listing, "id" | "purpose" | "offPlan" | "type" | "building" | "area" | "emirate" | "price" | "period" | "beds" | "baths" | "sizeSqft" | "listedOn" | "location"> & { image: string };

export interface Project {
  slug: string;
  name: string;
  developer: string;
  area: string;
  emirate: string;
  country: string;
  status: string;
  types: string[];
  priceFrom: number;
  bedsMin: number | null;
  bedsMax: number | null;
  handover: string | null;
  /** The published completion date, when it has passed and the project is still being built. */
  overdue: string | null;
  ready: boolean;
  /** Instalments in percent, in the order the developer publishes them. */
  paymentPlan: number[];
  /** The same plan as percent due before, at and after handover, when it adds up to 100. */
  split: number[] | null;
  unitsAvailable: number | null;
  image: string;
  lat: number | null;
  lng: number | null;
  prime: { band: string | null; residences: number | null; sizes: string | null; traits: string[] } | null;
  commercial: { tower: boolean; units: Partial<Record<"office" | "retail", { count: number; from: number; size: number[] }>> } | null;
}

export interface ProjectDetail {
  images: string[];
  priceTo: number | null;
  sizes: string | null;
  /** AED per sq ft a year. */
  serviceCharge: string | null;
  construction: string | null;
  progress: string | null;
  furnishing: string | null;
  escrow: boolean;
  beds: { label: string; available: number | null; size: number[] | null; price: number[] | null }[];
  plans: { name: string; steps: { pct: number; label: string; phase: "before" | "handover" | "after"; items: string[]; note: string | null }[] }[];
  about: Block[];
  amenities: string[];
}

/** Imported prose. `h` holds text with only strong, em and a tags in it (see scripts/import-pages.mjs). */
export type Block =
  | { t: "p" | "h"; h: string }
  | { t: "ul" | "ol"; items: string[] }
  | { t: "table"; caption: string | null; head: string[] | null; rows: string[][] }
  | { t: "faq"; q: string; a: string };

export interface Section {
  id: string;
  title: string;
  blocks: Block[];
}

export interface AreaGuide {
  dek: string;
  updated: string | null;
  glance: [string, string][];
  intro: Block[];
  sections: Section[];
}

/** Asking-price figures for the off-plan projects selling in an area. Indicative only. */
export interface Market {
  selling: number | null;
  from: number | null;
  median: number | null;
  handovers: string | null;
  asOf: string;
}

export interface ArticleBody {
  facts: { v: string; l: string }[];
  intro: Block[];
  sections: Section[];
  image: string | null;
  credit: string | null;
}

export interface LegalPage {
  title: string;
  effective: string | null;
  intro: Block[];
  sections: Section[];
}

export interface Area {
  slug: string;
  name: string;
  nameAr: string;
  emirate: string;
  image: string | null;
  imageCredit?: string;
  /** The names this area goes by in the listings and projects. */
  match: string[];
  note: string;
  noteAr: string;
  home: boolean;
}

export interface Agent {
  slug: string;
  name: string;
  nameAr: string;
  role: string;
  roleAr: string;
  languages: string[];
  phone: string;
  photo: string | null;
  specialties: string[];
  bio: string;
  bioAr: string;
  email: string;
  home: boolean;
}

export interface Service {
  slug: string;
  name: string;
  nameAr: string;
  text: string;
  textAr: string;
}

export interface Article {
  slug: string;
  topic: string;
  topicAr: string;
  title: string;
  titleAr: string;
  summary?: string;
  summaryAr?: string;
  minutes: number;
  reviewer: string;
  published: string;
  updated: string;
}
