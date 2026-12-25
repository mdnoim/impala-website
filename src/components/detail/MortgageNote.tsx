import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Price } from "@/components/ui/UiProvider";
import { RATES, minDown, monthly } from "@/lib/mortgage";

/** A first idea of the monthly cost, at the lowest down payment a bank may accept. */
export function MortgageNote({ price, offPlan, locale, t }: { price: number; offPlan: boolean; locale: Locale; t: Dictionary }) {
  const down = offPlan ? 50 : minDown(price).expat;
  const m = t.mortgages;
  return (
    <section className="mt-14 rounded-panel bg-sand p-6 sm:p-8">
      <h2 className="font-medium">{t.listingPage.estimate}</h2>
      <p className="price mt-2 text-[2.25rem]"><Price aed={monthly(price * (1 - down / 100), RATES.fixed, RATES.defaultYears)} /></p>
      <p className="mt-2 mb-6 max-w-[60ch] text-[0.9375rem] text-ink/75">{fill(m.estimateNote, { d: down, r: RATES.fixed, y: RATES.defaultYears })}</p>
      <ArrowLink href={`${href(locale, "/mortgages/")}?price=${price}&down=${down}`}>{m.open}</ArrowLink>
    </section>
  );
}
