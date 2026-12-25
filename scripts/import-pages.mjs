/**
 * Second half of the one-off import: project pages, area guides, articles, legal pages.
 * Run after scripts/import-site.mjs:  node scripts/import-pages.mjs
 * Set CACHE_DIR to a folder to keep the downloaded pages between runs.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { parse } from "node-html-parser";

const BASE = "https://impalarealestate.com";
const OUT = new URL("../src/data/", import.meta.url);
const CACHE = process.env.CACHE_DIR;
const json = async (f) => JSON.parse(await readFile(new URL(`${f}.json`, OUT)));
const save = (f, d) => writeFile(new URL(`${f}.json`, OUT), JSON.stringify(d, null, 1) + "\n");

async function get(path) {
  const file = CACHE && `${CACHE}/x_${path.replace(/^\/|\/$/g, "").replaceAll("/", "_") || "home"}.html`;
  if (file) { const hit = await readFile(file, "utf8").catch(() => null); if (hit) return hit; }
  for (let i = 0; i < 4; i++) {
    const r = await fetch(BASE + path).catch(() => null);
    if (r?.ok) {
      const body = await r.text();
      if (file) { await mkdir(CACHE, { recursive: true }); await writeFile(file, body); }
      return body;
    }
    if (r?.status === 404) return null;
    await new Promise((ok) => setTimeout(ok, 1500 * (i + 1)));
  }
  throw new Error("Could not read " + path);
}
async function pool(items, fn, n = 5) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}

const text = (n) => (typeof n === "string" ? parse(n) : n)?.textContent.replace(/\s+/g, " ").trim() ?? "";
const decode = (s) => parse(s).textContent;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const num = (s) => Number(String(s).replace(/[^\d.]/g, "")) || null;

/* ---------- which pages exist on the new site, so no imported link can break ---------- */
const listings = await json("listings");
const known = new Set(["/", "/buy/", "/rent/", "/off-plan/", "/areas/", "/prime/", "/commercial/", "/mortgages/", "/insights/", "/agents/", "/services/", "/about/", "/contact/", "/legal/privacy/", "/legal/terms/", "/legal/cookies/", "/legal/complaints/", "/legal/data-deletion/"]);
for (const l of listings) known.add(`/listing/${l.id}/`);
for (const a of await json("agents")) known.add(`/agents/${a.slug}/`);
for (const a of await json("areas")) known.add(`/areas/${a.slug}/`);

/* ---------- prose: headings, paragraphs, lists, tables. Only strong, em and links survive inside text ---------- */
function inline(node) {
  return node.childNodes.map((c) => {
    if (c.nodeType === 3) return esc(decode(c.rawText).replace(/\s+/g, " "));
    if (c.nodeType !== 1) return "";
    const tag = c.rawTagName?.toLowerCase();
    if (["svg", "script", "style", "button", "input"].includes(tag)) return "";
    if (tag === "br") return " ";
    const inner = inline(c);
    if (!inner.trim()) return inner;
    if (inner.trim() === "→") return "";
    if (tag === "strong" || tag === "b") return `<strong>${inner}</strong>`;
    if (tag === "em" || tag === "i") return `<em>${inner}</em>`;
    if (tag === "a") {
      const to = c.getAttribute("href") ?? "";
      const path = to.replace(BASE, "").replace(/#.*$/, "").replace(/^\/prime\/(.+)/, "/projects/$1");
      if (known.has(path)) return `<a href="${path}">${inner}</a>`;
      if (/^https:\/\//.test(to) && !to.startsWith(BASE)) return `<a href="${esc(to).replace(/"/g, "%22")}" target="_blank" rel="noopener">${inner}</a>`;
      return inner;
    }
    return ["p", "div", "li", "span", "h2", "h3"].includes(tag) && /^(p|div|li|h2|h3)$/.test(tag) ? `${inner} ` : inner;
  }).join("");
}
const line = (n) => inline(n).replace(/\s+/g, " ").replace(/\s+([.,;:])/g, "$1").trim();
const BLOCK = /^(p|h3|h4|ul|ol|table|details|div|section|blockquote|figure|dl)$/;
function blocks(node) {
  const out = [];
  for (const c of node.childNodes) {
    if (c.nodeType !== 1) continue;
    const tag = c.rawTagName.toLowerCase();
    if (["nav", "form", "button", "svg", "script", "style", "h1", "h2", "figure"].includes(tag)) continue;
    if (tag === "p") { const h = line(c); if (h) out.push({ t: "p", h }); }
    else if (tag === "h3" || tag === "h4") out.push({ t: "h", h: line(c) });
    else if (tag === "ul" || tag === "ol") out.push({ t: tag, items: c.querySelectorAll(":scope > li").map(line).filter(Boolean) });
    else if (tag === "table") {
      const row = (r) => r.querySelectorAll("th,td").map(line);
      const rows = c.querySelectorAll("tr").map(row);
      const head = c.querySelector("thead") ? rows.shift() : null;
      out.push({ t: "table", caption: text(c.querySelector("caption")) || null, head, rows });
    } else if (tag === "details") {
      const s = c.querySelector("summary"); const q = text(s); s?.remove();
      out.push({ t: "faq", q: q.replace(/\s*[+–-]$/, ""), a: blocks(c).map((b) => b.h).filter(Boolean).join(" ") || line(c) });
    } else if (c.childNodes.some((k) => k.nodeType === 1 && BLOCK.test(k.rawTagName.toLowerCase()))) out.push(...blocks(c));
    else { const h = line(c); if (h.length > 1) out.push({ t: "p", h }); }
  }
  return out;
}

/* ---------- projects ---------- */
const AREA = { "Al Hudayriat Island": "Hudayriyat Island", "Al Jubail Island": "Jubail Island" };
const EMIRATE = { "Ras al-Khaimah": "Ras Al Khaimah", "Umm al-Quwain": "Umm Al Quwain" };
const STATUS = { "Now selling": "on_sale", "Pre-launch": "presale", "Pre-sale": "presale", Launching: "start_of_sales", "Start of sales": "start_of_sales", "Expressions of interest": "eoi", EOI: "eoi", Announced: "announced", "Sold out": "sold_out" };
// Three pages don't say in their summary what kind of home they hold; the description does.
const TYPES = { "al-naseem-villas-by-modon-properties": ["villa"], "mamsha-palm": ["apartment"], "rove-home-dubai-marina": ["apartment"] };
const phase = (label) =>
  /post.?hand|\bPH\b|after hand/i.test(label) ? "after"
  : /hand-?over|on completion|at completion|completion \/ BCC/i.test(label) && !/remaining on completion/i.test(label) ? "handover" : "before";

function project(html, slug, base) {
  const d = parse(html);
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])).flatMap((x) => x["@graph"] ?? x);
  const entry = ld.find((x) => x["@type"] === "RealEstateListing");
  const placeLd = entry?.mainEntity ?? {};
  const h1 = d.querySelector("h1");
  const eyebrow = text(d.querySelector("p.eyebrow a")?.parentNode ?? h1.previousElementSibling).split(" · ");
  const dl = {};
  const essentials = d.querySelectorAll("h2").find((h) => text(h) === "The essentials")?.nextElementSibling;
  for (const r of essentials?.querySelectorAll("dt") ?? []) {
    const dd = r.nextElementSibling;
    const first = dd.childNodes.find((c) => c.textContent.trim());
    dl[text(r)] = { v: first?.textContent.replace(/\s+/g, " ").trim() ?? "", all: text(dd), aed: num(dd.getAttribute("data-price-aed") ?? dd.querySelector("[data-price-aed]")?.getAttribute("data-price-aed") ?? "") };
  }
  const panel = (name) => d.querySelectorAll("details").find((x) => text(x.querySelector("summary h2")) === name)?.querySelector("summary")?.nextElementSibling;
  const chips = d.querySelectorAll("h1 ~ div .chip, .chip-emerald").map(text);
  const priceFrom = dl["Available now from"]?.aed ?? dl["Prices from"]?.aed ?? dl["Lowest price on the list"]?.aed ?? base?.priceFrom ?? null;
  const plans = d.querySelectorAll("article[id^=plan-]").map((a) => ({
    name: text(a.querySelector("h3")),
    steps: a.querySelectorAll("ol > li").map((li) => {
      const [pct, body] = li.querySelectorAll(":scope > span");
      const items = body.querySelectorAll("li").map(text);
      body.querySelector("ul")?.remove();
      const parts = body.childNodes.map((c) => c.textContent.replace(/\s+/g, " ").trim()).filter(Boolean);
      const label = parts[0] ?? "";
      return { pct: num(text(pct)) ?? 0, label, phase: phase(label), items, note: parts.slice(1).join(" ").replace(/^\+ /, "Plus ") || null };
    }),
  })).filter((p) => p.steps.length);
  if (!plans.length) { // a single plan is only shown in the side panel: "20 / 30 / 50 20% 30% during construction 50% on handover"
    const m = decode(html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").match(/Payment plan ([\d.]+(?: \/ [\d.]+)+|100%)((?: [\d.]+%(?: (?:on booking|during construction|on handover|after handover))?)+)/);
    if (m) plans.push({ name: "", steps: [...m[2].matchAll(/([\d.]+)%(?: (on booking|during construction|on handover|after handover))?/g)].map((x) => {
      const label = x[2] ?? "on booking"; return { pct: +x[1], label: label[0].toUpperCase() + label.slice(1), phase: phase(label), items: [], note: null };
    }) });
  }
  const split = plans[0] && Math.abs(plans[0].steps.reduce((n, s) => n + s.pct, 0) - 100) < 0.6
    ? ["before", "handover", "after"].map((k) => Math.round(plans[0].steps.filter((s) => s.phase === k).reduce((n, s) => n + s.pct, 0) * 100) / 100) : null;
  const beds = [];
  for (const r of panel("Prices and sizes by bedroom")?.querySelectorAll("tbody tr") ?? []) {
    const td = r.querySelectorAll("td");
    const p = td.flatMap((x, i) => (i === 4 ? x.querySelectorAll("[data-price-aed]").map((y) => +y.getAttribute("data-price-aed")) : []));
    const size = (td[3]?.childNodes.filter((x) => x.nodeType === 3).map((x) => x.textContent).join("") ?? "").match(/[\d,]+/g)?.map(num) ?? [];
    beds.push({ label: text(td[0]), available: num(text(td[2])), size: size.length ? [size[0], size.at(-1)] : null, price: p.length ? [p[0], p.at(-1)] : null });
  }
  const layout = (dl["Layouts on offer"] ?? dl["Project layouts"] ?? dl.Layouts)?.v ?? "";
  const n = [...(/studio/i.test(layout) ? [0] : []), ...(layout.match(/\d+(?:\.\d+)?|½/g) ?? []).map(Number).filter((x) => !Number.isNaN(x))];
  const summary = text(d.querySelector("#project-summary"));
  const built = `${summary} ${text(essentials?.parentNode).slice(0, 2500)}`;
  const types = ["apartment", "villa", "townhouse", "penthouse", "duplex", "mansion", "office"].filter((x) => new RegExp(`\\b${x}s?\\b`, "i").test(built.match(/development of ([^.]*?) by|being built as ([^.]*?)[,.]/i)?.[0] ?? ""));
  const images = [...new Set([...html.matchAll(new RegExp(`/r2/offplan/${slug}/(?:cover|gallery)[^"' ,)&?]*\\.(?:webp|jpe?g|png)`, "g"))].map((m) => m[0]))];
  const cover = d.querySelector('img[src*="/cover"]')?.getAttribute("src");
  // The published cover of The WADI is a location map, so its first gallery picture leads instead.
  const image = (slug === "the-wadi" ? images.find((i) => i.includes("gallery-1.")) : null) ?? base?.image ?? (cover?.includes(`/${slug}/`) ? cover : images[0]) ?? null;
  const overdue = /date has passed/i.test(dl.Handover?.all ?? "");
  const handoverRaw = dl.Handover?.all.match(/Q[1-4] \d{4}|(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{4}|\d{4}/)?.[0] ?? null;
  const ready = Boolean(dl["Move in"]) || /ready/i.test(dl.Status?.v ?? "");
  const card = {
    slug,
    name: base?.name ?? entry?.name ?? text(h1.childNodes[0]),
    developer: base?.developer ?? eyebrow[0],
    area: base?.area ?? AREA[placeLd.address?.addressLocality] ?? placeLd.address?.addressLocality ?? "",
    emirate: base?.emirate ?? EMIRATE[placeLd.address?.addressRegion] ?? placeLd.address?.addressRegion ?? "",
    country: placeLd.address?.addressCountry ?? base?.country ?? "AE",
    status: base?.status ?? chips.map((c) => STATUS[c]).find(Boolean) ?? "on_sale",
    types: TYPES[slug] ?? base?.types.map((t) => t.replace(/s$/, "")) ?? types,
    priceFrom,
    bedsMin: base?.bedsMin ?? (n.length ? Math.min(...n) : null),
    bedsMax: base?.bedsMax ?? (n.length ? Math.max(...n) : null),
    handover: ready || overdue ? null : (handoverRaw ?? base?.handover ?? null),
    overdue: overdue ? handoverRaw : null,
    ready,
    paymentPlan: plans[0]?.steps.map((s) => s.pct) ?? base?.paymentPlan ?? [],
    split,
    unitsAvailable: beds.reduce((t, b) => t + (b.available ?? 0), 0) || base?.unitsAvailable || null,
    image,
    lat: placeLd.geo?.latitude ?? null,
    lng: placeLd.geo?.longitude ?? null,
  };
  const about = blocks(panel("About this project") ?? parse("")).map((b) => (b.h ? { ...b, h: b.h.replace(/^(Project general facts|Location description and benefits)\s+(?=\S)/, "") } : b))
    .filter((b) => b.h !== "Project general facts").map((b) => (b.h === "Location description and benefits" ? { ...b, h: "The location" } : b));
  const detail = {
    images: [...new Set([image, ...images])].filter(Boolean).slice(0, 24),
    priceTo: dl["Available up to"]?.aed ?? null,
    sizes: (dl["Available sizes"] ?? dl["Published layout sizes"] ?? dl.Sizes)?.v.replace(/\s*\(.*$/, "") ?? null,
    serviceCharge: dl["Service charge"]?.v.match(/^[\d.–\- ]+(?= AED)/)?.[0].trim() ?? null,
    construction: dl["Construction started"]?.v ?? null,
    progress: dl["Build progress"]?.v.match(/[\d.]+%/)?.[0] ?? null,
    furnishing: /request/i.test(dl.Furnishing?.v ?? "request") ? null : dl.Furnishing.v,
    escrow: /registered/i.test(dl["Escrow account"]?.v ?? ""),
    beds,
    plans: plans.slice(0, 4),
    about,
    amenities: (placeLd.amenityFeature ?? []).map((a) => a.name),
  };
  return { card, detail };
}

/* ---------- prime and commercial lists ---------- */
const primeHtml = await get("/prime/");
const primeSlugs = [...new Set([...primeHtml.matchAll(/href="\/prime\/([a-z0-9-]+)\/"/g)].map((m) => m[1]))];
const prime = {};
for (const a of parse(primeHtml).querySelectorAll('a[href^="/prime/"]')) {
  const slug = a.getAttribute("href").split("/")[2];
  const facts = text(a.querySelectorAll("p").find((p) => /sqft/.test(p.textContent)) ?? "").split(" · ");
  if (facts.length < 3) continue;
  prime[slug] = {
    band: a.querySelector("[data-price-band]")?.getAttribute("data-price-band") ?? null,
    residences: num(text(a.querySelector(".absolute p"))),
    sizes: facts.find((f) => /sqft/.test(f))?.replace(/ sqft$/, "") ?? null,
    traits: a.querySelectorAll('[data-i18n^="prime_hl_"]').map((x) => x.getAttribute("data-i18n").replace("prime_hl_", "")),
  };
}
const commercial = {};
for (const a of parse(await get("/commercial/")).querySelectorAll("a[data-commercial-card]")) {
  const region = a.getAttribute("data-region"), slug = a.getAttribute("href").split("/")[2];
  const tower = text(a.querySelector(".absolute")) === "Commercial tower";
  if (!["Dubai", "Abu Dhabi", "Sharjah", "Ras al-Khaimah"].includes(region) || !(tower || region === "Abu Dhabi")) continue;
  const units = {};
  for (const li of a.querySelectorAll("li")) {
    const s = text(li), size = s.split(" · ").pop().match(/[\d,]+/g).map(num);
    units[/office/.test(s) ? "office" : "retail"] = { count: num(s.match(/^[\d,]+/)[0]), from: +li.querySelector("[data-price-aed]").getAttribute("data-price-aed"), size: [size[0], size.at(-1)] };
  }
  commercial[slug] = { tower, units };
}

/* ---------- Dubai areas and market figures ---------- */
const HUBS = {
  "palm-jumeirah": "palm-jumeirah", "dubai-marina": "dubai-marina", "downtown-dubai": "downtown-dubai", "business-bay": "business-bay",
  "dubai-hills": "dubai-hills", "dubai-creek-harbour": "dubai-creek-harbour", "dubai-islands": "dubai-islands", "dubai-south": "dubai-south", "jvc": "jvc-jumeirah-village-circle",
  "saadiyat-island": "saadiyat-island", "yas-island": "yas-island", "al-reem-island": "al-reem-island", "hudayriyat-island": "hudayriyat-island",
  "fahid-island": "fahid-island", "al-maryah-island": "al-maryah-island", ghantoot: "ghantoot", "ramhan-island": "ramhan-island",
};
const market = {}, hubCards = [];
await pool(Object.entries(HUBS), async ([slug, hub]) => {
  const html = await get(`/off-plan/${hub}/`);
  if (!html) return;
  const d = parse(html), all = text(d.querySelector("main") ?? d);
  const meta = html.match(/"description":"([\d,]+) off-plan projects? selling in [^"]*?from AED ([\d,]+)\. Handovers? (?:in )?(\d{4}(?: to \d{4})?)/);
  const g = (re) => all.match(re)?.[1] ?? null;
  market[slug] = {
    selling: num(meta?.[1] ?? "") ?? num(g(/([\d,]+) off-plan projects? (?:is|are) selling/) ?? g(/Selling now ([\d,]+)/)),
    from: num(meta?.[2] ?? "") ?? num(g(/Starting prices run from AED ([\d,]+)/) ?? g(/Available from AED ([\d,]+)/)),
    median: num(g(/Median from-price AED ([\d,]{6,})/) ?? g(/median of AED ([\d,]{6,})/)),
    handovers: meta?.[3]?.replace(" to ", "–") ?? g(/Handovers run from (\d{4} to \d{4})/)?.replace(" to ", "–") ?? g(/Handovers (\d{4}(?:–\d{4})?)/),
    serviceCharge: num(g(/Median service charge ([\d.]+) ?AED/i) ?? ""),
    asOf: "2026-12-24",
  };
  if (["palm-jumeirah", "dubai-marina", "downtown-dubai", "business-bay", "dubai-hills", "dubai-creek-harbour", "dubai-islands", "dubai-south", "jvc"].includes(slug))
    hubCards.push(...[...new Set([...html.matchAll(/<a href="\/projects\/([a-z0-9-]+)\/"[^>]*class="group/g)].map((m) => m[1]))].slice(0, 4));
});

/* ---------- run projects ---------- */
const HOMES_IN = "bashayer radisson-residences gardenia-bay leaf-tower baheen-tower yas-riva saadiyat-lagoons al-durrah-tower sama-yas ville-11 al-ghadeer-gardens louvre-abu-dhabi-residences fahid-beach-residences nikki-beach-residences rosso-bay-residences marafid-tower ocean-terrace reeman-living ramhan-island-villas".split(" ");
const offPlan = (await json("projects")).filter((p) => !p.extra).map((p) => ({ ...p, types: p.types.map((t) => t.replace(/s$/, "") + "s") }));
const slugs = [...new Set([...offPlan.map((p) => p.slug), ...primeSlugs, ...hubCards, ...Object.keys(commercial)])];
const cards = [], details = {}, points = {};
for (const s of slugs) known.add(`/projects/${s}/`);
await pool([...new Set([...slugs, ...HOMES_IN])], async (slug) => {
  const html = await get(`/projects/${slug}/`);
  if (!html) { console.warn("missing", slug); return; }
  const base = offPlan.find((p) => p.slug === slug);
  const r = project(html, slug, base);
  if (r.card.lat) points[slug] = { area: r.card.area, lat: r.card.lat, lng: r.card.lng };
  if (!slugs.includes(slug)) return;
  cards.push({ ...r.card, ...(base ? {} : { extra: true }), prime: prime[slug] ?? null, commercial: commercial[slug] ?? null });
  details[slug] = r.detail;
});
cards.sort((a, b) => slugs.indexOf(a.slug) - slugs.indexOf(b.slug));
await save("projects", cards);
await save("project-details", Object.fromEntries(slugs.filter((s) => details[s]).map((s) => [s, details[s]])));
await save("market", market);

/* ---------- where the homes are ---------- */
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const median = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
// Three areas have no project to measure from; these are rough centres, shown as approximate.
const centres = { "Jubail Island": { lat: 24.543, lng: 54.488 }, "Al Nahyan": { lat: 24.4651, lng: 54.3854 }, "Al Mushrif": { lat: 24.442, lng: 54.383 } };
for (const area of new Set(Object.values(points).map((p) => p.area))) {
  const p = Object.values(points).filter((x) => x.area === area);
  centres[area] = { lat: median(p.map((x) => x.lat)), lng: median(p.map((x) => x.lng)) };
}
const cleanBuilding = (b) => b.replace(/(, [\d,]+ sqft| — .*)$/, "");
const RENAMED = { "Bashayer Residences": "bashayer", "Radisson Residences Tower 1": "radisson-residences", "Radisson Residences Tower 2": "radisson-residences", "Yas Riva Residences": "yas-riva", "Ocean Terrace Residence": "ocean-terrace" };
for (const l of listings) {
  l.building = cleanBuilding(l.building);
  if (l.building === l.area) l.building = "";
  const at = points[RENAMED[l.building] ?? slugify(l.building)];
  const c = at ?? centres[l.area];
  l.location = c ? { lat: c.lat, lng: c.lng, exact: Boolean(at) } : null;
}
await save("listings", listings);
delete centres[""];
await save("centres", centres);

/* ---------- articles ---------- */
const index = parse(await get("/insights/"));
const old = await json("insights");
const articleSlugs = [...new Set(index.querySelectorAll('a[href^="/insights/"]').map((a) => a.getAttribute("href").split("/")[2]).filter(Boolean))];
for (const s of articleSlugs) known.add(`/insights/${s}/`);
const bodies = {};
const articles = (await pool(articleSlugs, async (slug) => {
  const html = await get(`/insights/${slug}/`);
  const d = parse(html), art = d.querySelector("article"), h1 = d.querySelector("h1");
  if (!art) { console.warn("no article", slug); return null; }
  const head = h1.parentNode;
  const card = index.querySelector(`a[href="/insights/${slug}/"]`);
  const time = head.querySelectorAll("time").map((t) => t.getAttribute("datetime"));
  const headText = text(head);
  const fig = d.querySelector("section figure img, figure img")?.getAttribute("src") ?? null;
  const facts = d.querySelectorAll("section .font-display.text-3xl").filter((x) => x.nextElementSibling?.classList?.contains("uppercase") || /uppercase/.test(x.nextElementSibling?.getAttribute("class") ?? ""))
    .map((x) => ({ v: text(x), l: text(x.nextElementSibling) })).slice(0, 4);
  const inner = art.querySelector("div") ?? art;
  const intro = [], sections = [];
  for (const c of inner.childNodes.filter((x) => x.nodeType === 1)) {
    const tag = c.rawTagName.toLowerCase();
    if (tag === "nav" || tag === "form") continue;
    const h2 = c.querySelector?.("h2");
    if (tag === "section" || h2) {
      const title = text(h2);
      const b = blocks(c);
      if (title && b.length && !/newsletter|list with|talk to|considering|about the author|use this guide/i.test(title)) sections.push({ id: h2.getAttribute("id") ?? slugify(title), title, blocks: b });
    } else if (!sections.length) intro.push(...blocks(parse(c.outerHTML)));
  }
  bodies[slug] = { facts, intro, sections, image: fig, credit: text(d.querySelector("figure figcaption a")) || null };
  const was = old.find((o) => o.slug === slug) ?? {};
  return {
    ...was, slug,
    topic: was.topic ?? text(head.querySelector(".eyebrow")) ?? "",
    title: was.title ?? text(h1),
    summary: was.summary ?? text(h1.nextElementSibling),
    minutes: num(headText.match(/(\d+) min read/)?.[1] ?? "") ?? was.minutes,
    reviewer: head.querySelector('a[href^="/agents/"]')?.getAttribute("href").split("/")[2] ?? was.reviewer,
    published: time[0] ?? null,
    updated: time[1] ?? time[0] ?? was.updated,
    card: text(card).slice(0, 60),
  };
})).filter(Boolean);
await save("insights", articles.map((a) => ({ ...a, card: undefined })));
await save("insight-bodies", bodies);

/* ---------- area guides ---------- */
const guides = {};
await pool(await json("areas"), async ({ slug, emirate }) => {
  if (emirate !== "Abu Dhabi") return;
  const d = parse(await get(`/areas/${slug}/`)), art = d.querySelector("article"), h1 = d.querySelector("h1");
  const glance = art.querySelectorAll("dl").find((x) => text(x.parentNode.querySelector("h2")) === "At a glance");
  const intro = blocks(parse(art.querySelector(".guide-body")?.outerHTML ?? ""));
  const sections = art.querySelectorAll("section[id]").map((s) => ({ id: s.getAttribute("id"), title: text(s.querySelector("h2")), blocks: blocks(s) }))
    .filter((s) => s.title && s.blocks.length && !/^off-plan|on sale|now$|considering|more abu dhabi|off-market/i.test(s.title));
  guides[slug] = {
    dek: text(h1.nextElementSibling),
    updated: d.querySelectorAll("h1 ~ time, main time, time").map((t) => t.getAttribute("datetime"))[1] ?? null,
    glance: glance?.querySelectorAll("dt").map((t) => [text(t), line(t.nextElementSibling)]) ?? [],
    intro, sections,
  };
});
await save("area-guides", guides);

/* ---------- legal ---------- */
const legal = {};
await pool(["privacy", "terms", "cookies", "complaints", "data-deletion"], async (slug) => {
  const d = parse(await get(`/legal/${slug}/`)), h1 = d.querySelector("h1");
  let root = h1; while (root && !root.querySelector("h2")) root = root.parentNode;
  const flat = []; // walk in order: an h2 opens a section, everything after belongs to it
  (function walk(n) {
    for (const c of n.childNodes) {
      if (c.nodeType !== 1) continue;
      const tag = c.rawTagName.toLowerCase();
      if (tag === "h2") flat.push({ h2: text(c), id: slugify(text(c)) });
      else if (c.querySelector("h2")) walk(c);
      else if (!["h1", "nav", "script", "style", "form"].includes(tag)) flat.push(...blocks(parse(c.outerHTML)));
    }
  })(root);
  const out = { title: text(h1), effective: text(root).match(/Effective date: ([\d]+ \w+ \d{4})/)?.[1] ?? null, intro: [], sections: [] };
  for (const b of flat) {
    if (b.h2) out.sections.push({ id: b.id, title: b.h2, blocks: [] });
    else if (/^(Legal|Effective date)/.test(b.h ?? "") || /^\/?\s*Home/.test(b.h ?? "")) continue;
    else (out.sections.at(-1)?.blocks ?? out.intro).push(b);
  }
  legal[slug] = out;
});
// The new site stores different things in the browser from the old one, so its list of items differs too.
for (const b of legal.cookies.sections.flatMap((s) => s.blocks)) if (b.t === "table") b.rows = [
  ["impala-currency", "Saves your currency preference", "Persistent"],
  ["impala-saved", "Remembers the homes you saved, in this browser only", "Persistent"],
  ...b.rows.filter(([k]) => k.includes("Cloudflare")),
];
await save("legal", legal);

console.log(`${cards.length} projects, ${articles.length} articles, ${Object.keys(guides).length} guides, ${Object.keys(legal).length} legal pages`);
