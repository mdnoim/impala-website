import { Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { mediaUrl } from "@/lib/media";
import type { Agent } from "@/lib/types";

export const initials = (name: string) => name.split(" ").map((x) => x[0]).slice(0, 2).join("");

/** The named advisor, with a direct call button. */
export function AgentLine({ agent: a, label, locale, t }: { agent: Agent; label: string; locale: Locale; t: Dictionary }) {
  const name = locale === "ar" ? a.nameAr : a.name;
  return (
    <div className="flex items-center gap-4">
      <span className="relative grid size-18 shrink-0 place-items-center overflow-hidden rounded-full bg-sand">
        {a.photo ? <Image src={mediaUrl(a.photo)} alt="" fill sizes="4.5rem" className="object-cover object-top" /> : <span aria-hidden className="display display-sm text-[1.5rem] text-palm">{initials(name)}</span>}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[0.8125rem] text-ink/75">{label}</p>
        <p className="font-semibold"><Link href={href(locale, `/agents/${a.slug}/`)} className="underline-offset-4 hover:underline">{name}</Link></p>
        <p className="text-[0.875rem] text-ink/75">{locale === "ar" ? a.roleAr : a.role}</p>
      </div>
      <a href={`tel:${a.phone}`} aria-label={fill(t.team.call, { name })} className="grid size-12 shrink-0 place-items-center rounded-full border border-ink/20 transition-colors hover:border-ink">
        <Phone aria-hidden className="size-4.5" strokeWidth={1.7} />
      </a>
    </div>
  );
}
