import Image from "next/image";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { mediaUrl } from "@/lib/media";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";

/** A rounded full-width photo with the heading set over its lower edge. */
export function PhotoHero({ image, credit, trail, locale, t, tall = false, position = "50% 50%", children }: {
  image: string; credit?: string; trail: Crumb[]; locale: Locale; t: Pick<Dictionary, "common">; tall?: boolean; position?: string; children: React.ReactNode;
}) {
  return (
    <header className="px-2.5 sm:px-4">
      <div className={`on-dark relative isolate mx-auto flex max-w-[112rem] flex-col justify-between overflow-hidden rounded-panel bg-ink p-6 text-white [--accent:var(--color-rose)] sm:p-10 lg:p-14 ${tall ? "min-h-[min(calc(100svh-6rem),56rem)]" : "min-h-[30rem] lg:min-h-[38rem]"}`}>
        <Image src={mediaUrl(image)} alt="" fill preload fetchPriority="high" quality={80} sizes="(max-aspect-ratio: 16/9) 140vh, 100vw" style={{ objectPosition: position }} className="-z-20 object-cover" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/45 to-black/45" />
        <Breadcrumbs trail={trail} locale={locale} t={t} className="text-white/90" />
        <div className="pt-24">{children}</div>
      </div>
      {credit && <p className="mx-auto max-w-[112rem] px-4 pt-3 text-[0.8125rem] text-muted">{credit}</p>}
    </header>
  );
}
