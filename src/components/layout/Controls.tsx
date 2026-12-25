"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { useUi } from "@/components/ui/UiProvider";

/** Goes to the same page in the other language. A full load, because the document direction changes. */
export function LanguageLink({ locale, label }: { locale: Locale; label: string }) {
  const other = locale === "ar" ? "en" : "ar";
  return (
    <a
      href={other === "ar" ? "/ar/" : "/"}
      lang={other}
      hrefLang={other}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        const path = location.pathname.replace(/^\/ar(?=\/|$)/, "") || "/";
        location.assign((other === "ar" ? `/ar${path}` : path) + location.search);
      }}
      className="rounded-full px-3 py-2.5 text-[0.875rem] font-medium transition-colors hover:bg-sand"
    >
      {label}
    </a>
  );
}

export function CurrencySwitch({ label }: { label: string }) {
  const { currency, setCurrency } = useUi();
  return (
    <div role="group" aria-label={label} dir="ltr" className="flex rounded-full bg-sand p-1 text-[0.8125rem] font-medium">
      {(["AED", "USD"] as const).map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={currency === c}
          onClick={() => setCurrency(c)}
          className={`rounded-full px-3 py-1.5 transition-colors duration-200 ${currency === c ? "bg-paper text-ink shadow-sm" : "text-ink/70 hover:text-ink"}`}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

export function SavedLink({ href, label }: { href: string; label: string }) {
  const { saved } = useUi();
  return (
    <Link href={href} aria-label={saved.length ? `${label} (${saved.length})` : label} className="relative grid size-11 place-items-center rounded-full transition-colors hover:bg-sand">
      <Heart aria-hidden className="size-5" strokeWidth={1.6} />
      {saved.length > 0 && (
        <span aria-hidden className="absolute end-0.5 top-0.5 grid min-w-4.5 place-items-center rounded-full bg-clay-deep px-1 text-[0.6875rem] leading-4.5 font-semibold text-white">
          {saved.length}
        </span>
      )}
    </Link>
  );
}
