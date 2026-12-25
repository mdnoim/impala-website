import site from "@/data/site.json";
import { href, type Locale } from "@/i18n/config";
import { mediaUrl } from "./media";
import type { Home, Listing } from "./types";

const abs = (p: string) => (p.startsWith("http") ? p : site.url + p);

export const agencySchema = (locale: Locale) => ({
  "@type": "RealEstateAgent",
  "@id": `${site.url}/#agency`,
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  logo: `${site.url}/logo.svg`,
  image: `${site.url}/og-brand.jpg`,
  telephone: site.phone,
  email: site.email,
  address: { "@type": "PostalAddress", streetAddress: site.address[locale], addressLocality: "Abu Dhabi", addressCountry: "AE" },
  geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
  hasMap: site.map,
  areaServed: ["Abu Dhabi", "Dubai"],
  knowsLanguage: site.languages,
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "09:00",
    closes: "18:00",
  },
  sameAs: Object.values(site.social),
});

export const listingSchema = (l: Home | Listing) => ({
  "@type": "RealEstateListing",
  "@id": `${site.url}/listing/${l.id}/#listing`,
  url: `${site.url}/listing/${l.id}/`,
  name: "title" in l ? l.title : [l.building, l.area].filter(Boolean).join(", "),
  datePosted: l.listedOn,
  image: abs(mediaUrl("images" in l ? l.images[0] : l.image)),
  offers: {
    "@type": "Offer",
    price: l.price,
    priceCurrency: "AED",
    businessFunction: `http://purl.org/goodrelations/v1#${l.purpose === "sale" ? "Sell" : "LeaseOut"}`,
    ...(l.period && {
      priceSpecification: { "@type": "UnitPriceSpecification", price: l.price, priceCurrency: "AED", unitCode: "ANN" },
    }),
    offeredBy: { "@id": `${site.url}/#agency` },
  },
});

export const breadcrumbSchema = (locale: Locale, trail: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: site.url + href(locale, path) })),
});

/** JSON-LD is written into a script tag, so any "<" in the data must be escaped. */
export const jsonLd = (graph: object[]) => JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
