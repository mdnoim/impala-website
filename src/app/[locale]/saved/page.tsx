import { SavedHomes } from "@/components/browse/SavedHomes";
import { PageIntro } from "@/components/page/PageIntro";
import site from "@/data/site.json";
import { getListings, toHome } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import { load, pickText, type PageProps } from "@/lib/page";

export async function generateMetadata({ params }: PageProps) {
  const { locale, t } = await load(params);
  return { ...pageMeta({ locale, path: "/saved/", title: t.savedPage.title, description: t.savedPage.text }), robots: { index: false } };
}

export default async function Page({ params }: PageProps) {
  const { locale, t } = await load(params);
  return (
    <>
      <PageIntro h1={t.savedPage.h1} text={t.savedPage.text} trail={[[t.savedPage.title]]} locale={locale} t={t} />
      <SavedHomes homes={(await getListings()).map(toHome)} site={site.url} phone={site.whatsapp} locale={locale} t={pickText(t, "savedPage", "listing", "types", "places")} />
    </>
  );
}
