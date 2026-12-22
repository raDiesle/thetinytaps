import { useEffect, useState } from "react";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { PROD } from "@/lib/buildInfo";
import { pick } from "@/lib/language";
import { type StoryBookPlan, storySize } from "@/lib/storyBook";

/*
 * What the shelf's menu (SearchSheet.tsx) shows on a game's stories beyond their names, as the game's own menu does
 * (user request, 22 December 2026: „Vorschaubilder … wie in den Menüs“, „die Anzahl der Bilder oder Seiten … wie bei
 * den eigentlichen Menüs“): a story's picture where the menu cuts (`vorschau/`) have none – a chapter book's story shows
 * its cover page, as on the book's choice –, and its size, as its slip or card says it („12 pictures · about 4 min“,
 * „10 pages“, a marble run's „30 s“). Read from each book's small `book.ts` and the Everyday Stories' catalog, never from a game's page, and
 * loaded only once the menu opens. A new chapter book, or a game whose cards tell a size, gets its line here
 * (`partFacts.test.ts`).
 */

/** A story's picture and size in its game's menu; either may be missing. */
export interface PartFact {
  picture?: string;
  size?: string;
}

/** A story's facts by its address, in a language; undefined where the game doesn't know the address. */
type Facts = (path: string, language: TargetLanguageId) => PartFact | undefined;

/** A chapter book's stories by their addresses: each its cover page's picture and its pictures and minutes (`storySize`). */
function bookFacts(book: StoryBookPlan): Facts {
  const stories = new Map(book.lines.flat().map((story) => [story.href, story]));
  return (path, language) => {
    const story = stories.get(path);
    return story && { picture: story.pictureOf(story.cover), size: storySize(book, story, language) };
  };
}

/** Where each game's facts come from, by the game's address. */
export const FACTS: Record<string, () => Promise<Facts>> = {
  "/abstillen/": () => import("@/games/milkchain/book").then(({ BOOK }) => bookFacts(BOOK)),
  "/flaeschchen/": () => import("@/games/bottlestory/book").then(({ BOOK }) => bookFacts(BOOK)),
  "/schnullerfee/": () => import("@/games/pacifierstory/book").then(({ BOOK }) => bookFacts(BOOK)),
  "/kita/": () => import("@/games/kitastory/book").then(({ BOOK }) => bookFacts(BOOK)),
  "/haare-waschen/": () => import("@/games/hairstory/book").then(({ BOOK }) => bookFacts(BOOK)),
  "/grosses-bett/": () => import("@/games/bedstory/book").then(({ BOOK }) => bookFacts(BOOK)),
  // The song's card shows its first picture as on the game's own card (`modeCards.tsx`), the reading's the next one, so
  // the two differ; the poster's is drawn there, so it keeps the game's picture.
  "/mutmach-saetze/": () =>
    Promise.all([import("@/games/encourage/poster"), import("@/games/encourage/content")]).then(([{ PICTURES }, { SENTENCES }]) => (path) => {
      const id = path === "/mutmach-saetze/lied/" ? "love" : path === "/mutmach-saetze/vorlesen/" ? SENTENCES[1].id : undefined;
      return id ? { picture: PICTURES.get(id) } : undefined;
    }),
  // How long each level runs after the tap, as its card says it.
  "/kettenreaktion/": () =>
    Promise.all([import("@/games/marbles/catalog"), import("@/games/marbles/content")]).then(([{ LEVELS }, { secondsLabel }]) => (path, language) => {
      const level = LEVELS.find((entry) => path === `/kettenreaktion/${entry.id}/`);
      return level && { size: pick(secondsLabel(level.seconds), language) };
    }),
  // Each story's pages as its card counts them („10 pages“), and for a story without a card of its own (read only from its
  // address, `unlisted`) its first page's picture.
  "/alltagsgeschichten/": () =>
    Promise.all([import("@/games/everyday/catalog"), import("@/games/everyday/names"), import("@/games/everyday/story")]).then(
      ([{ STORY_ENTRIES, pageIdsOf }, { pagesLabel }, { picturesOf }]) =>
        (path, language) => {
          const entry = STORY_ENTRIES.find((e) => path === `/alltagsgeschichten/${e.id}/`);
          if (!entry) return undefined;
          const pictureOf = picturesOf(entry.id);
          const pages = pageIdsOf(entry).filter((id) => !PROD || pictureOf(id));
          return { picture: entry.unlisted && pages[0] ? pictureOf(pages[0]) : undefined, size: pages.length ? pagesLabel(pages.length, language) : undefined };
        },
    ),
};

/** The facts loaded so far, by the game's address. */
const loaded = new Map<string, Facts>();

/** Every game's facts at once: for the tests, which read them outside React. */
export async function everyPartFact(): Promise<(game: string, path: string, language: TargetLanguageId) => PartFact | undefined> {
  const facts = new Map(await Promise.all(Object.keys(FACTS).map(async (game) => [game, await FACTS[game]()] as const)));
  return (game, path, language) => facts.get(game)?.(path, language);
}

/** A story's facts (`usePartFacts`), by its game's address and its own. */
export type FactOf = (game: string, path: string) => PartFact | undefined;

/**
 * The facts of every game that has them, loaded once as the menu opens: a function giving a story's, which knows more as
 * the books come in. Offline before a book was ever opened, its stories show their names alone.
 */
export function usePartFacts(language: TargetLanguageId): FactOf {
  const [, setCount] = useState(loaded.size);
  useEffect(() => {
    let live = true;
    for (const game of Object.keys(FACTS).filter((game) => !loaded.has(game)))
      FACTS[game]()
        .then((facts) => {
          loaded.set(game, facts);
          if (live) setCount(loaded.size);
        })
        .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return (game, path) => loaded.get(game)?.(path, language);
}
