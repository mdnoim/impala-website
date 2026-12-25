"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

/** A horizontal list you can swipe, tab through or step with the arrows. Works in both directions. */
export function Rail({ children, label, prev, next }: { children: React.ReactNode; label: string; prev: string; next: string }) {
  const rail = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const x = Math.abs(el.scrollLeft); // negative in right-to-left
    setEdge({ start: x < 8, end: x > el.scrollWidth - el.clientWidth - 8 });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const step = (by: 1 | -1) => {
    const el = rail.current;
    const card = el?.firstElementChild;
    if (!el || !card) return;
    const rtl = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollBy({ left: by * rtl * (card.getBoundingClientRect().width + 24) });
  };

  const button = "grid size-12 place-items-center rounded-full border border-paper/35 text-paper transition-colors duration-200 hover:bg-paper hover:text-palm disabled:pointer-events-none disabled:opacity-35";
  return (
    <>
      <ul ref={rail} onScroll={measure} aria-label={label} className="scrollbar-none flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth scroll-ps-6 px-6 pt-1 pb-2 motion-reduce:scroll-auto sm:scroll-ps-10 sm:px-10 lg:scroll-ps-14 lg:px-14">
        {children}
      </ul>
      <div className="mt-8 flex gap-2.5 px-6 sm:px-10 lg:px-14">
        <button type="button" aria-label={prev} disabled={edge.start} onClick={() => step(-1)} className={button}>
          <ArrowLeft aria-hidden className="flip-rtl size-5" strokeWidth={1.6} />
        </button>
        <button type="button" aria-label={next} disabled={edge.end} onClick={() => step(1)} className={button}>
          <ArrowRight aria-hidden className="flip-rtl size-5" strokeWidth={1.6} />
        </button>
      </div>
    </>
  );
}
