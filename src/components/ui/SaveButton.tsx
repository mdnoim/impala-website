"use client";

import { Heart } from "lucide-react";
import { useUi } from "./UiProvider";

export function SaveButton({ id, save, unsave }: { id: string; save: string; unsave: string }) {
  const { saved, toggleSaved } = useUi();
  const on = saved.includes(id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? unsave : save}
      onClick={() => toggleSaved(id)}
      className="absolute end-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-paper/92 text-ink shadow-sm transition-[scale,color] duration-200 hover:text-clay-deep active:scale-90"
    >
      <Heart aria-hidden className={`size-5 transition-colors ${on ? "fill-clay text-clay" : ""}`} strokeWidth={1.6} />
    </button>
  );
}
