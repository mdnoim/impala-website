"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n";
import { fill } from "@/i18n/fill";
import { compact } from "@/components/browse/options";
import { useUi } from "@/components/ui/UiProvider";
import site from "@/data/site.json";
import type { Year } from "@/lib/mortgage";

/** Checked for colour-blind separation and contrast on the page background. */
const COLOR = { principal: "#0f8570", interest: "#d4582a" };

/** One column a year: how much pays off the loan, and how much is interest. */
export function YearChart({ rows, t, search }: { rows: Year[]; t: Dictionary["mortgages"]; search: Dictionary["search"] }) {
  const { price, currency, locale } = useUi();
  const [at, setAt] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  // The scale is worked out in the currency on show, so its labels are round numbers.
  const unit = currency === "USD" ? site.usdRate : 1;
  const top = (rows[0].principal + rows[0].interest) / unit;
  // A round step that gives three or four gridlines.
  const mag = 10 ** Math.floor(Math.log10(top / 3));
  const step = [1, 2, 2.5, 5, 10].map((x) => x * mag).find((x) => x >= top / 3) ?? top;
  const max = step * Math.ceil(top / step);
  const lines = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  const now = at === null ? null : rows[Math.min(at, rows.length - 1)];
  const every = rows.length > 15 ? 5 : rows.length > 8 ? 2 : 1;
  const names = { principal: t.principal, interest: t.interestShort };
  const read = (r: Year) => `${fill(t.year, { n: r.year })}: ${t.principal} ${price(r.principal)}, ${t.interestShort} ${price(r.interest)}, ${t.balance} ${price(r.balance)}`;

  const key = (e: React.KeyboardEvent) => {
    const forward = locale === "ar" ? -1 : 1;
    const by = { ArrowRight: forward, ArrowLeft: -forward, ArrowUp: 1, ArrowDown: -1 }[e.key];
    const to = e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : by ? Math.min(rows.length - 1, Math.max(0, (at ?? 0) + by)) : null;
    if (to === null) return;
    e.preventDefault();
    setAt(to);
  };

  return (
    <div className="mt-14 lg:mt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="display display-sm text-[clamp(1.6rem,1.2rem+1.4vw,2.25rem)]">{t.chart}</h2>
          <p className="mt-2 text-muted">{t.chartText}</p>
        </div>
        <button type="button" onClick={() => setTable(!table)} className="min-h-11 rounded-full border border-ink/20 px-5 text-[0.9375rem] font-medium transition-colors hover:border-ink">{table ? t.asChart : t.asTable}</button>
      </div>

      {table ? (
        <div tabIndex={0} role="region" aria-label={t.chart} className="mt-6 overflow-x-auto rounded-card border border-line bg-white">
          <table className="w-full min-w-[32rem] text-[0.9375rem] tabular-nums">
            <thead><tr className="border-b border-line">{[t.yearCol, t.principal, t.interestShort, t.balance].map((h) => <th key={h} scope="col" className="px-5 py-3 text-start font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.year} className="border-b border-line last:border-0">
                  <th scope="row" className="px-5 py-2.5 text-start font-medium">{r.year}</th>
                  {[r.principal, r.interest, r.balance].map((v, i) => <td key={i} className="px-5 py-2.5"><bdi>{price(v)}</bdi></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <ul className="mt-5 flex gap-6 text-[0.9375rem]">
            {(["principal", "interest"] as const).map((k) => <li key={k} className="flex items-center gap-2"><span aria-hidden className="size-3 rounded-[3px]" style={{ background: COLOR[k] }} />{names[k]}</li>)}
          </ul>
          <div className="relative mt-6 ps-12 pb-8 sm:ps-16 rtl:ps-16">
            <div className="relative h-64 sm:h-80">
              {lines.map((v) => (
                <div key={v} aria-hidden className={`absolute inset-x-0 border-t ${v === 0 ? "border-ink/40" : "border-line"}`} style={{ bottom: `${(v / max) * 100}%` }}>
                  <span className="absolute end-full top-0 -translate-y-1/2 pe-2.5 text-[0.8125rem] whitespace-nowrap text-muted tabular-nums">{v === 0 ? "0" : compact(v, "AED", { search })}</span>
                </div>
              ))}
              <div
                role="slider"
                tabIndex={0}
                aria-label={t.chart}
                aria-valuemin={1}
                aria-valuemax={rows.length}
                aria-valuenow={(now ?? rows[0]).year}
                aria-valuetext={read(now ?? rows[0])}
                onKeyDown={key}
                onFocus={() => setAt((i) => i ?? 0)}
                onBlur={() => setAt(null)}
                onPointerLeave={() => setAt(null)}
                className="absolute inset-0 flex rounded-lg"
              >
                {rows.map((r, i) => (
                  <div key={r.year} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)} className="relative flex h-full flex-1 flex-col items-center justify-end">
                    <div className={`flex w-[72%] max-w-6 flex-col gap-0.5 transition-opacity duration-200 ${at !== null && at !== i ? "opacity-45" : ""}`} style={{ height: `${((r.principal + r.interest) / unit / max) * 100}%` }}>
                      <div className="min-h-px rounded-t-[4px]" style={{ flex: `${r.interest} 0 0px`, background: COLOR.interest }} />
                      <div className="min-h-px" style={{ flex: `${r.principal} 0 0px`, background: COLOR.principal }} />
                    </div>
                    {(r.year === 1 || r.year % every === 0) && <span aria-hidden className="absolute top-full mt-2 text-[0.8125rem] text-muted tabular-nums">{r.year}</span>}
                  </div>
                ))}
              </div>
              {now && (
                <div aria-hidden className="pointer-events-none absolute top-1 z-10 w-56 rounded-2xl border border-line bg-white p-4 shadow-lift " style={now.year <= rows.length / 2 ? { insetInlineStart: `min(calc(${(now.year / rows.length) * 100}% + 0.25rem), calc(100% - 14rem))` } : { insetInlineEnd: `min(calc(${(1 - (now.year - 1) / rows.length) * 100}% + 0.25rem), calc(100% - 14rem))` }}>
                  <p className="text-[0.875rem] text-muted">{fill(t.year, { n: now.year })}</p>
                  {(["interest", "principal"] as const).map((k) => (
                    <p key={k} className="mt-1.5 flex items-center justify-between gap-3 text-[0.875rem]">
                      <span className="flex items-center gap-2 text-ink/75"><span className="h-0.5 w-3.5 rounded-full" style={{ background: COLOR[k] }} />{names[k]}</span>
                      <strong className="font-semibold tabular-nums"><bdi>{price(now[k])}</bdi></strong>
                    </p>
                  ))}
                  <p className="mt-2 flex justify-between gap-3 border-t border-line pt-2 text-[0.875rem]"><span className="text-ink/75">{t.balance}</span><strong className="font-semibold tabular-nums"><bdi>{price(now.balance)}</bdi></strong></p>
                </div>
              )}
            </div>
          </div>
          <p className="text-center text-[0.8125rem] text-muted">{t.yearCol}</p>
        </>
      )}
    </div>
  );
}
