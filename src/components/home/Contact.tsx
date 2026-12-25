import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Reveal } from "@/components/ui/Motion";
import site from "@/data/site.json";
import { ContactForm } from "./ContactForm";

export function Contact({ locale, t }: { locale: Locale; t: Dictionary }) {
  const c = t.contact;
  const link = "underline decoration-ink/25 underline-offset-4 transition-colors hover:decoration-ink";
  return (
    <section id="contact" className="px-2.5 pb-4 sm:px-4">
      <div className="mx-auto grid max-w-[112rem] gap-12 rounded-panel bg-sand px-4 py-14 sm:px-10 lg:grid-cols-2 lg:gap-20 lg:px-14 lg:py-24">
        <Reveal className="px-2 sm:px-0">
          <AccentHeading text={c.h2} className="max-w-[12ch]" />
          <p className="mt-6 max-w-[42ch] text-lg text-ink/75">{c.text}</p>
          <dl className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-2">
            <div>
              <dt className="text-[0.875rem] text-ink/70">{c.call}</dt>
              <dd className="mt-1"><a className={link} href={`tel:${site.phone}`}><bdi dir="ltr">{site.phoneDisplay}</bdi></a></dd>
              <dd className="mt-1"><a className={link} href={`tel:${site.landline}`}><bdi dir="ltr">{site.landlineDisplay}</bdi></a></dd>
            </div>
            <div>
              <dt className="text-[0.875rem] text-ink/70">{c.email}</dt>
              <dd className="mt-1"><a className={link} href={`mailto:${site.email}`}>{site.email}</a></dd>
            </div>
            <div>
              <dt className="text-[0.875rem] text-ink/70">{c.visit}</dt>
              <dd className="mt-1 max-w-[28ch]">{site.address[locale]}</dd>
              <dd className="mt-1"><a className={link} href={site.map} target="_blank" rel="noopener">{c.directions}</a></dd>
            </div>
            <div>
              <dt className="text-[0.875rem] text-ink/70">{c.hours}</dt>
              <dd className="mt-1">{c.hoursValue}</dd>
            </div>
          </dl>
        </Reveal>
        <Reveal delay={0.1} className="self-center">
          <ContactForm t={c} phone={site.whatsapp} />
        </Reveal>
      </div>
    </section>
  );
}
