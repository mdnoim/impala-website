import { ValuationForm } from "@/components/detail/ValuationForm";
import { Breadcrumbs } from "@/components/page/Breadcrumbs";
import { AccentHeading } from "@/components/ui/AccentHeading";
import site from "@/data/site.json";
import { pageMeta } from "@/lib/meta";
import { load, type PageProps } from "@/lib/page";

export async function generateMetadata({ params }: PageProps) {
  const { locale, t } = await load(params);
  return pageMeta({ locale, path: "/valuation/", title: t.valuation.title, description: t.valuation.description });
}

export default async function Page({ params }: PageProps) {
  const { locale, t } = await load(params);
  const x = t.valuation;
  const { name, optional, noteAsk } = t.enquiry;
  return (
    <div className="shell pt-6 pb-18 lg:pt-10 lg:pb-28">
      <Breadcrumbs trail={[[t.nav.valuation]]} locale={locale} t={t} />
      <div className="mt-8 grid gap-12 lg:mt-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <AccentHeading as="h1" text={x.h1} className="max-w-[11ch] text-[clamp(2.9rem,1.8rem+4.4vw,6rem)]" />
          <p className="mt-6 max-w-[40ch] text-lg text-ink/75">{x.text}</p>
          <ul className="mt-10 max-w-[30rem]">{x.points.map((p) => <li key={p.t} className="border-t border-line py-5"><p className="font-semibold">{p.t}</p><p className="mt-1 text-ink/75">{p.d}</p></li>)}</ul>
        </div>
        <ValuationForm t={x} enquiry={{ name, optional, noteAsk }} phone={site.whatsapp} />
      </div>
    </div>
  );
}
