import { useEffect, useState } from "react";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { pick } from "@/lib/language";

/*
 * The sorts a game's own menu groups its cards by (`GameMode.kind`: the Everyday Stories' „Fear“ or „On the go“, Kleine
 * Abenteuer's lift, walks and films), for the shelf's menu (SearchSheet.tsx), which shows a game's levels and stories in
 * the same groups as the game's menu (user request, 21 December 2026: „ähnlich wie in den jeweiligen Menüs, also auch
 * die Kategorien“). Read from each game's small catalog, never from the game itself, and loaded only once the menu opens.
 * A new game whose menu shows its cards in sorts gets its line here (`partSorts.test.ts`).
 */

/** A level's sort in its game's menu, by name in a language, and its place among the menu's cards. */
export interface PartSort {
  sort: string;
  at: number;
}

/** A level's sort in a language; undefined where the game's menu doesn't show that level. */
type Sorter = (level: string, language: TargetLanguageId) => PartSort | undefined;

/** Where each game's sorts come from, by the game's address. */
export const SORTERS: Record<string, () => Promise<Sorter>> = {
  "/alltagsgeschichten/": () =>
    import("@/games/everyday/names").then(({ STORY_SORTS, SORTS }) => {
      const ids = Object.keys(STORY_SORTS);
      return (level, language) => {
        const sort = STORY_SORTS[level];
        return sort ? { sort: pick(SORTS[sort], language), at: ids.indexOf(level) } : undefined;
      };
    }),
  "/kleine-abenteuer/": () =>
    import("@/games/elevator/catalog").then(({ CARDS, CARD_KINDS }) => (level, language) => {
      const at = CARDS.findIndex((card) => card.id === level);
      return at < 0 ? undefined : { sort: pick(CARD_KINDS[CARDS[at].kind], language), at };
    }),
  "/kettenreaktion/": () =>
    Promise.all([import("@/games/marbles/catalog"), import("@/games/marbles/content")]).then(([{ LEVELS }, { KIND_NAMES }]) => (level, language) => {
      const at = LEVELS.findIndex((entry) => entry.id === level);
      return at < 0 ? undefined : { sort: pick(KIND_NAMES[LEVELS[at].kind], language), at };
    }),
  "/timer/": () =>
    Promise.all([import("@/games/timer/content"), import("@/games/timer/groupNames"), import("@/games/timer/playersNames")]).then(
      ([{ PICTURES }, { TIMER_GROUPS }, { TURNS_GROUP }]) =>
        (level, language) => {
          const at = PICTURES.findIndex((picture) => picture.id === level);
          if (at < 0) return undefined;
          const group = PICTURES[at].group;
          return { sort: pick(group ? TIMER_GROUPS[group] : TURNS_GROUP, language), at };
        },
    ),
};

/** The sorters loaded so far, by the game's address. */
const loaded = new Map<string, Sorter>();

/** Every game's sorter at once: for the tests, which read them outside React. */
export async function everyPartSort(): Promise<(game: string, level: string, language: TargetLanguageId) => PartSort | undefined> {
  const sorters = new Map(await Promise.all(Object.keys(SORTERS).map(async (game) => [game, await SORTERS[game]()] as const)));
  return (game, level, language) => sorters.get(game)?.(level, language);
}

/**
 * The sorts of every game that has them, loaded once as the menu opens: a function giving a level's sort, which knows more
 * as the games' catalogs come in. Offline before a game was ever opened, its levels stand in one group.
 */
export function usePartSorts(language: TargetLanguageId): SortOf {
  const [, setCount] = useState(loaded.size);
  useEffect(() => {
    let live = true;
    for (const game of Object.keys(SORTERS).filter((game) => !loaded.has(game)))
      SORTERS[game]()
        .then((sorter) => {
          loaded.set(game, sorter);
          if (live) setCount(loaded.size);
        })
        .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return (game, level) => loaded.get(game)?.(level, language);
}

/** A level's sort in its game's menu (`usePartSorts`), by the game's address and the level's id. */
export type SortOf = (game: string, level: string) => PartSort | undefined;

/** The last part of an address, a level's id: "/kleine-abenteuer/feuerwehr/" → "feuerwehr". */
const levelOf = (path: string) => path.split("/").filter(Boolean).at(-1) ?? "";

/**
 * A game's parts in its menu's order, cut into runs of one sort each (`sortOf`): parts its menu knows come first, by
 * their place there; the rest keep their order after them, in a run without a name. A game without sorts is one run.
 */
export function sortRuns<T extends { entry: { path: string } }>(game: string, parts: T[], sortOf: SortOf): { name?: string; parts: T[] }[] {
  const sorted = parts.map((part, i) => ({ part, i, sort: sortOf(game, levelOf(part.entry.path)) }));
  if (!sorted.some((p) => p.sort)) return [{ parts }];
  sorted.sort((a, b) => (a.sort?.at ?? Number.MAX_SAFE_INTEGER) - (b.sort?.at ?? Number.MAX_SAFE_INTEGER) || a.i - b.i);
  const runs: { name?: string; parts: T[] }[] = [];
  for (const { part, sort } of sorted) {
    const last = runs.at(-1);
    if (last && last.name === sort?.sort) last.parts.push(part);
    else runs.push({ name: sort?.sort, parts: [part] });
  }
  return runs;
}
