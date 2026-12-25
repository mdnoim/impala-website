"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { fill } from "@/i18n/fill";
import type { ProjectDetail } from "@/lib/types";

const FILL = { before: "bg-clay", handover: "bg-ink", after: "bg-rose" };

/** The published payment plan, drawn to scale and then step by step. */
export function Plans({ plans, locale, t }: { plans: ProjectDetail["plans"]; locale: Locale; t: Dictionary["project"] }) {
  const [at, setAt] = useState(0);
  const plan = plans[at];
  const phases = (["before", "handover", "after"] as const).map((k) => ({ k, pct: Math.round(plan.steps.filter((s) => s.phase === k).reduce((n, s) => n + s.pct, 0) * 100) / 100 })).filter((x) => x.pct > 0);
  return (
    <div>
      {plans.length > 1 && (
        <div role="group" aria-label={t.plan} className="mb-6 flex flex-wrap gap-2">
          {plans.map((p, i) => <button key={i} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className={`min-h-11 rounded-full border px-4.5 text-[0.9375rem] transition-colors ${i === at ? "border-ink bg-ink text-paper" : "border-ink/20 hover:border-ink"}`}>{locale === "ar" ? fill(t.planOption, { n: i + 1 }) : p.name || fill(t.planOption, { n: i + 1 })}</button>)}
        </div>
      )}
      <div aria-hidden className="flex h-3 gap-[3px]">{phases.map((x) => <span key={x.k} style={{ flexGrow: x.pct }} className={`basis-0 rounded-full ${FILL[x.k]}`} />)}</div>
      <ul className="mt-4 flex flex-wrap gap-x-10 gap-y-3">
        {phases.map((x) => (
          <li key={x.k}>
            <span className="price block text-[1.75rem]"><bdi>{x.pct}%</bdi></span>
            <span className="flex items-center gap-2 text-[0.9375rem] text-ink/75"><span aria-hidden className={`size-2.5 rounded-full ${FILL[x.k]}`} />{t.phases[x.k]}</span>
          </li>
        ))}
      </ul>
      <ol lang="en" dir="ltr" className="mt-7 border-t border-line">
        {plan.steps.map((s, i) => (
          <li key={i} className="grid grid-cols-[4.5rem_1fr] gap-4 border-b border-line py-3.5">
            <span className="font-medium tabular-nums">{s.pct}%</span>
            <div>
              <p>{s.label}</p>
              {s.items.length > 0 && <ul className="mt-1.5 gap-x-8 text-[0.9375rem] text-muted sm:columns-2">{s.items.map((x, k) => <li key={k} className="py-0.5">{x}</li>)}</ul>}
              {s.note && <p className="mt-1 text-[0.9375rem] text-muted">{s.note}</p>}
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[0.875rem] text-muted">{t.planNote}</p>
    </div>
  );
}
