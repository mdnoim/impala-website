import { Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { BrandIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Motion";
import { mediaUrl } from "@/lib/media";
import { whatsapp } from "@/lib/format";
import type { Agent } from "@/lib/types";

export function Team({ agents, locale, t }: { agents: Agent[]; locale: Locale; t: Dictionary }) {
  const list = new Intl.ListFormat(locale === "ar" ? "ar" : "en-GB", { type: "conjunction" });
  return (
    <section className="shell py-18 lg:py-32">
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <AccentHeading text={t.team.h2} className="max-w-[12ch]" />
          <p className="mt-5 text-lg text-muted">{t.team.text}</p>
        </div>
        <ArrowLink href={href(locale, "/agents/")}>{t.team.all}</ArrowLink>
      </Reveal>
      <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 lg:mt-16 lg:grid-cols-4">
        {agents.map((a, i) => {
          const name = locale === "ar" ? a.nameAr : a.name;
          return (
            <Reveal as="li" key={a.slug} delay={i * 0.07} className="group relative flex flex-col">
              <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-sand">
                {a.photo && (
                  <Image src={mediaUrl(a.photo)} alt="" fill sizes="(min-width: 1024px) 20rem, 46vw" quality={80} className="object-cover object-top transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.035]" />
                )}
              </div>
              <h3 className="mt-5 text-[1.125rem] font-medium">
                <Link href={href(locale, `/agents/${a.slug}/`)} className="after:absolute after:inset-0 after:rounded-card">{name}</Link>
              </h3>
              <p className="text-[0.9375rem] text-muted">{locale === "ar" ? a.roleAr : a.role}</p>
              <p className="mt-2 mb-4 text-[0.875rem] leading-snug text-ink/80">{fill(t.team.speaks, { list: list.format(a.languages.map((l) => t.languages[l])) })}</p>
              <div className="relative z-10 mt-auto flex gap-2">
                <a href={whatsapp(a.phone, t.whatsapp.greeting)} target="_blank" rel="noopener" aria-label={fill(t.team.whatsapp, { name })} className="grid size-11 place-items-center rounded-full bg-palm text-paper transition-colors duration-300 hover:bg-ink">
                  <BrandIcon name="whatsapp" className="size-5" />
                </a>
                <a href={`tel:${a.phone}`} aria-label={fill(t.team.call, { name })} className="grid size-11 place-items-center rounded-full border border-ink/20 transition-colors duration-300 hover:border-ink">
                  <Phone aria-hidden className="size-4.5" strokeWidth={1.7} />
                </a>
              </div>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
