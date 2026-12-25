import type { Locale } from "@/i18n/config";

export type Currency = "AED" | "USD";

export const number = (n: number, l: Locale) =>
  new Intl.NumberFormat(l === "ar" ? "ar-AE-u-nu-latn" : "en-AE", { maximumFractionDigits: 0 }).format(n);

/** AED prices are exact. USD is a guide at the dirham peg, rounded to the nearest hundred. */
export function price(aed: number, currency: Currency, rate: number, l: Locale, exact = false) {
  if (currency === "USD") {
    const v = number(exact ? aed / rate : Math.round(aed / rate / 100) * 100, l);
    return l === "ar" ? `${v} دولار` : `US$${v}`;
  }
  return l === "ar" ? `${number(aed, l)} درهم` : `AED ${number(aed, l)}`;
}

export const date = (iso: string, l: Locale, day = true) =>
  new Intl.DateTimeFormat(l === "ar" ? "ar-AE-u-nu-latn" : "en-GB", {
    ...(day ? { day: "numeric" as const } : {}),
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const QUARTERS_AR = ["الربع الأول", "الربع الثاني", "الربع الثالث", "الربع الرابع"];

/** Developers publish "Q4 2029" or "SEP 2027"; show both consistently. */
export function handover(raw: string, l: Locale) {
  const q = raw.match(/^Q([1-4]) (\d{4})$/i);
  if (q) return l === "ar" ? `${QUARTERS_AR[Number(q[1]) - 1]} ${q[2]}` : `Q${q[1]} ${q[2]}`;
  const m = raw.match(/^([a-z]{3})[a-z]* (\d{4})$/i);
  const i = m ? MONTHS.indexOf(m[1].toUpperCase()) : -1;
  return m && i >= 0 ? date(`${m[2]}-${String(i + 1).padStart(2, "0")}-01`, l, false) : raw;
}

export const whatsapp = (phone: string, text?: string) =>
  `https://wa.me/${phone.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
