import { HomesBrowser } from "@/components/browse/HomesBrowser";
import site from "@/data/site.json";
import { getListings, toHome } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import { load, pickText } from "@/lib/page";
import type { Purpose } from "@/lib/types";
import { PageIntro } from "./PageIntro";

type Params = Promise<{ locale: string }>;

export async function homesMeta(params: Params, page: "buy" | "rent") {
  const { locale, t } = await load(params);
  return pageMeta({ locale, path: `/${page}/`, title: t[page].title, description: t[page].description });
}

export async function HomesPage({ params, page, purpose }: { params: Params; page: "buy" | "rent"; purpose: Purpose }) {
  const { locale, t } = await load(params);
  const homes = (await getListings()).filter((l) => l.purpose === purpose).map(toHome);
  return (
    <>
      <PageIntro h1={t[page].h1} text={t[page].text} trail={[[t.nav[page]]]} locale={locale} t={t} />
      <HomesBrowser homes={homes} purpose={purpose} phone={site.whatsapp} locale={locale} t={pickText(t, "filters", "map", "listing", "types", "places", "search")} />
    </>
  );
}
