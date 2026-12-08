// What search engines and link previews see of each page: title, description and
// a short text. The build writes a page of its own for every entry (tools/build.ts),
// so Google gets a real page with status 200 instead of 404.html, and the app sets
// the same title and description while it runs (src/lib/title.ts, SeoHead) and shows
// the text below the first screen of a menu (SeoText).
// English pages have the plain address (/zaehne/, ROOT_LANGUAGE); every other language of SEO_LANGUAGES has the same
// pages under its prefix (/de/zaehne/, /ru/zaehne/). Here stand only the addresses (SEO_PATHS) and what is needed to
// find a page; the texts of each language are in seo.<id>.ts by German address, German's too (seo.de.ts), so a visit
// downloads only its own language's – which language a page's address leaves out is only ROOT_LANGUAGE's business.
// No `@/` imports here: tools/build.ts reads this file too.
import { isUnfinished } from "./games";
import { pageOfLevel } from "./levelPages";
// The texts are what parents search for (see the research on /management/).
// No <meta name="keywords">: Google has ignored it since 2009 and Bing reads it as a hint of spam; the
// words parents search for belong in title, description and text instead.

/** The site's name, after every title. */
export const SITE_NAME = "Little Steps to Grow";

/** Search engines and previews for one address. */
export interface PageSeo {
  /** Address with slashes at both ends, e.g. "/zaehne/". */
  path: string;
  /** Title without the site name; at most about 50 characters so Google shows it whole. */
  title: string;
  /** One or two sentences for the search result, 80 to 160 characters. */
  description: string;
  /** A few sentences for the page before the app has started (and for crawlers without JavaScript). */
  text: string;
}

/** The picture link previews show (WhatsApp, Messenger, Google Discover): 1200 × 630, the shape they crop to; its description is each language's `imageAlt`. */
export const PREVIEW_IMAGE = {
  path: "/images/vorschau.jpg",
  width: 1200,
  height: 630,
};

/**
 * Languages with pages of their own for search engines, German first (its texts, seo.de.ts, are the base the others were translated from): every language of the app
 * (APP_LANGUAGES), so parents searching in their own language find it there (A-22; all seven since November 2026).
 */
export const SEO_LANGUAGES = ["de", "en", "zh", "hi", "es", "ar", "ru"] as const;

/** A language with pages of its own for search engines. */
export type SeoLanguage = (typeof SEO_LANGUAGES)[number];

/** A page's texts in one language, without its address. */
export type PageText = Omit<PageSeo, "path">;

/** What search engines read in a language besides German (seo.<id>.ts). */
export interface SeoTranslation {
  /** Language and country as link previews name it, e.g. "en_US". */
  locale: string;
  /** What every page says about the whole site (German: SITE_PROMISE in seo.de.ts). */
  promise: string;
  /** Each page's texts, by its German address. */
  pages: Record<string, PageText>;
  /** The preview picture's description (PREVIEW_IMAGE). */
  imageAlt: string;
}

/**
 * The language of the plain addresses (/zaehne/, the site's root): English, which most visitors understand (user
 * decision, 4 December 2026 – German had them until then and moved under /de/). Players still get their browser's
 * language whatever the address (playLanguage); the address only says which language a search engine reads there.
 */
export const ROOT_LANGUAGE: SeoLanguage = "en";

/**
 * Where English pages lived before ROOT_LANGUAGE became English: every page under it sends on to its plain address
 * (tools/build.ts), so links, bookmarks, search results and the addresses in published videos keep working.
 */
export const OLD_ENGLISH_PREFIX = "/en";

/** The start of the addresses of a language's pages: none for English (ROOT_LANGUAGE), "/de" for German. */
export const languagePrefix = (language: SeoLanguage) => (language === ROOT_LANGUAGE ? "" : `/${language}`);

/** The language an address is in, and the address without its prefix: "/de/zaehne/" → German, "/zaehne/". */
export function splitLanguage(pathname: string): { language: SeoLanguage; path: string } {
  for (const language of SEO_LANGUAGES) {
    const prefix = languagePrefix(language);
    if (prefix && (pathname === prefix || pathname.startsWith(`${prefix}/`))) return { language, path: pathname.slice(prefix.length) || "/" };
  }
  return { language: ROOT_LANGUAGE, path: pathname };
}

/**
 * The address of every page with texts for search engines: home, categories, games, scenes – also of games still being
 * built, ready for when they are out. Their texts stand in seo.<id>.ts, German's in seo.de.ts, by this address; only the
 * addresses are here, in the start's code (content.test.ts checks every language has a page for each).
 */
export const SEO_PATHS: string[] = [
  "/",
  "/spiele/lebendige-welten/",
  "/spiele/gefuehle/",
  "/spiele/buchstaben-zahlen/",
  "/spiele/zuordnen/",
  "/bilder/",
  "/abenteuer/",
  "/du-waehlst/",
  "/gefuehle/",
  "/wie-gehts-dir/",
  "/was-ist-passiert/",
  "/mutmach-saetze/",
  "/zum-ausdrucken/",
  "/alltagsgeschichten/",
  "/alltagsgeschichten/krank/",
  "/alltagsgeschichten/pieks/",
  "/alltagsgeschichten/wiederkommen/",
  "/alltagsgeschichten/schatten/",
  "/alltagsgeschichten/wut/",
  "/alltagsgeschichten/anschnallen/",
  "/alltagsgeschichten/krankenhaus/",
  "/alltagsgeschichten/umzug/",
  "/alltagsgeschichten/hauen/",
  "/alltagsgeschichten/abwechseln/",
  "/alltagsgeschichten/anziehen/",
  "/alltagsgeschichten/probieren/",
  "/alltagsgeschichten/gewitter/",
  "/alltagsgeschichten/fliegen/",
  "/alltagsgeschichten/schwimmbad/",
  "/alltagsgeschichten/krallen/",
  "/alltagsgeschichten/verreisen/",
  "/alltagsgeschichten/lotta/",
  "/alltagsgeschichten/silvester/",
  "/alltagsgeschichten/wiedergut/",
  "/alltagsgeschichten/troesten/",
  "/alltagsgeschichten/hund/",
  "/alltagsgeschichten/besuch/",
  "/alltagsgeschichten/allein/",
  "/alltagsgeschichten/nachhause/",
  "/alltagsgeschichten/hase/",
  "/alltagsgeschichten/traum/",
  "/alltagsgeschichten/knie/",
  "/alltagsgeschichten/aufwachen/",
  "/alltagsgeschichten/stopp/",
  "/alltagsgeschichten/zuschauen/",
  "/alltagsgeschichten/fest/",
  "/alltagsgeschichten/geschenk/",
  "/alltagsgeschichten/verschieden/",
  "/alltagsgeschichten/hoppel/",
  "/alltagsgeschichten/zweizuhause/",
  "/kettenreaktion/",
  "/kleine-abenteuer/",
  "/tiere/",
  "/zusammen/",
  "/schatten/",
  "/socken/",
  "/drauflos/",
  "/buchstaben/",
  "/zaehlen/",
  "/zaehlturm/",
  "/mitmachen/",
  "/woerter/",
  "/gross-klein/",
  "/haende-waschen/",
  "/zaehne/",
  "/toepfchen/",
  "/belohnungstafel/",
  "/timer/",
  "/tagesplan/",
  "/wie-lange-warten/",
  "/schnullerfee/",
  "/schnullerfee/kurz/",
  "/schnullerfee/baum/",
  "/schnullerfee/baum/kurz/",
  "/kita/",
  "/kita/kurz/",
  "/kita/tagesmutter/",
  "/kita/tagesmutter/kurz/",
  "/haare-waschen/",
  "/haare-waschen/kurz/",
  "/haare-waschen/dusche/",
  "/haare-waschen/dusche/kurz/",
  "/flaeschchen/",
  "/flaeschchen/kurz/",
  "/grosses-bett/",
  "/grosses-bett/eigenes-bett/",
  "/abstillen/",
  "/abstillen/nachts/",
  "/abstillen/kurz/",
  "/abstillen/abschied/",
  "/bilder/baustelle/",
  "/bilder/stadt/",
  "/bilder/bauernhof/",
  "/bilder/hof/",
  "/bilder/zoo/",
  "/bilder/unterwasser/",
  "/bilder/badezimmer/",
  "/bilder/wald/",
  "/bilder/feuerwache/",
  "/bilder/weltall/",
  "/bilder/spielplatz/",
  "/bilder/kueche/",
  "/bilder/supermarkt/",
  "/bilder/flughafen/",
  "/bilder/winterbaustelle/",
  "/bilder/kita/",
  "/bilder/kinderarzt/",
  "/bilder/strand/",
  "/bilder/dinotal/",
  "/bilder/gutenacht/",
  "/bilder/winter/",
  "/bilder/herbst/",
  "/bilder/ostern/",
];
/**
 * Another address of a published game whose content players can't see yet – a story of a book whose pictures are still
 * in the queue: its texts wait here like an unfinished game's, out of the search pages and `noindex` until it shows.
 */
const WAITING_PATHS: string[] = [
  "/alltagsgeschichten/krankenhaus/",
  "/alltagsgeschichten/umzug/",
  "/alltagsgeschichten/hauen/",
  "/alltagsgeschichten/abwechseln/",
  "/alltagsgeschichten/anziehen/",
  "/alltagsgeschichten/probieren/",
  "/alltagsgeschichten/gewitter/",
  "/alltagsgeschichten/fliegen/",
  "/alltagsgeschichten/schwimmbad/",
  "/alltagsgeschichten/krallen/",
  "/alltagsgeschichten/verreisen/",
  "/alltagsgeschichten/lotta/",
  "/alltagsgeschichten/silvester/",
  "/alltagsgeschichten/wiedergut/",
  "/alltagsgeschichten/troesten/",
  "/alltagsgeschichten/hund/",
  "/alltagsgeschichten/besuch/",
  "/alltagsgeschichten/allein/",
  "/alltagsgeschichten/nachhause/",
  "/alltagsgeschichten/hase/",
  "/alltagsgeschichten/traum/",
  "/alltagsgeschichten/knie/",
  "/alltagsgeschichten/aufwachen/",
  "/alltagsgeschichten/stopp/",
  "/alltagsgeschichten/zuschauen/",
  "/alltagsgeschichten/fest/",
  "/alltagsgeschichten/geschenk/",
  "/alltagsgeschichten/verschieden/",
  "/alltagsgeschichten/hoppel/",
  "/alltagsgeschichten/zweizuhause/",
];

/** Whether a page should be found: all but the games still being built (`Game.unfinished`), which no one is to find yet, and the waiting stories. */
export const isPublished = (path: string) => !isUnfinished(path) && !WAITING_PATHS.includes(path);

/** The address of every page that should be found (`isPublished`). */
export const PUBLISHED_PATHS: string[] = SEO_PATHS.filter(isPublished);

/**
 * Pages that had an entry here, and so stood in the sitemap, and moved: their old address and where it leads now. The
 * build writes a page there in every language that sends on at once with a canonical link to the new address, which
 * Google takes as a permanent redirect; without it GitHub Pages answers 404 and the page's place in Google is lost.
 * App.tsx leads the old address there too (`<Navigate>`), for a visit that starts in the app; `content.test.ts` checks both.
 */
export const MOVED_PATHS: Record<string, string> = {
  "/was-brauche-ich/": "/wie-gehts-dir/",
};

/**
 * Addresses that must never be in a search result: the pages for grown-ups only (the Impressum names a private
 * address) and the games still being built.
 */
export const NO_INDEX_PATHS = [
  "/management/",
  // The trophy room shows what this one child has won, nothing for a search.
  "/pokale/",
  "/management/bilder/",
  "/management/recherchen/",
  "/management/lieder/",
  "/management/video-zaehne/",
  "/management/video-haende/",
  "/management/video-intro/",
  "/management/video-outro/",
  "/management/video-aufraeumlied/",
  "/management/video-aufraeumlied-10/",
  "/management/video-mutmachlied/",
  "/management/video-toepfchen/",
  "/management/video-toepfchen-eltern/",
  "/ideen/",
  "/impressum/",
  "/datenschutz/",
  ...WAITING_PATHS,
  ...SEO_PATHS.filter(isUnfinished),
];

/**
 * The page whose texts an address (with or without the trailing slash) has, if it has one that should be found. A
 * level's address (`/abenteuer/schatzinsel/`) has its game's: the level is the game's page with another card picked, so title, text
 * and canonical link are the game's (`pageOfLevel`).
 */
export function seoPathFor(pathname: string): string | undefined {
  const path = pageOfLevel(pathname);
  return PUBLISHED_PATHS.includes(path) ? path : undefined;
}

/** Whether an address must stay out of search results (NO_INDEX_PATHS), a level's with its game. */
export const isNoIndex = (pathname: string) => NO_INDEX_PATHS.includes(pageOfLevel(pathname));

/** How wide a search result shows a title before it cuts it, counted in Latin letters (`titleWidth`). */
export const TITLE_WIDTH = 60;

/**
 * How wide a title is in a search result, in Latin letters: Google cuts by width, not by count. A Chinese sign (and its
 * full-width punctuation) is as wide as two, and a mark that sits above or below its letter (Hindi's vowel signs,
 * Arabic's) takes no room of its own.
 */
export function titleWidth(title: string) {
  let width = 0;
  for (const sign of title) width += /\p{Mn}/u.test(sign) ? 0 : /[\p{Script=Han}\u3000-\u303F\uFF00-\uFFEF]/u.test(sign) ? 2 : 1;
  return width;
}

/**
 * The full title as the browser tab and Google show it: the page's with the site's name after it – but the page's alone
 * where both together would be cut off in a search result (TITLE_WIDTH), since the words parents search for count more
 * than the name. The home page (`path` "/") always keeps the name: there it is what is searched for.
 */
export function fullTitle(page: PageText, path: string) {
  const named = `${page.title} | ${SITE_NAME}`;
  return path === "/" || titleWidth(named) <= TITLE_WIDTH ? named : page.title;
}
