export type Fact = [label: string, value: React.ReactNode];

/** Label and value pairs in two columns with hairlines. */
export function Facts({ items, className = "sm:grid-cols-2" }: { items: Fact[]; className?: string }) {
  return (
    <dl className={`grid gap-x-12 ${className}`}>
      {items.map(([k, v]) => (
        <div key={k} className="flex items-baseline justify-between gap-6 border-b border-line py-3.5">
          <dt className="text-[0.9375rem] text-muted">{k}</dt>
          <dd className="min-w-0 text-end font-medium wrap-anywhere">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
