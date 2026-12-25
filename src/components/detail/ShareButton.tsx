"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";

export function ShareButton({ label, copied }: { label: string; copied: string }) {
  const [done, setDone] = useState(false);
  async function share() {
    const url = window.location.href;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) return void navigator.share({ title: document.title, url }).catch(() => {});
    await navigator.clipboard.writeText(url);
    setDone(true);
    setTimeout(() => setDone(false), 2000);
  }
  return (
    <button type="button" onClick={() => void share()} className="flex min-h-11 items-center gap-2 rounded-full border border-ink/20 px-5 text-[0.9375rem] font-medium transition-colors hover:border-ink">
      <Share2 aria-hidden className="size-4" strokeWidth={1.7} /><span aria-live="polite">{done ? copied : label}</span>
    </button>
  );
}
