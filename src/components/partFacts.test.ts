import { beforeAll, describe, expect, test } from "bun:test";
import { pagePicture } from "@/components/trophyPictures";
import { everyLevelName } from "@/components/trophyNames";
import { loadEveryText } from "@/content/texts";
import { APP_LANGUAGES } from "@/lib/language";
import { levelEntries, type MapGame, pageEntries, siteMap } from "@/lib/siteSearch";
import { read, sourceFiles } from "@/testSources";
import { everyPartFact, FACTS } from "./partFacts";

// The shelf's menu shows every game's levels, stories and parts with a picture, and a story's size where its own menu
// tells it (user request, 22 December 2026: „alle Spiele und Levels wie in den Menüs direkt auch Vorschaubilder“, „die
// Anzahl der Bilder oder Seiten … wie bei den eigentlichen Menüs“).

let facts: Awaited<ReturnType<typeof everyPartFact>>;
let names: Awaited<ReturnType<typeof everyLevelName>>;
beforeAll(async () => {
  await Promise.all(APP_LANGUAGES.map(loadEveryText));
  [facts, names] = await Promise.all([everyPartFact(), everyLevelName()]);
});

/** The map's games with their parts, in a language. */
function mapGames(language: (typeof APP_LANGUAGES)[number]): MapGame[] {
  const levelName = (game: string, level: string) => names(game, level, language);
  return siteMap([...pageEntries(language, levelName), ...levelEntries(language, levelName)], language).flatMap((section) => section.games);
}

/** The games whose menus tell each card's size: the chapter books' slips, the Everyday Stories' pages, the marble runs' seconds. */
const SIZED = ["/abstillen/", "/flaeschchen/", "/schnullerfee/", "/kita/", "/haare-waschen/", "/grosses-bett/", "/alltagsgeschichten/", "/kettenreaktion/"];

/** Parts whose picture is rightly their game's: Mutmach-Sätze's own picture is a cut of its poster. */
const SAME_AS_GAME = ["/mutmach-saetze/poster/"];

describe("the parts in the shelf's menu", () => {
  test("every part has a picture of its own, never its game's again", () => {
    const missing: string[] = [];
    for (const { entry, parts } of mapGames("en")) {
      const own = pagePicture(entry.path);
      for (const part of parts) {
        const picture = facts(entry.path, part.path, "en")?.picture ?? pagePicture(part.path);
        if (!picture || (picture === own && !SAME_AS_GAME.includes(part.path))) missing.push(part.path);
      }
    }
    expect(missing).toEqual([]);
  });

  test("every part of a game whose menu tells sizes shows its size, in every app language", () => {
    for (const language of APP_LANGUAGES) {
      const games = mapGames(language).filter(({ entry }) => SIZED.includes(entry.path));
      expect(games.map(({ entry }) => entry.path).sort()).toEqual([...SIZED].sort());
      for (const { entry, parts } of games)
        for (const part of parts) expect(facts(entry.path, part.path, language)?.size, `${part.path} ${language}`).toBeTruthy();
    }
  });

  test("every chapter book's stories come from its book.ts, which the menu reads", () => {
    const books = sourceFiles("src/games").filter((file) => file.endsWith("/book.ts"));
    expect(books.length).toBeGreaterThan(5);
    const source = read("src/components/partFacts.ts");
    for (const file of books) expect(source, file).toContain(`import("@/games/${file.replace(/\.ts$/, "")}")`);
    expect(Object.keys(FACTS).sort()).toEqual([...SIZED, "/mutmach-saetze/"].sort());
  });
});
