import type { ArticleRow } from "@/components/browse/ArticlesBrowser";
import type { Locale } from "@/i18n/config";
import { getAgents, getArticleBody, getArticles } from "./data";

/** Articles with their picture and the name of the advisor who reviewed them. */
export async function articleRows(locale: Locale): Promise<ArticleRow[]> {
  const [articles, agents] = await Promise.all([getArticles(), getAgents()]);
  return Promise.all(articles.map(async (a) => {
    const by = agents.find((x) => x.slug === a.reviewer);
    return { ...a, image: (await getArticleBody(a.slug)).image, by: by ? (locale === "ar" ? by.nameAr : by.name) : "" };
  }));
}
