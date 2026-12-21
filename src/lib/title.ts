import { useEffect } from "react";
import { useLocation } from "react-router";
import { fullTitle, SITE_NAME } from "@/content/seo";
import { useAppLanguage, useT } from "@/lib/language";
import { seoWordsComing, useSeoWords } from "@/lib/seoText";

/**
 * Sets the browser tab title. A page with a search engine entry (src/content/seo.ts)
 * gets that title, the same Google got from the built page, while the app speaks a language with such pages
 * (German, English);
 * otherwise the page title (in the app language), and without one the site's default. The texts for search engines come
 * after the page has loaded (seoText.ts): until then the title stays as it is (the built page's own, the right one),
 * never a stand-in for a moment.
 */
export function useTitle(page?: string) {
  const { pathname } = useLocation();
  const { id } = useAppLanguage();
  const t = useT();
  const fallback = t({
    de: "Spiele für die Kleinsten",
    ru: "Игры для самых маленьких",
    en: "Games for Little Ones",
    zh: "给小小孩的游戏",
    hi: "नन्हे-मुन्नों के लिए खेल",
    es: "Juegos para los más pequeños",
    ar: "ألعاب للصغار",
  });
  const seo = useSeoWords(pathname, id);
  useEffect(() => {
    if (!seo && seoWordsComing(pathname, id)) return;
    document.title = seo ? fullTitle(seo, seo.path) : page ? `${page} – ${SITE_NAME}` : `${SITE_NAME} – ${fallback}`;
  }, [seo, page, pathname, id, fallback]);
}
