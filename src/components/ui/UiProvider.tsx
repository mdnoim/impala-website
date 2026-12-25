"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import type { Locale } from "@/i18n/config";
import { price as formatPrice, type Currency } from "@/lib/format";

/** A value kept in this browser and shared by every component that reads it. */
function stored(key: string) {
  const event = `impala:${key}`;
  let memory: string | null = null;
  return {
    get() {
      try {
        return localStorage.getItem(key);
      } catch {
        return memory; // private browsing: keep it for this visit only
      }
    },
    set(v: string) {
      memory = v;
      try {
        localStorage.setItem(key, v);
      } catch {}
      window.dispatchEvent(new Event(event));
    },
    subscribe(fn: () => void) {
      window.addEventListener(event, fn);
      window.addEventListener("storage", fn);
      return () => {
        window.removeEventListener(event, fn);
        window.removeEventListener("storage", fn);
      };
    },
  };
}

const currencyStore = stored("impala-currency");
const savedStore = stored("impala-saved");
const none = () => null;

const parse = (v: string | null): string[] => {
  try {
    const list: unknown = JSON.parse(v ?? "[]");
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
};

interface Ui {
  locale: Locale;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  price: (aed: number, exact?: boolean) => string;
  saved: string[];
  toggleSaved: (id: string) => void;
}
const Context = createContext<Ui | null>(null);

export function UiProvider({ locale, rate, children }: { locale: Locale; rate: number; children: React.ReactNode }) {
  const currency: Currency = useSyncExternalStore(currencyStore.subscribe, currencyStore.get, none) === "USD" ? "USD" : "AED";
  const raw = useSyncExternalStore(savedStore.subscribe, savedStore.get, none);
  const saved = useMemo(() => parse(raw), [raw]);

  const toggleSaved = useCallback((id: string) => {
    const now = parse(savedStore.get());
    savedStore.set(JSON.stringify(now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));
  }, []);

  const value = useMemo<Ui>(
    () => ({ locale, currency, setCurrency: currencyStore.set, price: (aed, exact) => formatPrice(aed, currency, rate, locale, exact), saved, toggleSaved }),
    [locale, currency, rate, saved, toggleSaved],
  );
  return <Context value={value}>{children}</Context>;
}

export function useUi() {
  const ui = useContext(Context);
  if (!ui) throw new Error("useUi must be used inside UiProvider");
  return ui;
}

/** A price in whichever currency the visitor picked. `exact` is for small amounts, such as a price per sq ft. */
export function Price({ aed, exact }: { aed: number; exact?: boolean }) {
  return <bdi>{useUi().price(aed, exact)}</bdi>;
}
