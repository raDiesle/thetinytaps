import { CATEGORIES, isUnfinished } from "@/content/games";
import { LEVEL_IDS, LEVELS_WITH_PAGES } from "@/content/levelPages";
import { PUBLISHED_PATHS } from "@/content/seo";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { pick, type Texts } from "@/lib/language";
import { seoWords } from "@/lib/seoText";
import { READ_ALOUD_STORIES } from "@/lib/sharedTexts";

/*
 * The search on the home page (SiteSearch.tsx): it finds a game, a book, a story or a level by what we already wrote
 * about each – the names of the games and their levels, and the title, description and text every page has for search
 * engines (src/content/seo.<lang>.ts), in the app language. Nothing new to keep up: a new page, game or level is found as soon
 * as it has its search texts or its name. Pages still being built or waiting for their pictures are left out, as from
 * the sitemap (`PUBLISHED_PATHS`).
 */

/** A level's name in a language, from its game's own data (`useLevelNames` in trophyNames.ts); undefined where unknown. */
export type LevelNamer = (game: string, level: string) => string | undefined;

/** One thing the search can find: a page or a level, with what it is found by. */
export interface SearchEntry {
  /** The router address it opens, e.g. "/alltagsgeschichten/pieks/" or "/kleine-abenteuer/feuerwehr/". */
  path: string;
  /** Its name, shown big in the result. */
  name: string;
  /** The game or book it belongs to, shown small under the name. */
  where?: string;
  /** One sentence for grown-ups about it (its description for search engines), where it has one. */
  about?: string;
  /** Folded for matching, strongest first: name and `where`, the title for search engines, the description, the text. */
  fields: string[];
}

/**
 * Lower case without the accents of Latin and Cyrillic letters and the vowel marks of Arabic, so „Bäcker“ is found by
 * „backer“ and „ёлка“ by „елка“: the same is done to the text and to what is typed. Devanagari's marks are letters of
 * their own and stay.
 */
export const fold = (text: string) =>
  text
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064b-\u0652]/g, "")
    .replace(/ß/g, "ss")
    .normalize("NFC");

/** The long texts folded so far: the sheet builds its entries anew as level names arrive, and folds each text once. */
const folded = new Map<string, string>();

/** `fold`, remembered for the pages' long texts. */
function foldOnce(text: string) {
  let it = folded.get(text);
  if (it === undefined) {
    it = fold(text);
    folded.set(text, it);
  }
  return it;
}

/** The words of a query, folded; empty for a query of only spaces. */
export const queryWords = (query: string) => fold(query).split(/\s+/).filter(Boolean);

/** A name and the book or game it stands in, for an address of the home menu. */
interface MenuName {
  name: Texts;
  where?: Texts;
}

/** The names the home menu gives its addresses: each book's page, each game and each of its volumes. */
const MENU_NAMES: Map<string, MenuName> = new Map(
  CATEGORIES.flatMap((category) => [
    [`/spiele/${category.id}/`, { name: category.title }] as const,
    ...category.games.flatMap((game) => [
      [game.href, { name: game.title, where: category.title }] as const,
      ...(game.volumes ?? []).filter((volume) => volume.href !== game.href).map((volume) => [volume.href, { name: volume.title, where: game.title }] as const),
    ]),
  ]),
);

/** The game an address one step below lies in: "/kita/kurz/" → "/kita/"; none for a game's own address. */
const parentOf = (path: string) => /^(\/[^/]+\/)[^/]+\/$/.exec(path)?.[1];

/** The last part of an address: "/bilder/zoo/" → "zoo". */
const lastPart = (path: string) => path.split("/").filter(Boolean).at(-1) ?? "";

/** The name shown for `path`: the menu's, a level's from its game, else undefined (the page's title is used then). */
function nameOf(path: string, language: TargetLanguageId, levelName: LevelNamer) {
  const menu = MENU_NAMES.get(path);
  if (menu) return pick(menu.name, language);
  const parent = parentOf(path);
  return parent ? levelName(parent, lastPart(path)) : undefined;
}

/** The game or book `path` stands in, by name. */
function whereOf(path: string, language: TargetLanguageId) {
  const menu = MENU_NAMES.get(path);
  if (menu) return menu.where && pick(menu.where, language);
  const parent = parentOf(path);
  const game = parent && MENU_NAMES.get(parent);
  return game ? pick(game.name, language) : undefined;
}

/**
 * Every page with search texts in `language`, but the home page itself: the books, games, stories and pictures. Its
 * name is the menu's or its level's where one is known, else its title for search engines.
 */
export function pageEntries(language: TargetLanguageId, levelName: LevelNamer): SearchEntry[] {
  return PUBLISHED_PATHS.filter((path) => path !== "/").flatMap((path) => {
    const words = seoWords(path, language);
    if (!words) return [];
    const name = nameOf(path, language, levelName) ?? words.title;
    const where = whereOf(path, language);
    return [
      {
        path: path,
        name,
        where,
        about: words.description,
        fields: [fold(`${name} ${where ?? ""}`), ...[words.title, words.description, words.text].map(foldOnce)],
      },
    ];
  });
}

/**
 * Every level of the games whose levels have addresses (`LEVEL_IDS`) and a name in `language`, but those that are
 * pages of their own already (`LEVELS_WITH_PAGES`, found by `pageEntries`): a tap opens that very level.
 */
export function levelEntries(language: TargetLanguageId, levelName: LevelNamer): SearchEntry[] {
  return Object.entries(LEVEL_IDS)
    .filter(([game]) => !LEVELS_WITH_PAGES.includes(game) && !isUnfinished(game))
    .flatMap(([game, levels]) =>
      levels.flatMap((level) => {
        const name = levelName(game, level);
        if (!name) return [];
        const where = MENU_NAMES.get(game);
        const whereName = where && pick(where.name, language);
        return [{ path: `${game}${level}/`, name, where: whereName, fields: [`${name} ${whereName ?? ""}`].map(fold) }];
      }),
    );
}

/** How much a word found in each field counts, in the order of `SearchEntry.fields`. */
const WEIGHTS = [8, 4, 2, 1];

/** Whether `word` starts a word of `text` (both folded): „impf“ in „impfen“, not in „schimpfen“. */
const startsWord = (text: string, word: string) => {
  for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + 1)) if (at === 0 || !/[\p{L}\p{N}\p{M}]/u.test(text[at - 1])) return true;
  return false;
};

/** How much a word found only inside another word counts, against one found at a word's start. */
const INSIDE = 0.3;

/** How much a word counts that is found only by its stem (`stemOf`), against one found whole. */
const STEM = 0.5;

/**
 * The first letters of a longer word, which other forms of it share: „baden“ finds „Badewanne“ and „bade“, „impfung“
 * finds „impfen“, „vaccination“ finds „vaccine“. Words are cut by two letters, never below four, and only where they
 * are written with letters that make words of several (not Chinese, where a sign is a word).
 */
export const stemOf = (word: string) => (word.length >= 5 && !/\p{Script=Han}/u.test(word) ? word.slice(0, Math.max(4, word.length - 2)) : undefined);

/**
 * How well `entry` answers the folded `words`: for each, the best field it is found in, by that field's weight, less
 * where it stands only inside a longer word or only its stem is found at a word's start; 0 where one of them is found
 * nowhere. Chinese runs without spaces, so there a word found anywhere counts whole.
 */
export function scoreOf(entry: SearchEntry, words: string[]): number {
  let score = 0;
  for (const word of words) {
    const stem = stemOf(word);
    let best = 0;
    entry.fields.forEach((text, field) => {
      const weight = WEIGHTS[field] ?? 1;
      if (text.includes(word)) best = Math.max(best, startsWord(text, word) || /\p{Script=Han}/u.test(word) ? weight : weight * INSIDE);
      if (stem && startsWord(text, stem)) best = Math.max(best, weight * STEM);
    });
    if (!best) return 0;
    score += best;
  }
  return score;
}

/** At most this many results: more would only be scrolled past. */
export const MAX_RESULTS = 40;

/** The entries that answer `query`, best first, in the menu's order where they answer it alike; none for an empty one. */
export function search(entries: SearchEntry[], query: string): SearchEntry[] {
  const words = queryWords(query);
  if (!words.length) return [];
  return entries
    .map((entry, at) => ({ entry, at, score: scoreOf(entry, words) }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score || a.at - b.at)
    .slice(0, MAX_RESULTS)
    .map((hit) => hit.entry);
}

/** A game in the search's map (`siteMap`): its own entry, and its levels, stories or parts that open on their own. */
export interface MapGame {
  entry: SearchEntry;
  parts: SearchEntry[];
}

/** A group of the search's map: a book on the shelf, or a group of books standing together under one sign. */
export interface MapSection {
  /** The group's name, as on its book or its sign on the shelf. */
  name: string;
  /** The book's own page (its table of contents), where it has one. */
  path?: string;
  games: MapGame[];
}

/** The game a page or level belongs to: the one whose address, or one of whose parts' addresses, starts it longest. */
function gameUnder(path: string): string | undefined {
  let best: { href: string; length: number } | undefined;
  for (const game of CATEGORIES.flatMap((category) => category.games))
    for (const href of [game.href, ...(game.volumes ?? []).map((volume) => volume.href)])
      if (path.startsWith(href) && (!best || href.length > best.length)) best = { href: game.href, length: href.length };
  return best?.href;
}

/** The game a page or level belongs to (`gameUnder`), or the one that also answers to its address (`Game.also`); else the page itself. */
export function gameOf(path: string): string {
  return gameUnder(path) ?? CATEGORIES.flatMap((category) => category.games).find((game) => game.also?.includes(path))?.href ?? path;
}

/**
 * Everything the search can open, as the shelf holds it (user request, 8 December 2026: „wie eine Sitemap in Hierarchie –
 * auch wenn man noch nichts eingetragen hat“): a group for each sign or book – the everyday helpers, the read-aloud
 * stories, each picture book –, under it its games, and under each game its levels, stories and parts to start at once.
 * Built from the same entries as the search (`pageEntries`, `levelEntries`), so it shows exactly what a visitor may open.
 */
export function siteMap(entries: SearchEntry[], language: TargetLanguageId): MapSection[] {
  const byPath = new Map(entries.map((entry) => [entry.path, entry]));
  const games = CATEGORIES.flatMap((category) => category.games);
  const parts = new Map<string, SearchEntry[]>();
  for (const entry of entries) {
    const game = gameUnder(entry.path);
    if (!game || game === entry.path) continue;
    parts.set(game, [...(parts.get(game) ?? []), entry]);
  }
  // A part's address outside its game's (the calendar's `/tagesplan/`, „Sleep Tight“'s `/letztes-licht/`), by its
  // volumes and the addresses it also answers to (`Game.also`).
  for (const game of games)
    for (const href of [...(game.volumes ?? []).map((volume) => volume.href), ...(game.also ?? [])]) {
      const entry = byPath.get(href);
      const list = parts.get(game.href) ?? [];
      if (entry && href !== game.href && !list.includes(entry)) parts.set(game.href, [...list, entry]);
    }
  const mapGame = (game: (typeof games)[number]): MapGame[] => {
    const entry = byPath.get(game.href);
    return entry ? [{ entry, parts: parts.get(game.href) ?? [] }] : [];
  };
  return CATEGORIES.flatMap((category): MapSection[] => {
    const name = pick(category.title, language);
    if (category.apart) {
      // As on the shelf: the everyday helpers under their sign, the read-aloud stories under theirs.
      return [
        { name, games: category.games.filter((game) => !game.series).flatMap(mapGame) },
        { name: pick(READ_ALOUD_STORIES, language), games: category.games.filter((game) => game.series).flatMap(mapGame) },
      ].filter((section) => section.games.length);
    }
    const path = `/spiele/${category.id}/`;
    const section = { name, path: byPath.has(path) ? path : undefined, games: category.games.flatMap(mapGame) };
    return section.games.length ? [section] : [];
  });
}
