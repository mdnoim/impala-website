import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { href, type Locale } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Motion";
import { mediaUrl } from "@/lib/data";
import type { Area } from "@/lib/types";

/** Eight tiles: 7+5, 4+4+4, then 5+4+3 across a twelve-column grid. */
const SPANS = ["", "lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-5", "lg:col-span-4", "lg:col-span-3"];

export function Areas({ areas, homes, dubaiImage, locale, t }: { areas: Area[]; homes: Record<string, number>; dubaiImage: string; locale: Locale; t: Dictionary }) {
  const tiles = [
    ...areas.map((a) => {
      const n = homes[a.name] ?? 0;
      return {
        key: a.slug,
        name: locale === "ar" ? a.nameAr : a.name,
        note: locale === "ar" ? a.noteAr : a.note,
        meta: n === 0 ? t.areas.guide : n === 1 ? t.areas.homes.one : fill(t.areas.homes.many, { n }),
        image: a.image!,
        href: `/areas/${a.slug}/`,
      };
    }),
    { key: "dubai", name: t.areas.dubai, note: t.areas.dubaiNote, meta: t.areas.dubaiMeta, image: dubaiImage, href: "/off-plan/dubai/" },
  ];
  return (
    <section className="shell py-18 lg:py-32">
      <Reveal className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end">
        <AccentHeading text={t.areas.h2} className="max-w-[15ch]" />
        <p className="max-w-[38ch] text-lg text-muted lg:justify-self-end">{t.areas.text}</p>
      </Reveal>
      <ul className="on-dark mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-16 lg:grid-cols-12">
        {tiles.map((a, i) => (
          <Reveal as="li" key={a.key} delay={(i % 3) * 0.06} className={`${SPANS[i]} ${i === 0 ? "col-span-2 lg:col-span-7" : i === tiles.length - 1 ? "max-lg:col-span-2" : ""}`}>
            <Link href={href(locale, a.href)} className={`group relative isolate flex h-52 flex-col justify-between overflow-hidden rounded-card bg-ink p-4 text-white sm:p-5 sm:h-72 ${i < 2 ? "lg:h-[27rem]" : "lg:h-80"}`}>
              <Image
                src={mediaUrl(a.image)}
                alt=""
                fill
                sizes={i === 0 ? "(min-width: 1024px) 48rem, 92vw" : "(min-width: 1024px) 34rem, 46vw"}
                quality={70}
                className="-z-20 object-cover transition-transform duration-[1.4s] ease-out-soft group-hover:scale-[1.05]"
              />
              <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/40 to-black/5 sm:via-black/30" />
              <span className="self-start rounded-full bg-paper/92 px-3.5 py-1.5 text-[0.8125rem] font-medium text-ink">{a.meta}</span>
              <span>
                <span className={`display display-sm block ${i === 0 ? "text-[2rem] lg:text-[2.6rem]" : i === 1 ? "text-[1.375rem] sm:text-[2rem] lg:text-[2.6rem]" : "text-[1.375rem] sm:text-[1.75rem]"}`}>{a.name}</span>
                <span className={`mt-1.5 max-w-[36ch] text-[0.9375rem] leading-snug text-white/90 ${i === 0 || i === tiles.length - 1 ? "block" : "hidden sm:block"}`}>{a.note}</span>
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
      <div className="mt-10">
        <ArrowLink href={href(locale, "/areas/")}>{t.areas.all}</ArrowLink>
      </div>
    </section>
  );
}
