"use client";

import { useId, useMemo, useState } from "react";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import { useQuery } from "@/components/browse/useQuery";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { WhatsAppLink } from "@/components/ui/Button";
import { useUi } from "@/components/ui/UiProvider";
import { number, whatsapp } from "@/lib/format";
import { RATES, dayOne, minDown, monthly, schedule } from "@/lib/mortgage";
import { YearChart } from "./YearChart";

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const parse = (s: string) => Number(s.replace(/[^\d.]/g, ""));

/** A number you can type or drag. A typed value settles inside the limits when you leave the field. */
function Range({ label, value, set, min, max, step, unit, note, locale }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step: number; unit: string; note?: string; locale: Locale }) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? (step < 1 ? String(value) : number(value, locale));
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="font-medium">{label}</label>
        <span className="flex h-11 items-center gap-1.5 rounded-xl border border-ink/45 bg-white px-3 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
          <input
            id={id}
            inputMode="decimal"
            dir="ltr"
            value={shown}
            onFocus={() => setDraft(String(value))}
            onChange={(e) => {
              setDraft(e.target.value);
              const n = parse(e.target.value);
              if (n >= min && n <= max) set(n);
            }}
            onBlur={() => {
              const n = parse(draft ?? "");
              if (n) set(clamp(n, min, max));
              setDraft(null);
            }}
            style={{ width: `${Math.max(3, shown.length + 1)}ch` }}
            className="bg-transparent text-end font-medium tabular-nums outline-none"
          />
          <span className="text-[0.9375rem] text-muted">{unit}</span>
        </span>
      </div>
      <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="range mt-3 w-full" style={{ ["--at" as string]: `${((value - min) / (max - min)) * 100}%` }} />
      {note && <p className="mt-1 text-[0.875rem] text-ink/75">{note}</p>}
    </div>
  );
}

export function Calculator({ t, search, locale, phone }: { t: Dictionary["mortgages"]; search: Dictionary["search"]; locale: Locale; phone: string }) {
  const { get } = useQuery();
  const { price: money } = useUi();
  const [own, setOwn] = useState<{ price?: number; down?: number; rate?: number; years?: number }>({});
  // A home's page links here with its price and down payment already filled in.
  const from = (k: string, a: number, b: number, d: number) => (Number(get(k)) > 0 ? clamp(Number(get(k)), a, b) : d);
  const price = own.price ?? from("price", 300_000, 50_000_000, 3_000_000);
  const down = own.down ?? from("down", 15, 80, minDown(price).expat);
  const rate = own.rate ?? RATES.fixed;
  const years = own.years ?? RATES.defaultYears;
  const set = (patch: typeof own) => setOwn((o) => ({ ...o, ...patch }));

  const deposit = (price * down) / 100;
  const loan = price - deposit;
  const pay = monthly(loan, rate, years);
  const rows = useMemo(() => schedule(loan, rate, years), [loan, rate, years]);
  const least = minDown(price);
  const costs = dayOne(price, deposit);
  const later = years > RATES.fixedYears ? monthly(rows[RATES.fixedYears - 1].balance, RATES.after, years - RATES.fixedYears) : 0;
  const total = pay * years * 12;
  const small = "-mt-4 block py-1 text-[0.9375rem] underline decoration-ink/30 underline-offset-4 hover:decoration-ink";

  return (
    <>
      <section className="shell pb-18 lg:pb-28">
        <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-8 rounded-panel bg-sand p-6 sm:p-9">
            <Range label={t.price} unit="AED" min={300_000} max={50_000_000} step={50_000} value={price} set={(v) => set({ price: v })} locale={locale} />
            <Range label={t.down} unit="%" min={15} max={80} step={1} value={down} set={(v) => set({ down: v })} note={money(deposit)} locale={locale} />
            {down < least.expat && <p role="status" className="-mt-4 rounded-2xl bg-paper px-4 py-3 text-[0.9375rem]">{fill(t.low, { n: least.expat, m: least.national })}</p>}
            <Range label={t.rate} unit="%" min={1} max={12} step={0.01} value={rate} set={(v) => set({ rate: v })} locale={locale} />
            {rate !== RATES.fixed && <button type="button" onClick={() => set({ rate: RATES.fixed })} className={small}>{fill(t.use, { n: RATES.fixed })}</button>}
            <Range label={t.years} unit={t.yearsUnit} min={5} max={RATES.maxYears} step={1} value={years} set={(v) => set({ years: Math.round(v) })} locale={locale} />
          </div>
          <div className="on-dark flex flex-col rounded-panel bg-palm p-6 text-paper sm:p-9">
            <p className="text-paper/85">{t.monthly}</p>
            <p aria-live="polite" className="price mt-2 text-[clamp(2.4rem,1.6rem+3vw,4rem)] leading-none"><bdi>{money(pay)}</bdi></p>
            <dl className="mt-8 border-t border-paper/20">
              {([[t.loan, loan], [t.interest, total - loan], [t.total, total]] as const).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-paper/20 py-3.5">
                  <dt className="text-paper/85">{k}</dt><dd className="font-medium tabular-nums"><bdi>{money(v)}</bdi></dd>
                </div>
              ))}
            </dl>
            {rate === RATES.fixed && later > 0 && <p className="mt-6 text-[0.9375rem] leading-relaxed text-paper/85">{fill(t.after, { a: rate, y: RATES.fixedYears, b: RATES.after, p: money(later) })}</p>}
            <div className="mt-auto pt-8">
              <WhatsAppLink tone="paper" className="w-full" href={whatsapp(phone, fill(t.message, { price: number(price, locale), down: number(deposit, locale), years }))}>{t.cta}</WhatsAppLink>
            </div>
          </div>
        </div>
        <div className="mt-5 max-w-[92ch] space-y-2 text-[0.875rem] leading-relaxed text-muted">
          <p>{fill(t.source, { n: RATES.fixed })}</p>
          <p>{t.disclaimer}</p>
        </div>
        <YearChart rows={rows} t={t} search={search} />
      </section>

      <section className="bg-cream">
        <div className="shell grid gap-10 py-18 lg:grid-cols-2 lg:gap-20 lg:py-28">
          <div>
            <AccentHeading text={t.costs} />
            <p className="mt-5 max-w-[40ch] text-lg text-ink/75">{t.costsText}</p>
          </div>
          <div>
            <dl>
              {(Object.keys(t.costRows) as (keyof typeof t.costRows)[]).map((k) => (
                <div key={k} className={`flex items-baseline justify-between gap-6 border-t py-3.5 ${k === "total" ? "border-ink/60 text-lg font-semibold" : "border-ink/15"}`}>
                  <dt>{t.costRows[k]}</dt><dd className="shrink-0 font-medium tabular-nums"><bdi>{money(costs[k])}</bdi></dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[0.9375rem] text-ink/75">{t.costsNote}</p>
          </div>
        </div>
      </section>
    </>
  );
}
