"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const EVENT = "impala:query";
const subscribe = (fn: () => void) => {
  window.addEventListener(EVENT, fn);
  window.addEventListener("popstate", fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener("popstate", fn);
  };
};

/** Filters live in the address bar, so a filtered page can be shared, saved and reached from the search bar. */
export function useQuery() {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const q = useMemo(() => new URLSearchParams(search), [search]);
  const get = useCallback((k: string) => q.get(k) ?? "", [q]);
  const set = useCallback((patch: Record<string, string>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    window.history.replaceState(null, "", window.location.pathname + (next.size ? `?${next}` : ""));
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return { get, set };
}
