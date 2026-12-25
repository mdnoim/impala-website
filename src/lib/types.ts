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
}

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
  /** Instalments in percent, in the order the developer publishes them. */
  paymentPlan: number[];
  unitsAvailable: number | null;
  image: string;
}

export interface Area {
  slug: string;
  name: string;
  nameAr: string;
  emirate: string;
  image: string | null;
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
  updated: string;
}
