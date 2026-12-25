import { ProjectsBrowser } from "@/components/browse/ProjectsBrowser";
import { AskBand } from "@/components/page/AskBand";
import { PhotoHero } from "@/components/page/PhotoHero";
import { AccentHeading } from "@/components/ui/AccentHeading";
import home from "@/data/home.json";
import site from "@/data/site.json";
import { fill } from "@/i18n/fill";
import { getProjects } from "@/lib/data";
import { whatsapp } from "@/lib/format";
import { pageMeta } from "@/lib/meta";
import { load, pickText, type PageProps } from "@/lib/page";

export async function generateMetadata({ params }: PageProps) {
  const { locale, t } = await load(params);
  return pageMeta({ locale, path: "/commercial/", title: t.commercial.title, description: t.commercial.description });
}

export default async function Page({ params }: PageProps) {
  const { locale, t } = await load(params);
  const c = t.commercial;
  const projects = (await getProjects()).filter((p) => p.commercial);
  const hero = projects.find((p) => p.slug === home.commercial.project) ?? projects[0];
  return (
    <>
      <PhotoHero image={home.commercial.image ?? hero.image} credit={fill(t.prime.credit, { name: hero.name })} trail={[[t.nav.commercial]]} locale={locale} t={t}>
        <AccentHeading as="h1" text={c.h1} className="max-w-[17ch] text-[clamp(2.7rem,1.7rem+4.2vw,5.75rem)]" />
        <p className="mt-6 max-w-[46ch] text-lg text-white/90">{c.text}</p>
      </PhotoHero>
      <div className="pt-12 lg:pt-16" />
      <ProjectsBrowser kind="commercial" projects={projects} phone={site.whatsapp} locale={locale} t={pickText(t, "filters", "map", "types", "places", "search", "offPlan", "project", "commercial", "prime")} />
      <AskBand title={c.lease} text={c.leaseText} cta={c.cta} href={whatsapp(site.whatsapp, c.message)} />
    </>
  );
}
