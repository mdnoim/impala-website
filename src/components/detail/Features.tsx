import type { Locale } from "@/i18n/config";
import { English } from "@/components/page/Prose";

/** Agents type these headings by hand; show them in one style and skip lines that aren't headings. */
const tidy = (s: string) => (s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s).replace("Amenties", "Amenities");

export function Features({ groups, title, locale }: { groups: Record<string, string[]>; title: string; locale: Locale }) {
  const list = Object.entries(groups).filter(([k, v]) => /^[A-Z]/.test(k) && v.length > 0);
  if (!list.length) return null;
  return (
    <section className="mt-14">
      <h2 className="display display-sm mb-4 text-[2rem]">{title}</h2>
      <English locale={locale}>
        {list.map(([k, items], i) => (
          <details key={k} open={i === 0} className="group border-b border-line">
            <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-medium [&::-webkit-details-marker]:hidden">{tidy(k)}<span className="text-[0.875rem] font-normal text-muted">{items.length}</span></summary>
            <ul className="gap-x-10 pb-5 text-[0.9375rem] text-ink/80 sm:columns-2">{items.map((x, n) => <li key={n} className="break-inside-avoid py-1.5">{x}</li>)}</ul>
          </details>
        ))}
      </English>
    </section>
  );
}
