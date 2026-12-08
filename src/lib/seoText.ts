import { type PageText, SEO_TEXTS, SITE_PROMISE, seoFor } from "@/content/seo";
import { byLanguage } from "@/content/texts";
import type { TargetLanguageId } from "@/content/targetLanguages";

/** The texts for search engines of each language besides German, filled as a language's texts load. */
const TRANSLATIONS = byLanguage((texts) => texts.seo);

/** What a page says to search engines and grown-ups in one language. */
export interface PageWords extends PageText {
  /** The address of the page the words are for, without the language's prefix: the game's own for one of its levels. */
  path: string;
  /** What every page says about the whole site. */
  promise: string;
  /** The language the words are in. */
  language: TargetLanguageId;
}

/**
 * The search engine texts of `path` (a router address) in `language`, when that language has them. A page still being
 * built (`unfinished`) has none, unless `unpublished` asks for its waiting texts: a YouTube video's description is
 * written before its game is published and needs its words in every language already.
 */
export function seoWords(path: string, language: TargetLanguageId, { unpublished = false } = {}): PageWords | undefined {
  const german = seoFor(path) ?? (unpublished ? SEO_TEXTS.find((page) => page.path === path) : undefined);
  if (!german) return undefined;
  if (language === "de") return { ...german, promise: SITE_PROMISE, language };
  const translation = TRANSLATIONS[language];
  const page = translation?.pages[german.path];
  return page && translation ? { ...page, path: german.path, promise: translation.promise, language } : undefined;
}
