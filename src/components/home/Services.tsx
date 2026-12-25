import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Motion";
import type { Service } from "@/lib/types";

export function Services({ services, locale, t }: { services: Service[]; locale: Locale; t: Dictionary }) {
  return (
    <section className="bg-cream">
      <div className="shell grid gap-12 py-18 lg:grid-cols-12 lg:gap-16 lg:py-32">
        <div className="lg:col-span-4">
          <Reveal className="lg:sticky lg:top-32">
            <AccentHeading text={t.services.h2} />
            <p className="mt-6 mb-8 max-w-[30ch] text-lg text-ink/75">{t.services.text}</p>
            <ArrowLink href={href(locale, "/services/")}>{t.services.all}</ArrowLink>
          </Reveal>
        </div>
        <ul className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
          {services.map((s) => (
            <li key={s.slug} className="border-t border-ink/15">
              <Link href={`${href(locale, "/services/")}#${s.slug}`} className="group block h-full py-5 lg:py-6">
                <h3 className="display text-[1.5rem] transition-colors duration-300 display-sm group-hover:text-clay-deep">
                  {locale === "ar" ? s.nameAr : s.name}
                </h3>
                <p className="mt-2 max-w-[42ch] text-[0.9375rem] leading-relaxed text-ink/75">{locale === "ar" ? s.textAr : s.text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
