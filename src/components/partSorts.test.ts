import { beforeAll, describe, expect, test } from "bun:test";
import { everyLevelName } from "@/components/trophyNames";
import { loadEveryText } from "@/content/texts";
import { APP_LANGUAGES } from "@/lib/language";
import { levelEntries, pageEntries, siteMap } from "@/lib/siteSearch";
import { read, sourceFiles } from "@/testSources";
import { everyPartSort, SORTERS, sortRuns } from "./partSorts";

// The shelf's menu shows a game's levels and stories in the sorts of the game's own menu (user request, 21 December
// 2026: „ähnlich wie in den jeweiligen Menüs, also auch die Kategorien“).

let sorts: Awaited<ReturnType<typeof everyPartSort>>;
let names: Awaited<ReturnType<typeof everyLevelName>>;
beforeAll(async () => {
  await Promise.all(APP_LANGUAGES.map(loadEveryText));
  [sorts, names] = await Promise.all([everyPartSort(), everyLevelName()]);
});

/** The game folders whose menus give each card a sort of its own, and the address of each. */
const SORTED_MENUS: Record<string, string> = {
  elevator: "/kleine-abenteuer/",
  everyday: "/alltagsgeschichten/",
  marbles: "/kettenreaktion/",
  timer: "/timer/",
};

describe("the sorts of the shelf's menu", () => {
  test("every game whose menu sorts its cards one by one has a sorter", () => {
    const sorting = sourceFiles("src/games")
      .filter((file) => /\/[A-Z]\w*Game\.tsx$/.test(file))
      .filter((file) => /\bkind: (?:t\(|\w+(?:\.\w+)* \? t\()/.test(read(`src/games/${file}`)))
      .map((file) => file.split("/").at(-2) ?? "");
    expect(sorting.sort()).toEqual(Object.keys(SORTED_MENUS).sort());
    expect(Object.keys(SORTERS).sort()).toEqual(Object.values(SORTED_MENUS).sort());
  });

  test("every part of those games in the map has its sort, in every app language, the sorts in one run each", () => {
    for (const language of APP_LANGUAGES) {
      const levelName = (game: string, level: string) => names(game, level, language);
      const map = siteMap([...pageEntries(language, levelName), ...levelEntries(language, levelName)], language);
      for (const game of Object.keys(SORTERS)) {
        const found = map.flatMap((section) => section.games).find((g) => g.entry.path === game);
        expect(found?.parts.length).toBeGreaterThan(0);
        const parts = found?.parts ?? [];
        // The unlisted stories (no card) are the only parts without a sort.
        const unsorted = parts.filter((part) => !sorts(game, part.path.split("/").at(-2) ?? "", language));
        expect(unsorted.length === 0 || game === "/alltagsgeschichten/").toBe(true);
        const runs = sortRuns(
          game,
          parts.map((entry) => ({ entry })),
          (g, level) => sorts(g, level, language),
        );
        const named = runs.flatMap((run) => (run.name ? [run.name] : []));
        expect(new Set(named).size).toBe(named.length);
        expect(named.length).toBeGreaterThan(1);
      }
    }
  });

  test("parts are ordered by their place in the menu and cut into runs of one sort", () => {
    const at: Record<string, { sort: string; at: number }> = { a: { sort: "X", at: 2 }, b: { sort: "Y", at: 0 }, c: { sort: "X", at: 1 } };
    const part = (id: string) => ({ entry: { path: `/g/${id}/` } });
    const runs = sortRuns("/g/", ["a", "b", "c", "d"].map(part), (_, level) => at[level]);
    expect(runs.map((run) => [run.name, run.parts.map((p) => p.entry.path)])).toEqual([
      ["Y", ["/g/b/"]],
      ["X", ["/g/c/", "/g/a/"]],
      [undefined, ["/g/d/"]],
    ]);
    // A game without sorts stays one run in its own order.
    expect(sortRuns("/g/", [part("a"), part("b")], () => undefined)).toEqual([{ parts: [part("a"), part("b")] }]);
  });

  test("the sheet shows its parts in those runs", () => {
    const sheet = read("src/components/SearchSheet.tsx");
    expect(sheet).toContain("sortRuns(game, pictured, sortOf)");
    expect(sheet).toContain('className="search-map-sort-name"');
  });
});
