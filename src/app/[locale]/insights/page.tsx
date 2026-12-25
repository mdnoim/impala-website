import { ArticlesBrowser } from "@/components/browse/ArticlesBrowser";
import { PageIntro } from "@/components/page/PageIntro";
import { articleRows } from "@/lib/articles";
import { pageMeta } from "@/lib/meta";
import { load, pickText, type PageProps } from "@/lib/page";

export async function generateMetadata({ params }: PageProps) {
  const { locale, t } = await load(params);
  return pageMeta({ locale, path: "/insights/", title: t.insightsPage.title, description: t.insightsPage.description });
}

export default async function Page({ params }: PageProps) {
  const { locale, t } = await load(params);
  return (
    <>
      <PageIntro h1={t.insights.h2} text={t.insights.text} trail={[[t.nav.insights]]} locale={locale} t={t} />
      <ArticlesBrowser articles={await articleRows(locale)} locale={locale} t={pickText(t, "insights", "insightsPage")} />
    </>
  );
}
