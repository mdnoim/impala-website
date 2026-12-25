import { notFound } from "next/navigation";
import { dictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";

/** Pages receive the locale from the URL as a plain string. */
export type PageProps<T extends object = object> = { params: Promise<{ locale: string } & T> };

export async function load<T extends { locale: string }>(params: Promise<T>) {
  const p = await params;
  if (!isLocale(p.locale)) notFound();
  return { ...p, locale: p.locale, t: dictionary(p.locale), ar: p.locale === "ar" };
}

/** Client components get only the words they use, not the whole dictionary. */
export const pickText = <T extends object, K extends keyof T>(t: T, ...keys: K[]) => Object.fromEntries(keys.map((k) => [k, t[k]])) as Pick<T, K>;
