import Image from "next/image";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Motion";
import { mediaUrl } from "@/lib/media";

export function Why({ image, credit, locale, t }: { image: string; credit: string; locale: Locale; t: Dictionary }) {
  return (
    <section className="shell grid gap-12 py-18 lg:grid-cols-12 lg:gap-16 lg:py-32">
      <Reveal className="lg:col-span-5">
        <figure>
          <div className="relative aspect-[4/5] overflow-hidden rounded-panel bg-sand">
            <Image src={mediaUrl(image)} alt="" fill sizes="(min-width: 1024px) 34rem, 92vw" quality={80} className="object-cover object-[78%_50%]" />
          </div>
          <figcaption className="pt-3 text-[0.8125rem] text-muted">{fill(t.why.credit, { name: credit })}</figcaption>
        </figure>
      </Reveal>
      <div className="lg:col-span-7 lg:pt-6">
        <Reveal>
          <AccentHeading text={t.why.h2} />
          <p className="mt-7 max-w-[46ch] text-xl leading-relaxed">{t.why.lead}</p>
        </Reveal>
        <Reveal className="mt-12">
          <dl>
            {t.why.points.map((p) => (
              <div key={p.t} className="grid gap-x-8 gap-y-1 border-t border-line py-5 sm:grid-cols-[14rem_1fr]">
                <dt className="font-medium">{p.t}</dt>
                <dd className="max-w-[48ch] text-muted">{p.d}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <div className="mt-6">
          <ArrowLink href={href(locale, "/about/")}>{t.why.about}</ArrowLink>
        </div>
      </div>
    </section>
  );
}
