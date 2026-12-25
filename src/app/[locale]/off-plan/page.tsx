import { ProjectsBrowser } from "@/components/browse/ProjectsBrowser";
import { PageIntro } from "@/components/page/PageIntro";
import site from "@/data/site.json";
import { getProjects, isResidential } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import { load, pickText, type PageProps } from "@/lib/page";

export async function generateMetadata({ params }: PageProps) {
  const { locale, t } = await load(params);
  return pageMeta({ locale, path: "/off-plan/", title: t.offPlanPage.title, description: t.offPlanPage.description });
}

export default async function Page({ params }: PageProps) {
  const { locale, t } = await load(params);
  const p = t.offPlanPage;
  return (
    <>
      <PageIntro h1={p.h1} text={p.text} trail={[[t.nav.offPlan]]} locale={locale} t={t} />
      <ProjectsBrowser projects={(await getProjects()).filter(isResidential)} phone={site.whatsapp} locale={locale} t={pickText(t, "filters", "map", "types", "places", "search", "offPlan", "project", "commercial", "prime")} />
      <p className="shell -mt-8 max-w-[90ch] pb-18 text-[0.9375rem] text-muted">{p.note} {t.offPlan.renders}</p>
    </>
  );
}
