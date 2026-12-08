import { beforeAll, describe, expect, test } from "bun:test";
import { everyLevelName } from "@/components/trophyNames";
import { pagePicture } from "@/components/trophyPictures";
import { isUnfinished } from "@/content/games";
import { LEVEL_IDS } from "@/content/levelPages";
import { NO_INDEX_PATHS, PUBLISHED_PATHS } from "@/content/seo";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { loadEveryText } from "@/content/texts";
import { APP_LANGUAGES } from "@/lib/language";
import { fold, type LevelNamer, levelEntries, pageEntries, type SearchEntry, search, siteMap, stemOf } from "./siteSearch";

// The home page's search (SiteSearch.tsx, user request, 8 December 2026): it finds pages and levels by what is written
// about them already, and opens only what a visitor may see.

let names: Awaited<ReturnType<typeof everyLevelName>>;
beforeAll(async () => {
  await Promise.all(APP_LANGUAGES.map(loadEveryText));
  names = await everyLevelName();
});

const namer =
  (language: TargetLanguageId): LevelNamer =>
  (game, level) =>
    names(game, level, language);
const entriesIn = (language: TargetLanguageId): SearchEntry[] => [...pageEntries(language, namer(language)), ...levelEntries(language, namer(language))];
const paths = (results: SearchEntry[]) => results.map((entry) => entry.path);

describe("site search", () => {
  test("folds case and accents alike in what is typed and what is found", () => {
    expect(fold("Bäcker")).toBe("backer");
    expect(fold("Straße")).toBe("strasse");
    expect(fold("Ёлка")).toBe("елка");
    expect(fold("टीका")).toBe("टीका");
  });

  test("finds every page and level in every app language, each opening a real address a visitor may see", () => {
    for (const language of APP_LANGUAGES) {
      const entries = entriesIn(language);
      // Every page for search engines but the home page.
      expect(pageEntries(language, namer(language)).length, language).toBe(PUBLISHED_PATHS.length - 1);
      for (const entry of entries) {
        expect(entry.name.trim(), `${language} ${entry.path}`).not.toBe("");
        expect(NO_INDEX_PATHS, entry.path).not.toContain(entry.path);
        expect(isUnfinished(entry.path), entry.path).toBe(false);
        const [, game, level] = /^(\/[^/]+\/)([^/]+)\/$/.exec(entry.path) ?? [];
        const isPage = PUBLISHED_PATHS.includes(entry.path);
        expect(isPage || Boolean(game && LEVEL_IDS[game]?.includes(level)), entry.path).toBe(true);
      }
      expect(new Set(paths(entries)).size, language).toBe(entries.length);
    }
  });

  test("levels are found by their names: Kleine Abenteuer's stories, the scenes, the marble runs", () => {
    const entries = entriesIn("de");
    expect(paths(search(entries, "feuerwehr"))).toContain("/kleine-abenteuer/feuerwehr/");
    expect(paths(search(entries, "schatzinsel"))[0]).toBe("/abenteuer/schatzinsel/");
    expect(paths(search(entries, "Bäcker"))).toContain("/kleine-abenteuer/baecker/");
    expect(paths(search(entries, "zoo"))).toContain("/bilder/zoo/");
    expect(paths(entriesIn("ru"))).toContain("/kleine-abenteuer/feuerwehr/");
  });

  test("a word at a word's start beats one inside another word, and every word must be found", () => {
    const entries = entriesIn("de");
    const impf = paths(search(entries, "impf"));
    // „Impfen“ is the story of the little jab; „schimpfen“ in another page's text counts less.
    expect(impf.slice(0, 2)).toContain("/alltagsgeschichten/pieks/");
    expect(paths(search(entries, "schnuller fee"))[0]).toMatch(/^\/schnullerfee\//);
    expect(search(entries, "schnuller xylophonzzz")).toEqual([]);
    expect(search(entries, "   ")).toEqual([]);
    expect(paths(search(entriesIn("en"), "vaccin")).slice(0, 2)).toContain("/alltagsgeschichten/pieks/");
  });

  test("another form of a word is found by its first letters: the hint's own examples all answer, in every language", () => {
    expect(stemOf("baden")).toBe("bade");
    expect(stemOf("bad")).toBeUndefined();
    expect(stemOf("洗澡洗澡洗")).toBeUndefined();
    const de = entriesIn("de");
    // „Baden“ finds the bath stories, written „Badewanne“ and „bade“ there.
    expect(paths(search(de, "baden")).some((path) => path.startsWith("/haare-waschen/"))).toBe(true);
    expect(search(de, "baden").length).toBeGreaterThan(1);
    // The examples under the empty field, in German and English, each find something.
    for (const word of ["impfen", "feuerwehr", "schnuller", "wut", "baden"]) expect(search(de, word).length).toBeGreaterThan(0);
    const examples: Record<string, string[]> = {
      en: ["vaccination", "fire engine", "pacifier", "angry", "bath"],
      zh: ["打针", "消防车", "奶嘴", "生气", "洗澡"],
      hi: ["टीका", "दमकल", "चुसनी", "गुस्सा", "नहाना"],
      es: ["vacuna", "bomberos", "chupete", "enfado", "baño"],
      ar: ["التطعيم", "سيارة الإطفاء", "اللهّاية", "الغضب", "الاستحمام"],
      ru: ["прививка", "пожарная машина", "соска", "злость", "купание"],
    };
    for (const [language, words] of Object.entries(examples)) {
      const entries = entriesIn(language as TargetLanguageId);
      for (const word of words) expect([language, word, search(entries, word).length > 0]).toEqual([language, word, true]);
    }
  });

  test("every result has a picture from its game, never an empty frame", () => {
    expect(
      entriesIn("de")
        .filter((entry) => !pagePicture(entry.path))
        .map((e) => e.path),
    ).toEqual([]);
  });

  // Before a word is typed the sheet shows everything as the shelf holds it (user request, 8 December 2026: „wie eine
  // Sitemap in Hierarchie“): groups, their games, each game's levels and stories.
  test("the map before a word is typed holds every page and level once, in the shelf's groups, the read-aloud stories apart", () => {
    for (const language of APP_LANGUAGES) {
      const entries = entriesIn(language);
      const map = siteMap(entries, language);
      const shown = map.flatMap((section) => [
        ...(section.path ? [section.path] : []),
        ...section.games.flatMap((game) => [game.entry.path, ...game.parts.map((part) => part.path)]),
      ]);
      expect(new Set(shown).size, language).toBe(shown.length);
      expect([...shown].sort(), language).toEqual(paths(entries).sort());
      for (const section of map) expect(section.name.trim(), language).not.toBe("");
    }
    const de = siteMap(entriesIn("de"), "de");
    const stories = de.find((section) => section.name === "Vorlesegeschichten");
    expect(stories?.games.map((game) => game.entry.path)).toContain("/abstillen/");
    expect(stories?.games.find((game) => game.entry.path === "/alltagsgeschichten/")?.parts.map((part) => part.path)).toContain("/alltagsgeschichten/pieks/");
    expect(de.find((section) => section.name === "Alltagshelfer")?.games.some((game) => game.entry.path === "/abstillen/")).toBe(false);
    // A part two steps down stays with its game: the pacifier tree's short version under the Schnullerfee.
    const pacifier = stories?.games.find((game) => game.entry.path === "/schnullerfee/");
    expect(pacifier?.parts.map((part) => part.path)).toContain("/schnullerfee/baum/kurz/");
    // The calendar's parts with addresses of their own.
    const helpers = de.find((section) => section.name === "Alltagshelfer");
    expect(helpers?.games.find((game) => game.entry.path === "/belohnungstafel/")?.parts.map((part) => part.path)).toContain("/tagesplan/");
    expect(
      de.find((section) => section.path === "/spiele/lebendige-welten/")?.games.find((game) => game.entry.path === "/bilder/")?.parts.length,
    ).toBeGreaterThan(10);
  });
});
