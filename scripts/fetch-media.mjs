/**
 * Downloads the photos the site serves itself (hero, featured cards, team) into public/media,
 * resized to a sensible maximum. Every other photo keeps loading from the current site.
 * Usage: node scripts/fetch-media.mjs
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import sharp from "sharp";

const BASE = "https://impalarealestate.com";
const root = new URL("../", import.meta.url);
const json = async (f) => JSON.parse(await readFile(new URL(`src/data/${f}.json`, root)));
const [home, listings, projects, agents, areas] = await Promise.all(["home", "listings", "projects", "agents", "areas"].map(json));

const paths = new Set([
  home.hero.image, home.why.image, home.insightsImage, home.dubaiImage, home.prime.image, home.commercial.image,
  ...home.listings.map((id) => listings.find((l) => l.id === id).images[0]),
  ...home.projects.map((s) => projects.find((p) => p.slug === s).image),
  ...agents.map((a) => a.photo).filter(Boolean),
  ...areas.map((a) => a.image).filter(Boolean),
]);
const done = [];
await Promise.all([...paths].map(async (p) => {
  const r = await fetch(BASE + p);
  if (!r.ok) throw new Error(`${r.status} ${p}`);
  const out = new URL(`public/media${p}`, root);
  await mkdir(dirname(out.pathname), { recursive: true });
  const img = sharp(Buffer.from(await r.arrayBuffer())).resize({ width: 2400, withoutEnlargement: true });
  await writeFile(out, await (/webp$/.test(p) ? img.webp({ quality: 84 }) : /png$/.test(p) ? img.png() : img.jpeg({ quality: 86, mozjpeg: true })).toBuffer());
  done.push(p);
}));
await writeFile(new URL("src/data/media.json", root), JSON.stringify(done.sort(), null, 2) + "\n");
console.log(`${done.length} photos saved`);
