import { isUnfinished, type ShelfEntry, shelfEntryOf } from "@/content/games";
import { LEVEL_IDS, levelPaths } from "@/content/levelPages";
import { PUBLISHED_PATHS } from "@/content/seo";
import { readStored, writeStored } from "@/lib/storage";

/*
 * What came new since the last version this device ran, by book on the shelf (user request, 9 December 2026: „wenn man
 * offline Funktion benutzt hat, kommt eine Meldung, wenn es was Neues gibt und in welcher Kategorie“). Read from what a
 * visitor may open – the published pages (`PUBLISHED_PATHS`: books, games, stories, pictures) and the levels with
 * addresses (`LEVEL_IDS`) – so nothing has to be kept up by hand: a new story, game or level is new by being there.
 * Not by the files that changed: Bun names a chunk by its content, imports included, so a change to shared code renames
 * the chunks of nearly every book, and every update would have looked new everywhere.
 */

/** Where the addresses seen last are kept on the device. */
export const SEEN_KEY = "tinytaps.seen-pages.v1";

/** Every address a visitor may open now, but the home page: published pages and the levels of finished games. */
export function openablePaths(): string[] {
  const levels = Object.keys(LEVEL_IDS)
    .filter((game) => !isUnfinished(game))
    .flatMap(levelPaths);
  return [...new Set([...PUBLISHED_PATHS.filter((path) => path !== "/"), ...levels])].sort();
}

/** One book with something new: the book and how many of its pages, stories or levels are new. */
export interface NewInBook {
  book: ShelfEntry;
  count: number;
}

/**
 * The books holding addresses of `now` that are not in `seen`, in the shelf's order of `now`; addresses in no book (a
 * grown-ups' page) are left out. A book itself new counts its own page too.
 */
export function newSince(seen: readonly string[], now: readonly string[]): NewInBook[] {
  const before = new Set(seen);
  const books = new Map<string, NewInBook>();
  for (const path of now) {
    if (before.has(path)) continue;
    const book = shelfEntryOf(path);
    if (!book) continue;
    const entry = books.get(book.id) ?? { book, count: 0 };
    entry.count++;
    books.set(book.id, entry);
  }
  return [...books.values()];
}

/** The addresses seen last on this device, or null before the first look (then nothing is new). */
export const seenPaths = () => readStored<string[] | null>(SEEN_KEY, null);

/** Remembers `paths` as seen, so they are no longer new. */
export const markSeen = (paths: readonly string[]) => writeStored(SEEN_KEY, paths);
