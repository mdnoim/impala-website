import { Calculator } from "@/components/mortgage/Calculator";
import { AskBand } from "@/components/page/AskBand";
import { PageIntro } from "@/components/page/PageIntro";
import { AccentHeading } from "@/components/ui/AccentHeading";
import site from "@/data/site.json";
import { whatsapp } from "@/lib/format";
import { pageMeta } from "@/lib/meta";
import { load, type PageProps } from "@/lib/page";

export async function generateMetadata({ params }: PageProps) {
  const { locale, t } = await load(params);
  return pageMeta({ locale, path: "/mortgages/", title: t.mortgages.title, description: t.mortgages.description });
}

export default async function Page({ params }: PageProps) {
  const { locale, t } = await load(params);
  const m = t.mortgages;
  return (
    <>
      <PageIntro h1={m.h1} text={m.text} trail={[[t.nav.mortgages]]} locale={locale} t={t} />
      <Calculator t={m} search={t.search} locale={locale} phone={site.whatsapp} />
      <section className="shell grid gap-10 py-18 lg:grid-cols-2 lg:gap-20 lg:py-28 *:min-w-0">
        <div>
          <AccentHeading text={m.limits} className="max-w-[14ch]" />
          <p className="mt-5 max-w-[40ch] text-lg text-muted">{m.limitsText}</p>
        </div>
        <div>
          <div tabIndex={0} role="region" aria-label={m.limitsText} className="overflow-x-auto">
            <table className="w-full min-w-[22rem] text-start">
              <thead><tr>{m.limitsHead.map((h) => <th key={h} scope="col" className="py-3 pe-4 text-start align-bottom text-[0.9375rem] font-normal text-muted">{h}</th>)}</tr></thead>
              <tbody>
                {m.limitsRows.map(([k, ...v]) => (
                  <tr key={k} className="border-t border-line">
                    <th scope="row" className="py-4 pe-4 text-start font-medium">{k}</th>
                    {v.map((x, i) => <td key={i} className="price py-4 pe-4 text-[1.375rem]"><bdi>{x}</bdi></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[0.9375rem] text-muted">{m.limitsNote}</p>
        </div>
      </section>
      <AskBand title={m.advisor} text={m.advisorText} cta={m.cta} href={whatsapp(site.whatsapp, m.advisorMessage)} />
    </>
  );
}
