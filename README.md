# Impala Real Estate website

Next.js (App Router), TypeScript, Tailwind CSS 4 and Motion (the current name of Framer Motion).

**Status:** every page is built, in English (`/`) and Arabic (`/ar/`). The AI property
finder works in demo mode until an API key is added. Still to come: the sitemap and the import of the
remaining project pages.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000. `npm run build` makes the production version. Building downloads the
fonts from Google Fonts, so it needs an internet connection.

## Where things are

| Path | What it holds |
|---|---|
| `src/data/home.json` | Which homes, projects and articles the homepage shows |
| `src/data/listings.json` | All 97 homes, imported from the current site |
| `src/data/projects.json`, `project-details.json` | 126 projects: off-plan, prime and commercial |
| `src/data/{area-guides,market}.json` | Area guides, and indicative prices for each area |
| `src/data/{insight-bodies,legal}.json` | Article text and legal pages |
| `src/data/{agents,areas,services,insights,site}.json` | Team, areas, services, articles, contact details |
| `src/i18n/{en,ar}.ts`, `{en,ar}.pages.ts` | All interface text. **The Arabic needs a native speaker's check.** |
| `src/lib/data.ts` | The only file that knows where content comes from |
| `src/lib/finder/`, `src/components/chat/` | The property finder: search, replies and the chat panel |
| `src/lib/mortgage.ts` | Mortgage rates, fees and lending limits. **Check these every month.** |
| `src/app/[locale]/` | One folder for each page |
| `src/app/globals.css` | Brand colours, fonts and type styles |

## Ask Impala AI

The chat sends each message to `src/app/api/chat/route.ts`, which searches the same data as the rest of the
site. Every home shown comes from that data, never from the model's own words.

| File in `src/lib/finder/` | What it does |
|---|---|
| `search.ts` | Finds homes and projects, and the closest ones when nothing matches |
| `claude.ts` | The full assistant: its instructions and the tools it may use |
| `basic.ts`, `read.ts` | Demo mode: a keyword search in English and Arabic |

**Switch it on.** Copy `.env.example` to `.env.local` and add your key as `ANTHROPIC_API_KEY`. For the
published site, add the same name under Settings > Environment Variables in Vercel, then redeploy. The key is
only read on the server. Never put it in a file that is committed.

Without a key the chat runs in demo mode and says so. If the API can't be reached, it uses the same keyword search.

**Before launch**, set a monthly spend limit in the Claude Console and add a rate-limit rule for `/api/chat`
in Vercel's Firewall. The limit in the code (30 messages in 10 minutes for each visitor) is counted
separately on each server, so it only slows misuse down. The privacy policy should also say that chat
messages are sent to Anthropic, which provides the AI.

## Updating content

Homes come from `import-site.mjs`. Projects, guides, articles, prices and legal pages come from
`import-pages.mjs`. `fetch-media.mjs` then saves the photos the main pages use.

```bash
node scripts/import-site.mjs
```

```bash
node scripts/import-pages.mjs
```

```bash
node scripts/fetch-media.mjs
```

Photos listed in `src/data/media.json` are served from `public/media`. All others load from
impalarealestate.com, so copy them over **before** the domain moves to this site.

The mortgage page gives the date each rate was checked. When you change a figure in `src/lib/mortgage.ts`,
change that date in `src/i18n/en.pages.ts` and `ar.pages.ts` too.

Maps use [OpenFreeMap](https://openfreemap.org), which is free and needs no key. `public/map/rtl-text.js` is
Mapbox's open-source plugin that joins Arabic letters on the map; its licence is beside it.

## Connecting a CRM or listing feed

Replace the function bodies in `src/lib/data.ts` with calls to the feed and map the result to the types in
`src/lib/types.ts`. No page or component needs to change.

## Going live

Search engines are blocked by default so a preview is never indexed. On the live Vercel project set
`NEXT_PUBLIC_SITE_LIVE` to `true`.
