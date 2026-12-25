"use client";

import { ChevronDown } from "lucide-react";
import { useId } from "react";

export interface Option { value: string; label: string }

/** A native select with its label inside the field. */
export function Select({ label, value, onChange, options, className = "" }: { label: string; value: string; onChange: (v: string) => void; options: Option[]; className?: string }) {
  const id = useId();
  return (
    <div className={`relative rounded-2xl bg-white transition-shadow hover:shadow-card ${className}`}>
      <label htmlFor={id} className="pointer-events-none absolute start-4 top-2 text-[0.8125rem] text-ink/75">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="h-15 w-full cursor-pointer appearance-none truncate rounded-2xl bg-transparent ps-4 pe-9 pt-6 pb-1.5 text-base font-medium">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute end-3.5 bottom-3.5 size-4 text-ink/70" strokeWidth={1.8} />
    </div>
  );
}
