import { AskBand } from "@/components/page/AskBand";
import { PageIntro } from "@/components/page/PageIntro";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { BrandIcon } from "@/components/ui/icons";
import site from "@/data/site.json";
import { href } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { getServices } from "@/lib/data";
import { whatsapp } from "@/lib/format";
import { pageMeta } from "@/lib/meta";
import { load, type PageProps } from "@/lib/page";

export async function generateMetadata({ params }: PageProps) {
  const { locale, t } = await load(params);
  return pageMeta({ locale, path: "/services/", title: t.servicesPage.title, description: t.servicesPage.description });
}

export default async function Page({ params }: PageProps) {
  const { locale, t, ar } = await load(params);
  const x = t.servicesPage;
  const services = await getServices();
  return (
    <>
      <PageIntro h1={x.h1} text={x.text} trail={[[t.nav.services]]} locale={locale} t={t} />
      <ul className="shell pb-18 lg:pb-28">
        {services.map((s) => {
          const name = ar ? s.nameAr : s.name;
          const link = x.links[s.slug];
          return (
            <li key={s.slug} id={s.slug} className="grid scroll-mt-28 gap-4 border-t border-line py-8 transition-colors duration-700 target:border-clay lg:grid-cols-[1.1fr_1.2fr_auto] lg:items-center lg:gap-12 lg:py-10">
              <h2 className="display display-sm text-[clamp(1.75rem,1.3rem+1.6vw,2.6rem)]">{name}</h2>
              <p className="max-w-[48ch] text-ink/80">{ar ? s.textAr : s.text}</p>
              <div className="flex flex-wrap items-center gap-3 lg:w-[19rem] lg:flex-col lg:items-start">
                {link && <ArrowLink href={href(locale, link[0])}>{link[1]}</ArrowLink>}
                <a href={whatsapp(site.whatsapp, fill(x.message, { service: name }))} target="_blank" rel="noopener" aria-label={`${x.ask}: ${name}`} className="inline-flex min-h-11 items-center gap-2.5 rounded-full px-1 text-[0.9375rem] font-medium underline decoration-ink/25 underline-offset-4 transition-colors hover:decoration-ink">
                  <BrandIcon name="whatsapp" className="size-4.5 text-palm" />{x.ask}
                </a>
              </div>
            </li>
          );
        })}
      </ul>
      <AskBand title={x.sell} text={x.sellText} cta={x.sellCta} page href={href(locale, "/valuation/")} />
    </>
  );
}
