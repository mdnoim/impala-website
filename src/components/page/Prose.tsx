import { Plus } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Block } from "@/lib/types";

/** Text comes from our own importer, which strips everything except strong, em and checked links. */
export function Html({ h, locale, as: Tag = "span", className }: { h: string; locale: Locale; as?: "span" | "p" | "li" | "h3" | "td" | "th"; className?: string }) {
  const html = locale === "ar" ? h.replace(/href="\//g, 'href="/ar/') : h;
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Prose({ blocks, locale, size = "text-[1.0625rem]" }: { blocks: Block[]; locale: Locale; size?: string }) {
  return (
    <div className={`space-y-5 leading-[1.75] text-ink/85 [&_a]:underline [&_a]:decoration-ink/30 [&_a]:underline-offset-4 hover:[&_a]:decoration-ink [&_strong]:font-semibold [&_strong]:text-ink ${size}`}>
      {blocks.map((b, i) => {
        if (b.t === "p" || b.t === "h") return <Html key={i} as={b.t === "h" ? "h3" : "p"} h={b.h} locale={locale} className={b.t === "h" ? "pt-3 text-[1.1875rem] font-semibold text-ink" : undefined} />;
        if (b.t === "ul" || b.t === "ol") {
          const List = b.t;
          return (
            <List key={i} className={`space-y-2.5 ps-6 marker:text-clay-deep ${b.t === "ul" ? "list-disc" : "list-decimal"}`}>
              {b.items.map((x, k) => <Html key={k} as="li" h={x} locale={locale} className="ps-1.5" />)}
            </List>
          );
        }
        if (b.t === "table") return (
          <div key={i} tabIndex={0} role="region" aria-label={b.caption ?? "Table"} className="overflow-x-auto rounded-card border border-line bg-white">
            <table className="w-full min-w-[34rem] text-start text-[0.9375rem] leading-normal">
              {b.caption && <caption className="px-5 pt-4 pb-1 text-start text-[0.875rem] text-muted">{b.caption}</caption>}
              {b.head && <thead><tr className="border-b border-line">{b.head.map((c, k) => <Html key={k} as={c.trim() ? "th" : "td"} h={c} locale={locale} className="px-5 py-3 text-start align-bottom font-semibold text-ink" />)}</tr></thead>}
              <tbody>{b.rows.map((r, k) => <tr key={k} className="border-b border-line align-top last:border-0">{r.map((c, j) => <Html key={j} as="td" h={c} locale={locale} className={`px-5 py-3 ${j === 0 ? "font-medium text-ink" : ""}`} />)}</tr>)}</tbody>
            </table>
          </div>
        );
        if (!("q" in b)) return null;
        return (
          <details key={i} className="group border-b border-line [&+details]:mt-0">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-4 font-medium text-ink [&::-webkit-details-marker]:hidden">
              {b.q}
              <Plus aria-hidden className="mt-1.5 size-4.5 shrink-0 transition-transform duration-300 group-open:rotate-45" strokeWidth={1.7} />
            </summary>
            <Html as="p" h={b.a} locale={locale} className="max-w-[68ch] pb-5" />
          </details>
        );
      })}
    </div>
  );
}

/** Marks text that exists only in English, so Arabic pages read and lay it out correctly. */
export function English({ locale, note, children, className }: { locale: Locale; note?: string; children: React.ReactNode; className?: string }) {
  if (locale === "en") return <div className={className}>{children}</div>;
  return (
    <div className={className}>
      {note && <p className="mb-5 text-[0.9375rem] text-muted">{note}</p>}
      <div lang="en" dir="ltr">{children}</div>
    </div>
  );
}
