/**
 * One-off importer: reads Impala's current public site and writes src/data/*.json.
 * Run again at any time with:  node scripts/import-site.mjs
 * Once a CRM or listing feed is connected (see src/lib/data.ts) this can be deleted.
 */
import { writeFile, mkdir } from "node:fs/promises";

const BASE = "https://impalarealestate.com";
const OUT = new URL("../src/data/", import.meta.url);
const PROJECT_LIMIT = { "Abu Dhabi": 26, Dubai: 10, "Ras Al Khaimah": 4 };

const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const text = (h) => decode(h.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
// The live site spells a few areas two ways; use one name everywhere.
const AREA_NAMES = { "Al Hudayriat Island": "Hudayriyat Island", "Al Jubail Island": "Jubail Island" };
const EMIRATES = { "Ras al-Khaimah": "Ras Al Khaimah", "Umm al-Quwain": "Umm Al Quwain" };
const areaName = (n) => AREA_NAMES[n] ?? n;
const emirateName = (n) => EMIRATES[n] ?? n;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(path) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(BASE + path).catch(() => null);
    if (r?.ok) return r.text();
    await sleep(1500 * (i + 1));
  }
  throw new Error("Could not read " + path);
}
async function pool(items, n, fn) {
  const out = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
        await sleep(150);
      }
    }),
  );
  return out;
}
const save = (name, data) => writeFile(new URL(name, OUT), JSON.stringify(data, null, 2) + "\n");

/* ---------- listings ---------- */
function parseListing(html, id, purpose) {
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap((m) => JSON.parse(m[1]))
    .find((x) => x["@type"] === "RealEstateListing");
  const home = ld.mainEntity ?? {};
  const h1 = text(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "");
  const place = h1.match(/ (?:for (?:Sale|Rent)) in (.+)$/i)?.[1] ?? "";
  const area = home.address?.addressLocality ?? "";
  const building = place.replace(new RegExp(`,?\\s*${area.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`), "").trim();
  const desc = html.match(/>Description<\/h2>([\s\S]*?)<h2/)?.[1] ?? "";
  const blocks = [...desc.matchAll(/<(h3|p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => ({ tag: m[1], text: text(m[2]) }));
  const description = [];
  const lists = {};
  let head = "";
  for (const b of blocks) {
    if (/^about us/i.test(b.text)) break;
    if (b.tag === "h3") head = b.text;
    else if (b.tag === "li") (lists[head || "Features"] ??= []).push(b.text);
    else if (!/^listed by/i.test(b.text)) description.push(b.text);
  }
  const images = [...new Set([...html.matchAll(/\/r2\/listings\/(\d+)\/\d+\.(?:jpe?g|webp|png)/g)].filter((m) => m[1] === id).map((m) => m[0]))];
  const primary = ld.image?.[0]?.replace(BASE, "");
  const agent = JSON.stringify(ld.offers?.offeredBy ?? "").match(/\/agents\/([a-z-]+)\//)?.[1] ?? null;
  return {
    id,
    purpose,
    offPlan: /class="[^"]*chip[^"]*"[^>]*>\s*Off-Plan/i.test(html.slice(0, html.indexOf("Description</h2>"))),
    type: (home.accommodationCategory ?? home["@type"] ?? "").toLowerCase(),
    title: h1,
    headline: ld.name,
    building,
    area: areaName(area),
    emirate: emirateName(home.address?.addressRegion ?? ""),
    price: ld.offers?.price ?? null,
    period: purpose === "rent" ? "year" : null,
    beds: home.numberOfBedrooms ?? null,
    baths: home.numberOfBathroomsTotal ?? null,
    sizeSqft: home.floorSize?.value ?? null,
    permit: ld.identifier?.value ?? null,
    listedOn: ld.datePosted ?? null,
    agent,
    description,
    features: lists,
    images: primary ? [primary, ...images.filter((i) => i !== primary)] : images,
  };
}

/* ---------- off-plan projects ---------- */
function parseProjects(html) {
  const cards = html.split(/<a href="\/projects\//).slice(1);
  return cards.map((c) => {
    const at = (n) => decode(c.match(new RegExp(`data-${n}="([^"]*)"`))?.[1] ?? "");
    const slot = (n) => text(c.match(new RegExp(`data-slot="${n}"[^>]*>([\\s\\S]*?)</(?:p|h3|span)>`))?.[1] ?? "");
    const ml = slot("ml").split("·").map((s) => s.trim());
    const plan = ml.find((s) => /plan$/.test(s));
    return {
      slug: at("id"),
      name: slot("name"),
      developer: slot("dl").split("·")[0].trim(),
      area: areaName(at("district")),
      emirate: emirateName(at("region")),
      country: at("country"),
      status: at("status"),
      types: at("types").split("|").filter(Boolean),
      priceFrom: +at("price") || null,
      bedsMin: at("bmin") === "" ? null : +at("bmin"),
      bedsMax: at("bmax") === "" ? null : +at("bmax"),
      handover: ml.find((s) => /\d{4}|ready/i.test(s) && !/plan$/.test(s)) ?? null,
      paymentPlan: plan ? plan.replace(/ plan$/, "").split("/").map((n) => +n.trim()) : null,
      unitsAvailable: +at("units") || null,
      image: decode(c.match(/<img src="([^"]+)"/)?.[1] ?? ""),
    };
  });
}

await mkdir(OUT, { recursive: true });
const [buy, rent, offPlan] = await Promise.all(["/buy/", "/rent/", "/off-plan/"].map(get));
const ids = (h) => [...new Set([...h.matchAll(/\/listing\/(\d+)\//g)].map((m) => m[1]))];
const jobs = [...ids(buy).map((id) => [id, "sale"]), ...ids(rent).map((id) => [id, "rent"])];
const listings = await pool(jobs, 4, async ([id, p]) => parseListing(await get(`/listing/${id}/`), id, p));
await save("listings.json", listings);

const all = parseProjects(offPlan).filter((p) => p.country === "AE" && p.priceFrom && p.paymentPlan && p.image);
const taken = {};
const projects = all.filter((p) => (taken[p.emirate] = (taken[p.emirate] ?? 0) + 1) <= (PROJECT_LIMIT[p.emirate] ?? 0));
await save("projects.json", projects);
console.log(`${listings.length} listings, ${projects.length} projects (of ${all.length} on the page)`);
