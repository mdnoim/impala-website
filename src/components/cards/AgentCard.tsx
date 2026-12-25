import { Mail, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { initials } from "@/components/detail/AgentLine";
import { BrandIcon } from "@/components/ui/icons";
import { whatsapp } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import type { Agent } from "@/lib/types";

const round = "grid size-12 place-items-center rounded-full transition-colors duration-300";

export function AgentButtons({ agent: a, locale, t }: { agent: Agent; locale: Locale; t: Dictionary }) {
  const name = locale === "ar" ? a.nameAr : a.name;
  return (
    <div className="flex gap-2">
      <a href={whatsapp(a.phone, fill(t.teamPage.message, { name }))} target="_blank" rel="noopener" aria-label={fill(t.team.whatsapp, { name })} className={`${round} bg-palm text-paper hover:bg-ink`}><BrandIcon name="whatsapp" className="size-5" /></a>
      <a href={`tel:${a.phone}`} aria-label={fill(t.team.call, { name })} className={`${round} border border-ink/20 hover:border-ink`}><Phone aria-hidden className="size-4.5" strokeWidth={1.7} /></a>
      <a href={`mailto:${a.email}`} aria-label={fill(t.teamPage.email, { name })} className={`${round} border border-ink/20 hover:border-ink`}><Mail aria-hidden className="size-4.5" strokeWidth={1.7} /></a>
    </div>
  );
}

export function AgentPhoto({ agent: a, locale, sizes, className = "", priority }: { agent: Agent; locale: Locale; sizes: string; className?: string; priority?: boolean }) {
  return (
    <div className={`relative grid aspect-[4/5] place-items-center overflow-hidden rounded-card bg-sand ${className}`}>
      {a.photo ? <Image src={mediaUrl(a.photo)} alt="" fill preload={priority} sizes={sizes} quality={80} className="object-cover object-top transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.035]" /> : <span aria-hidden className="display text-[5rem] text-palm">{initials(locale === "ar" ? a.nameAr : a.name)}</span>}
    </div>
  );
}

export function AgentCard({ agent: a, locale, t }: { agent: Agent; locale: Locale; t: Dictionary }) {
  const ar = locale === "ar";
  const list = new Intl.ListFormat(ar ? "ar" : "en-GB", { type: "conjunction" });
  return (
    <article className="group relative flex h-full flex-col">
      <AgentPhoto agent={a} locale={locale} sizes="(min-width: 1024px) 27rem, (min-width: 640px) 46vw, 92vw" />
      <h3 className="display display-sm mt-6 text-[1.75rem]"><Link href={href(locale, `/agents/${a.slug}/`)} className="after:absolute after:inset-0 after:rounded-card">{ar ? a.nameAr : a.name}</Link></h3>
      <p className="mt-1 text-muted">{ar ? a.roleAr : a.role}</p>
      <p className="mt-3 mb-5 text-[0.9375rem] text-ink/80">{fill(t.team.speaks, { list: list.format(a.languages.map((l) => t.languages[l])) })}</p>
      <div className="relative z-10 mt-auto"><AgentButtons agent={a} locale={locale} t={t} /></div>
    </article>
  );
}
