import { useEffect } from "react";
import { type PageText, SEO_PATHS, seoPathFor } from "@/content/seo";
import { byLanguage, hasTextsPart, loadTextsPart, onTexts, SEO_PART } from "@/content/texts";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { isCrawler } from "@/lib/locale";
import { afterLoad } from "@/lib/pwa";
import { failureMemory } from "@/lib/retryLater";
import { createStore, useStore } from "@/lib/store";

// The texts for search engines (src/content/seo.<lang>.ts) are a part of the texts of their own (`SEO_PART`), about
// half of what each language's chunk held before the first screen (code review, December 2026): a built page holds its
// own title, description and words already, and the app needs them only for the tab's title on the pages it moves to,
// the words below a menu's first screen, the shelf's „i“ block and the menu search. So they come once the page has
// loaded (`useSeoWords`), never on the way to the first screen – for a search engine at once, with the language's
// texts (`loadAppLanguage`), since it reads the page after the app ran – and what shows them follows when they arrive.

/** The texts for search engines of each language, German's too (seo.de.ts), filled as a language's part loads. */
const TRANSLATIONS = byLanguage((texts) => texts.seo);

/** Counts every change of what is there or still coming, so the hooks draw again when a language's part arrives or fails. */
const changes = createStore(0);
const changed = () => changes.set(changes.get() + 1);
onTexts((_, texts) => {
  if (texts.seo) changed();
});

/** Downloads under way, by language. */
const loading = new Map<TargetLanguageId, Promise<void>>();
/** A language whose part failed (offline before it was kept) is asked for again only after a while (retryLater.ts). */
const failures = failureMemory();

/**
 * Downloads the texts for search engines of `language` once; resolves when they are there or failed, never rejects, so
 * what waits for them (the menu search) still opens without them.
 */
export function loadSeoWords(language: TargetLanguageId): Promise<void> {
  if (hasTextsPart(SEO_PART, language)) return Promise.resolve();
  const running = loading.get(language);
  if (running) return running;
  if (!failures.mayTry(language)) return Promise.resolve();
  const started = loadTextsPart(SEO_PART, language).then(
    () => {
      loading.delete(language);
      failures.loaded(language);
    },
    () => {
      loading.delete(language);
      failures.failed(language);
      changed();
    },
  );
  loading.set(language, started);
  return started;
}

/**
 * Whether the words of `path` in `language` are still to come: the page has an entry, and its language's part is
 * neither there nor failed. The tab's title waits for them rather than flicking to a stand-in and back (`useTitle`).
 */
export const seoWordsComing = (path: string, language: TargetLanguageId) =>
  seoPathFor(path) !== undefined && !hasTextsPart(SEO_PART, language) && failures.mayTry(language);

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
 * The search engine texts of `path` (a router address) in `language`, when that language has them and they are loaded
 * (`loadSeoWords`; components use `useSeoWords`). A page still being built (`unfinished`) has none, unless
 * `unpublished` asks for its waiting texts: a YouTube video's description is written before its game is published and
 * needs its words in every language already.
 */
export function seoWords(path: string, language: TargetLanguageId, { unpublished = false } = {}): PageWords | undefined {
  const address = seoPathFor(path) ?? (unpublished && SEO_PATHS.includes(path) ? path : undefined);
  if (address === undefined) return undefined;
  const translation = TRANSLATIONS[language];
  const page = translation?.pages[address];
  return page && translation ? { ...page, path: address, promise: translation.promise, language } : undefined;
}

/**
 * `seoWords` for a component, drawn again when they arrive. With `load` (the default) it asks for the language's part
 * once the page has loaded – at once for a search engine –; without, it only takes them once something else loaded
 * them (the head's tags in the address's language, which needn't be the app's).
 */
export function useSeoWords(path: string, language: TargetLanguageId, { load = true } = {}): PageWords | undefined {
  useStore(changes);
  useEffect(() => {
    if (!load || hasTextsPart(SEO_PART, language)) return;
    if (isCrawler()) void loadSeoWords(language);
    else afterLoad(() => void loadSeoWords(language));
  }, [language, load]);
  return seoWords(path, language);
}
