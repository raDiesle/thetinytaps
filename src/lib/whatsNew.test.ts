import { expect, test } from "bun:test";
import { isUnfinished, shelfEntryOf } from "@/content/games";
import { NO_INDEX_PATHS } from "@/content/seo";
import { newSince, openablePaths } from "@/lib/whatsNew";

test("what a visitor may open: no home page, nothing unfinished or for grown-ups only, each once", () => {
  const paths = openablePaths();
  expect(paths).not.toContain("/");
  expect(paths.length).toBe(new Set(paths).size);
  for (const path of paths) {
    expect(isUnfinished(path)).toBe(false);
    expect(NO_INDEX_PATHS).not.toContain(path);
  }
  // The levels of a game with addresses count too, and most addresses lie in a book on the shelf.
  expect(paths).toContain("/timer/sand/");
  expect(paths.filter((path) => shelfEntryOf(path)).length).toBeGreaterThan(paths.length * 0.8);
});

test("nothing is new when nothing came", () => {
  const paths = openablePaths();
  expect(newSince(paths, paths)).toEqual([]);
});

test("what came is counted by its book, and what lies in no book is left out", () => {
  const paths = openablePaths();
  const story = paths.find((path) => path.startsWith("/alltagsgeschichten/") && path !== "/alltagsgeschichten/");
  const level = "/timer/sand/";
  if (!story) throw new Error("no everyday story published");
  const seen = paths.filter((path) => path !== story && path !== level);
  const news = newSince(seen, [...paths, "/impressum/"]);
  expect(news.map(({ book, count }) => `${book.id} ${count}`)).toEqual([`${shelfEntryOf(story)?.id} 1`, `${shelfEntryOf(level)?.id} 1`]);
});
