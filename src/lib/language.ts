import { type TargetLanguage, type TargetLanguageId, targetLanguageFor } from "@/content/targetLanguages";
import { hasTexts, hasTextsPart, loadTexts, loadTextsPart, SEO_PART, type TextsPart } from "@/content/texts";
import { isCrawler, LANGUAGE_KEY, playLanguage } from "@/lib/locale";
import { addressLanguage } from "@/lib/pageAddress";
import { keepTextsOffline } from "@/lib/pwa";
import { createStore, useStore } from "@/lib/store";

// The language of the whole app, chosen once on the home page: the grown-ups'
// screens (home page, start screens, settings) and what the child hears and sees
// in every game, the letters and words games and Tapsi included: one language,
// never mixed. A text gives its first language and the translations next to each other,
// t({ en: "Music", ru: "Музыка" }). What is new is written in English first (user decision, November 2026), what
// came before in German; a language a text lacks falls back to German where the text has it, else to English.

/** The same thing in several languages, written German first (before November 2026): German stands in for the others missing. */
export type Localized<T = string> = { de: T } & Partial<Record<TargetLanguageId, T>>;

/** The same thing in several languages, written English first, as everything new is: English stands in for the others missing. */
export type EnglishFirst<T = string> = { en: T } & Partial<Record<TargetLanguageId, T>>;

/** A text written in either first language; what `t`, `pick` and `spokenIn` take. */
export type Texts<T = string> = Localized<T> | EnglishFirst<T>;

/** Languages the whole app (grown-up screens included) can be switched to, in menu order. */
export const APP_LANGUAGES: TargetLanguageId[] = ["de", "en", "zh", "hi", "es", "ar", "ru"];

/** The language a text stands in with where it lacks one: German where it has it (the older texts), else English. */
export const firstLanguage = (texts: Texts<unknown>): "de" | "en" => (texts.de === undefined ? "en" : "de");

/** The thing in `language`, or in its first language when there is none (`firstLanguage`). */
export function pick<T>(texts: Localized<T>, language: TargetLanguageId): T;
export function pick<T>(texts: EnglishFirst<T>, language: TargetLanguageId): T;
export function pick<T>(texts: Texts<T>, language: TargetLanguageId): T;
export function pick<T>(texts: Texts<T>, language: TargetLanguageId): T {
  return (texts[language] ?? texts[firstLanguage(texts)]) as T;
}

/** `t`: a text in the app language; one signature per first language, so `T` is read from the text as it is. */
export interface Translate {
  <T>(texts: Localized<T>): T;
  <T>(texts: EnglishFirst<T>): T;
  <T>(texts: Texts<T>): T;
}

const KEY = LANGUAGE_KEY;

/** The saved app language; until a grown-up picks one, the browser's language if the app speaks it (playLanguage). */
function load(): TargetLanguageId {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && APP_LANGUAGES.includes(saved as TargetLanguageId)) return saved as TargetLanguageId;
  } catch {
    // Storage unavailable: the default below.
  }
  return playLanguage(APP_LANGUAGES, undefined, undefined, addressLanguage());
}

/** The app language; every component using it renders again when it changes. */
const current = createStore(load());

/** Makes `id` the app language of this visit and puts it on the page. */
function apply(id: TargetLanguageId) {
  // `lang` also lets Arabic text run right to left while pictures and layout stay as they are (base.css).
  if (typeof document !== "undefined") document.documentElement.lang = id;
  current.set(id);
}
apply(current.get());

/**
 * Loads the texts of the app language (src/content/texts) before the first screen shows (index.tsx), so
 * nothing starts in German and turns into another language. Where they can't be loaded (offline before the
 * service worker kept them), this visit plays in German, never half in one language and half in another.
 */
export async function loadAppLanguage() {
  try {
    // A search engine reads the page once the app ran: its words for search engines must be there at the first screen,
    // while for a visitor they come after the page (seoText.ts).
    await Promise.all([loadTexts(current.get()), isCrawler() ? loadTextsPart(SEO_PART, current.get()).catch(() => {}) : undefined]);
    keepTextsOffline(current.get());
  } catch {
    apply("de");
  }
}

/** The parts of the texts (`TextsPart`) the pages of this visit asked for: a switch of language loads them too. */
const askedParts = new Set<TextsPart>();

/**
 * A page's loader (App.tsx) that brings its game's part of the texts in the app language together with its code, so
 * the page, held on the loading paper until both are there, never shows its first language first and then flips. The
 * part is remembered for a later switch of language (`setAppLanguage`); German, without parts, loads nothing more.
 */
export function withTexts<T>(part: TextsPart, load: () => Promise<T>): () => Promise<T> {
  return () => Promise.all([load(), askTextsPart(part)]).then(([module]) => module);
}

/**
 * Loads `part` of the texts in `id` (the app language) and remembers it for a later switch of language, like
 * `withTexts` – for a part a game loads later itself rather than with its page (the Everyday Stories' translations,
 * loaded with the first story read, `loadStory` in src/games/everyday/catalog.ts).
 */
export function askTextsPart(part: TextsPart, id: TargetLanguageId = current.get()): Promise<void> {
  askedParts.add(part);
  return loadTextsPart(part, id);
}

/**
 * Switches the whole app to `id` and remembers it; every component using the language renders again. A language
 * not loaded yet switches once its texts are there, with the parts the pages of this visit asked for (`withTexts`),
 * so the game on screen changes language whole; offline without them, the app stays in the language it has.
 */
export function setAppLanguage(id: TargetLanguageId) {
  const parts = [...askedParts];
  const loaded = hasTexts(id) && parts.every((part) => hasTextsPart(part, id));
  switchWhenReady(id, loaded ? null : Promise.all([loadTexts(id), ...parts.map((part) => loadTextsPart(part, id))]));
}

/** The language chosen last: a switch whose texts arrive after a later choice changes nothing (`switchWhenReady`). */
let wanted: TargetLanguageId | null = null;

/**
 * Switches to `id` now (`ready` null) or once `ready` resolves – unless another language was chosen meanwhile: Russian
 * still downloading, then German, must end in German, never in Russian when its texts arrive last (code review,
 * December 2026). Exported for its test, which can't wait on a real download (the tests load every language first).
 */
export function switchWhenReady(id: TargetLanguageId, ready: Promise<unknown> | null) {
  wanted = id;
  const switchTo = () => {
    if (wanted !== id) return;
    try {
      localStorage.setItem(KEY, id);
    } catch {
      // Storage full or disabled: the language still applies for this visit.
    }
    keepTextsOffline(id);
    apply(id);
  };
  if (!ready) switchTo();
  // German plays without its texts (only the English-first stories' translations are missing, and show in English).
  else ready.then(switchTo, id === "de" ? switchTo : () => {});
}

/** The app language outside React, e.g. in a sound helper; components use useAppLanguage. */
export const appLanguage = current.get;

/** The app language (id, speech language, label); shared by all components, so switching it updates every screen at once. */
export function useAppLanguage(): TargetLanguage {
  return targetLanguageFor(useStore(current));
}

/** A line to speak and the voice for it. */
export interface Spoken<T = string> {
  text: T;
  /** Speech language, e.g. "ru-RU". */
  lang: string;
  /** The same line in English, for a voice that has no recording of `text` (`say`'s `english`); none in German or English. */
  english?: string;
}

/**
 * A line in `language` and its voice; where the translation is missing, the line in its first language with that
 * language's voice (translations come only on request, and a Russian voice reading German words would be neither).
 */
export function spokenIn<T>(texts: Localized<T>, language: TargetLanguage): Spoken<T>;
export function spokenIn<T>(texts: EnglishFirst<T>, language: TargetLanguage): Spoken<T>;
export function spokenIn<T>(texts: Texts<T>, language: TargetLanguage): Spoken<T>;
export function spokenIn<T>(texts: Texts<T>, language: TargetLanguage): Spoken<T> {
  const own = texts[language.id];
  const english = language.id !== "en" && language.id !== "de" && typeof texts.en === "string" ? texts.en : undefined;
  if (own !== undefined) return { text: own, lang: language.speechLang, english };
  const first = firstLanguage(texts);
  return { text: texts[first] as T, lang: targetLanguageFor(first).speechLang, english };
}

/** `t` for the app language: t({ en: "Music", ru: "Музыка" }) → the text in the chosen language. */
export function useT(): Translate {
  const { id } = useAppLanguage();
  return <T>(texts: Texts<T>) => pick(texts, id);
}

/** Each wanted language by its own name, for the app's language choice (people look for their language in their language). */
export const OWN_NAMES: Record<TargetLanguageId, string> = {
  de: "🇩🇪 Deutsch",
  en: "🇺🇸 English",
  zh: "🇨🇳 中文",
  hi: "🇮🇳 हिन्दी",
  es: "🇪🇸 Español",
  ar: "🇸🇦 العربية",
  ru: "🇷🇺 Русский",
  it: "🇮🇹 Italiano",
};
