"use client";

import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { fill } from "@/i18n/fill";
import type { Dictionary } from "@/i18n";
import { mediaUrl } from "@/lib/media";

export function Gallery({ images, name, t }: { images: string[]; name: string; t: Dictionary["listingPage"] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const n = images.length;
  const open = (i: number) => { setAt(i); dialog.current?.showModal(); };
  const step = (by: number) => setAt((i) => ((i ?? 0) + by + n) % n);

  useEffect(() => {
    if (at === null) return;
    const key = (e: KeyboardEvent) => {
      const forward = document.documentElement.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") setAt((i) => ((i ?? 0) + (e.key === forward ? 1 : -1) + n) % n);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [at, n]);

  const side = images.slice(1, n >= 5 ? 5 : n >= 3 ? 3 : 1);
  const round = "grid size-12 shrink-0 place-items-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/25";
  return (
    <section aria-label={fill(t.gallery, { name })} className="relative">
      <div className={`grid gap-2.5 overflow-hidden rounded-panel sm:gap-3 ${side.length === 4 ? "md:grid-cols-[2fr_1fr_1fr]" : side.length === 2 ? "md:grid-cols-[2fr_1fr]" : ""}`}>
        {[images[0], ...side].map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => open(i)}
            aria-label={fill(t.photo, { i: i + 1, n })}
            className={`group relative overflow-hidden bg-sand -outline-offset-4 ${i === 0 ? `aspect-[4/3] md:row-span-2 md:h-full md:min-h-[22rem] lg:min-h-[33rem] ${side.length ? "md:aspect-auto" : "md:aspect-[2/1]"}` : "aspect-[4/3] max-md:hidden md:aspect-auto"}`}
          >
            <Image src={mediaUrl(src)} alt={i === 0 ? name : ""} fill preload={i === 0} fetchPriority={i === 0 ? "high" : undefined} quality={80} sizes={i === 0 ? "(min-width: 1344px) 42rem, (min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 21rem, 1px"} className="object-cover transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.03]" />
          </button>
        ))}
      </div>
      {n > 1 && (
        <button type="button" onClick={() => open(0)} className="absolute end-4 bottom-4 flex min-h-11 items-center gap-2 rounded-full bg-paper px-5 text-[0.9375rem] font-medium shadow-card transition-colors hover:bg-sand">
          <Images aria-hidden className="size-4.5" strokeWidth={1.7} />{fill(t.viewAll, { n })}
        </button>
      )}

      <dialog ref={dialog} aria-label={fill(t.gallery, { name })} onClose={() => setAt(null)} className="on-dark m-0 h-dvh max-h-none w-full max-w-none bg-[#0e0e10] p-0 text-white">
        {at !== null && (
          <div className="flex h-full flex-col p-3 sm:p-5">
            <div className="flex items-center justify-between">
              <p aria-live="polite" className="ps-2 text-[0.9375rem]">{fill(t.photo, { i: at + 1, n })}</p>
              <button type="button" aria-label={t.closeGallery} onClick={() => dialog.current?.close()} className={round}><X aria-hidden className="size-5" /></button>
            </div>
            <div className="relative my-3 min-h-0 flex-1">
              {/* Already sized for the web by the source, so it is shown as it is. */}
              <Image key={images[at]} src={mediaUrl(images[at])} alt={`${name}, ${at + 1}`} fill unoptimized className="object-contain" />
            </div>
            <div className="flex justify-center gap-3">
              <button type="button" aria-label={t.prev} onClick={() => step(-1)} className={round}><ChevronLeft aria-hidden className="flip-rtl size-6" /></button>
              <button type="button" aria-label={t.next} onClick={() => step(1)} className={round}><ChevronRight aria-hidden className="flip-rtl size-6" /></button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
