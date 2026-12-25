"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n";
import { fill } from "@/i18n/fill";
import { WhatsAppLink } from "@/components/ui/Button";
import { whatsapp } from "@/lib/format";

const field = "mt-1.5 block h-12 w-full rounded-xl border border-ink/45 bg-white px-3.5 text-base placeholder:text-muted";

export function ValuationForm({ t, enquiry, phone }: { t: Dictionary["valuation"]; enquiry: Pick<Dictionary["enquiry"], "name" | "optional" | "noteAsk">; phone: string }) {
  const [v, setV] = useState({ type: "", where: "", beds: "", size: "", goal: "", name: "" });
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((o) => ({ ...o, [k]: e.target.value }));
  const commercial = v.type === t.types[3];
  const text = [t.greeting, ...(Object.keys(v) as (keyof typeof v)[]).filter((k) => v[k].trim() && !(k === "beds" && commercial)).map((k) => fill(t.lines[k], { v: v[k].trim() }))].join("\n");
  const pills = (label: string, key: "type" | "goal", options: string[]) => (
    <fieldset>
      <legend className="font-medium">{label}</legend>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {options.map((o) => <button key={o} type="button" aria-pressed={v[key] === o} onClick={() => setV((s) => ({ ...s, [key]: s[key] === o ? "" : o }))} className={`min-h-11 rounded-full border px-4.5 text-[0.9375rem] transition-colors ${v[key] === o ? "border-ink bg-ink text-paper" : "border-ink/20 hover:border-ink"}`}>{o}</button>)}
      </div>
    </fieldset>
  );
  return (
    <div className="space-y-6 rounded-panel bg-white p-6 shadow-card sm:p-9">
      <h2 className="display display-sm text-[1.875rem]">{t.form}</h2>
      {pills(t.type, "type", t.types)}
      <label className="block font-medium">{t.where}<input type="text" value={v.where} onChange={set("where")} placeholder={t.wherePlaceholder} className={field} /></label>
      <div className="grid grid-cols-2 gap-4">
        {!commercial && (
          <label className="block font-medium">{t.beds}
            <select value={v.beds} onChange={set("beds")} className={field}><option value="" />{t.bedOptions.map((o) => <option key={o}>{o}</option>)}</select>
          </label>
        )}
        <label className="block font-medium">{t.size}<input type="text" inputMode="numeric" value={v.size} onChange={set("size")} className={field} /></label>
      </div>
      {pills(t.goal, "goal", t.goals)}
      <label className="block font-medium">{enquiry.name} <span className="font-normal text-muted">{enquiry.optional}</span><input type="text" autoComplete="name" value={v.name} onChange={set("name")} className={field} /></label>
      <div>
        <WhatsAppLink href={whatsapp(phone, text)} className="w-full">{t.send}</WhatsAppLink>
        <p className="mt-3 text-[0.875rem] text-muted">{enquiry.noteAsk}</p>
      </div>
    </div>
  );
}
