# Impala Real Estate website

Next.js (App Router), TypeScript, Tailwind CSS 4 and Motion (the current name of Framer Motion).

**Status:** the homepage is built, in English (`/`) and Arabic (`/ar/`). Every other link opens a
"This page is next" page until it is built.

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
| `src/data/projects.json` | 40 off-plan projects |
| `src/data/{agents,areas,services,insights,site}.json` | Team, areas, services, articles, contact details |
| `src/i18n/en.ts`, `ar.ts` | All interface text. **The Arabic needs a native speaker's check.** |
| `src/lib/data.ts` | The only file that knows where content comes from |
| `src/app/globals.css` | Brand colours, fonts and type styles |

## Updating content

Re-import homes and projects from the current site, then fetch the photos the homepage uses:

```bash
node scripts/import-site.mjs
```

```bash
node scripts/fetch-media.mjs
```

Photos listed in `src/data/media.json` are served from `public/media`. All others load from
impalarealestate.com, so copy them over **before** the domain moves to this site.

The payment bar on project cards treats the last instalment as due on handover. That was checked for the
eight projects in `home.json`. Check it before featuring another one.

## Connecting a CRM or listing feed

Replace the function bodies in `src/lib/data.ts` with calls to the feed and map the result to the types in
`src/lib/types.ts`. No page or component needs to change.

## Going live

Search engines are blocked by default so a preview is never indexed. On the live Vercel project set
`NEXT_PUBLIC_SITE_LIVE` to `true`.
