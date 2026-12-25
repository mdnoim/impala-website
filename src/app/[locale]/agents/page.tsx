import { AgentCard } from "@/components/cards/AgentCard";
import { PageIntro } from "@/components/page/PageIntro";
import { getAgents } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import { load, type PageProps } from "@/lib/page";

export async function generateMetadata({ params }: PageProps) {
  const { locale, t } = await load(params);
  return pageMeta({ locale, path: "/agents/", title: t.teamPage.title, description: t.teamPage.description });
}

export default async function Page({ params }: PageProps) {
  const { locale, t } = await load(params);
  const agents = await getAgents();
  return (
    <>
      <PageIntro h1={t.teamPage.h1} text={t.teamPage.text} trail={[[t.nav.team]]} locale={locale} t={t} />
      <h2 className="sr-only">{t.teamPage.title}</h2>
      <ul className="shell grid gap-x-7 gap-y-14 pb-18 sm:grid-cols-2 lg:grid-cols-3 lg:pb-28">
        {agents.map((a) => <li key={a.slug}><AgentCard agent={a} locale={locale} t={t} /></li>)}
      </ul>
    </>
  );
}
