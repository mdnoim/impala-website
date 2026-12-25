import pages from "./en.pages";

/** A heading split so the middle part can be set in the brand’s italic serif. */
export type Accent = [before: string, accent: string, after: string];

const en = {
  dir: "ltr" as "ltr" | "rtl",
  meta: {
    title: "Impala Real Estate | Abu Dhabi & Dubai Property Brokerage",
    description:
      "Homes to buy and rent in Abu Dhabi, off-plan projects across the UAE, prime and commercial property. A licensed boutique brokerage with one named advisor on every file.",
  },
  skip: "Skip to content",
  nav: {
    buy: "Buy", rent: "Rent", offPlan: "Off-Plan", areas: "Areas", prime: "Prime", commercial: "Commercial",
    mortgages: "Mortgages", insights: "Insights", team: "Our Team", services: "Services", about: "About", contact: "Contact",
    menu: "Menu", close: "Close menu", main: "Main", home: "Impala Real Estate, home",
    otherLanguage: "العربية", currency: "Currency", saved: "Saved homes", valuation: "Free valuation",
  },
  hero: {
    h1: ["Live", "where", "you belong."] as Accent,
    sub: "Homes to buy and rent, off-plan and prime property, handled by one team in Abu Dhabi.",
    credit: "Pictured: {name}. Developer’s render.",
  },
  search: {
    label: "Find a property",
    tabs: { buy: "Buy", rent: "Rent", "off-plan": "Off-Plan" },
    area: "Area", anyArea: "Any area",
    type: "Type", anyType: "Any type",
    beds: "Beds", anyBeds: "Any", studio: "Studio", plus: "{n}+",
    price: "Price", anyPrice: "Any price", under: "Up to {a}", between: "{a} to {b}", over: "Over {a}",
    million: "{n}M", thousand: "{n}K",
    show: { one: "Show 1 home", many: "Show {n} homes" },
    showProjects: { one: "Show 1 project", many: "Show {n} projects" },
    none: "No match. Show all",
  },
  types: {
    apartment: "apartment", villa: "villa", townhouse: "townhouse", penthouse: "penthouse",
    duplex: "duplex", mansion: "mansion", office: "office", retail: "retail unit",
  } as Record<string, string>,
  places: { "JVC (Jumeirah Village Circle)": "Jumeirah Village Circle", "JLT (Jumeirah Lake Towers)": "Jumeirah Lake Towers", "Port De La Mer": "Port de La Mer" } as Record<string, string>,
  listing: {
    title: "{beds}-bed {type}", studio: "Studio {type}",
    sale: "For sale", rent: "For rent", offPlan: "Off-plan",
    beds: "beds", baths: "baths", bed: "bed", bath: "bath", sqft: "sq ft", perYear: "a year",
    save: "Save {name}", unsave: "Remove {name} from saved homes",
    alt: "{title}, {place}",
  },
  featured: {
    h2: ["Homes we", "know", "well."] as Accent,
    text: "From our own portfolio. Every one has a named advisor who can walk you through it.",
    buy: "All {n} homes for sale", rent: "All {n} homes for rent",
  },
  offPlan: {
    h2: ["Off-plan, at the", "developer’s", "price."] as Accent,
    text: "Browse projects across the UAE with their published payment plans. We add no mark-up.",
    from: "From", handover: "Expected handover", plan: "Payment plan",
    split: "{a}% before handover, {b}% on handover",
    all: "All off-plan projects", prev: "Previous projects", next: "Next projects", list: "Featured off-plan projects",
    renders: "Project images are developers’ renders. Prices and plans are as published on 24 December 2026.",
    status: { eoi: "Expressions of interest", presale: "Pre-launch", start_of_sales: "Launching", on_sale: "Now selling", announced: "Announced" } as Record<string, string>,
  },
  areas: {
    h2: ["Get to know the", "neighbourhood", "first."] as Accent,
    text: "Each island has its own pace, prices and rules. Our guides set them out plainly.",
    homes: { one: "1 home listed", many: "{n} homes listed" },
    dubai: "Dubai", dubaiNote: "Off-plan projects from the Marina to Dubai South.", dubaiMeta: "Off-plan projects",
    guide: "Area guide",
    all: "All area guides",
  },
  why: {
    h2: ["One advisor,", "start to finish", "."] as Accent,
    lead: "Property is the largest financial decision most families make. It deserves the same considered advice you’d expect from a private banker.",
    credit: "Pictured: {name}. Developer’s render.",
    points: [
      { t: "One named contact", d: "The person who shows you the home also runs the offer, the paperwork and the handover." },
      { t: "Licensed in Abu Dhabi", d: "Trade licence CN-2820895. Broker licence (CPL) 202402172108." },
      { t: "In your language", d: "Our advisors speak English, Arabic, Hindi, Urdu, Punjabi, Tamil, Kannada and Malayalam." },
      { t: "A reply the same day", d: "Send us a message and an advisor answers within the same business day." },
    ],
    about: "About Impala",
  },
  services: {
    h2: ["Twelve services.", "One", "team."] as Accent,
    text: "Everything around the property, handled in one place.",
    all: "Explore our services",
  },
  team: {
    h2: ["The people", "behind", "the keys."] as Accent,
    text: "Pick an advisor and message them directly.",
    speaks: "Speaks {list}", whatsapp: "WhatsApp {name}", call: "Call {name}", all: "Meet the whole team",
  },
  languages: { en: "English", ar: "Arabic", hi: "Hindi", ur: "Urdu", pa: "Punjabi", ta: "Tamil", kn: "Kannada", ml: "Malayalam" } as Record<string, string>,
  insights: {
    h2: ["Insight,", "not noise", "."] as Accent,
    text: "Guides that cite their sources, each reviewed by a named advisor.",
    minutes: "{n} min read", reviewed: "Reviewed by {name}", all: "All insights",
  },
  contact: {
    h2: ["Tell us what", "home", "means to you."] as Accent,
    text: "Choose what you need and add a line or two. It opens as a WhatsApp message to our team, ready to send.",
    topic: "I’m interested in",
    topics: ["Buying", "Renting", "Off-plan", "Selling or a valuation", "A mortgage", "Something else"],
    message: "Your message", placeholder: "For example: a 3-bed villa on Saadiyat, moving in March",
    send: "Continue on WhatsApp", separator: ", ",
    greeting: "Hello Impala, I’m interested in: {topics}.",
    call: "Call", office: "Office", email: "Email", visit: "Visit", hours: "Hours",
    hoursValue: "Monday to Saturday, 09:00 to 18:00", directions: "Get directions",
  },
  whatsapp: { label: "Chat with us on WhatsApp", greeting: "Hello Impala, I have a question about a property." },
  footer: {
    tagline: "Boutique property brokerage for Abu Dhabi and Dubai.",
    property: "Property", company: "Company", legal: "Legal", follow: "Find us on",
    privacy: "Privacy", terms: "Terms", cookies: "Cookies", complaints: "Complaints",
    licence: "Trade licence {a}. Broker licence (CPL) {b}.",
  },
  ...pages,
};

export type Dictionary = typeof en;
export default en;
