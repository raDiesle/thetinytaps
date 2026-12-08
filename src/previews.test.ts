import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { isTest, read, sourceFiles } from "@/testSources";
import { bookIdOf, CATEGORIES, hasPage, listedGames } from "@/content/games";
import sharp from "sharp";
import { PREVIEW_SIZE } from "@/components/GameCard";
import { SCENE_ENTRIES } from "@/games/scenes/catalog";
import { COMMON_SETTINGS_KEY } from "@/lib/common";

// The menus show a framed 3 : 2 cut of each game instead of its emoji (user request and feedback, November 2026), made by
// `bun run previews` (tools/previews.ts) as small still pictures: these checks keep every menu's pictures there and
// light, so a phone shows a menu without drawing a single game.

const ROOT = join(import.meta.dir, "..");
const TOOL = read(join(ROOT, "tools/previews.ts"));

/** Every source file below `dir`. */
const sources = (dir: string): string[] =>
  sourceFiles(dir)
    .filter((file) => /\.tsx?$/.test(file) && !isTest(file))
    .map((file) => join(dir, file));

/** The `vorschau/` folders the app imports (and the girl's `vorschau-maedchen/`), relative to the repo (not the wildcard folders of the page of all pictures). */
const folders = sources(join(ROOT, "src")).flatMap((file) =>
  [...read(file).matchAll(/from "([^"*]*vorschau(?:-maedchen)?)\/\*\.webp\?glob"/g)].map(([, path]) =>
    join(file.slice(ROOT.length + 1, file.lastIndexOf("/")), path),
  ),
);

/** The pictures in a menu's folder; none while a game's pictures are still waiting in the queue (its folder comes with them). */
const picturesIn = (folder: string) => (existsSync(join(ROOT, folder)) ? readdirSync(join(ROOT, folder)) : []);

/** Games under another (`Game.under`) whose hub draws their cards live, so no menu picture is made for them. */
const DRAWS_ITS_CARDS = ["/mutmach-saetze/"];

describe("menu pictures", () => {
  test("a game standing as a card under another (`Game.under`) is pictured as a line all the same, for that card", () => {
    for (const category of CATEGORIES) {
      // Mutmach-Sätze stands under „Sprüche & Karten“, whose page draws its two cards itself (`EncourageChoices`,
      // the poster small and a song's picture), never from a menu picture.
      const under = category.games.filter((game) => game.under && !DRAWS_ITS_CARDS.includes(game.href));
      if (under.length === 0) continue;
      const listed = TOOL.match(new RegExp(`\\b${category.id}: \\[([^\\]]*)\\]`))?.[1] ?? "";
      for (const game of under) {
        expect(listed, `${game.href} in UNDER of tools/previews.ts`).toContain(`"${game.href}"`);
        expect(existsSync(join(ROOT, "src/components/vorschau", `${bookIdOf(game.href)}.webp`)), game.href).toBe(true);
      }
    }
  });

  test("each book's table of contents has a picture for every game", () => {
    for (const category of CATEGORIES.filter(hasPage)) {
      // A game still being built whose pictures all wait in the queue keeps its emoji there until they are made (its
      // queue entries' `after` runs `bun run previews` then; Geschichten aus dem Alltag, December 2026).
      for (const game of listedGames(category).filter((game) => !game.unfinished))
        expect(existsSync(join(ROOT, "src/components/vorschau", `${bookIdOf(game.href)}.webp`)), game.href).toBe(true);
    }
  });

  test("each picture of Lebendige Bilder has its card's picture", () => {
    for (const scene of SCENE_ENTRIES) expect(existsSync(join(ROOT, "src/games/scenes/vorschau", `${scene.id}.webp`)), scene.id).toBe(true);
  });

  test("a folder of files is imported by a path relative to its importer", () => {
    // tools/appPlugin.ts resolves a `?glob` next to the importing file only: "@/…" found no files and gave an empty
    // list without an error, so Lebendige Bilder's menu kept its emojis.
    for (const file of sources(join(ROOT, "src"))) expect(read(file), file).not.toMatch(/from "@\/[^"]*\?glob"/);
  });

  test("bun run previews knows every folder the menus show", () => {
    expect(folders.length).toBeGreaterThan(5);
    for (const folder of new Set(folders)) expect(TOOL.includes(`"${folder}"`), folder).toBe(true);
  });

  test("a girl's picture stands for a boy's of the same name, in a game that draws the child", () => {
    // `useFigurePictures` lays the girl's over the boy's by name: one without its boy's would show for the girl alone,
    // and a folder of girl's pictures where nothing draws the child would be a Gemini picture made twice.
    const girls = [...new Set(folders)].filter((folder) => folder.endsWith("vorschau-maedchen"));
    expect(girls.length).toBeGreaterThan(0);
    for (const folder of girls) {
      const boy = folder.replace(/-maedchen$/, "");
      for (const name of readdirSync(join(ROOT, folder))) expect(existsSync(join(ROOT, boy, name)), `${folder}/${name}`).toBe(true);
    }
    expect(TOOL).toContain(`localStorage.setItem("${COMMON_SETTINGS_KEY}"`);
  });

  test("every picture is 3 : 2 at the size the menus show, so it fills a card without stretching", async () => {
    // A round cut in a square showed too little of the game (user feedback, November 2026); old squares left in a
    // folder would be cropped by the card.
    expect(TOOL).toContain(`const SIZE = { width: ${PREVIEW_SIZE.width}, height: ${PREVIEW_SIZE.height} }`);
    for (const folder of new Set(folders)) {
      for (const name of picturesIn(folder)) {
        const { width, height } = await sharp(join(ROOT, folder, name)).metadata();
        expect({ width, height }, `${folder}/${name}`).toEqual({ ...PREVIEW_SIZE });
      }
    }
  });

  test("every toy on the shelf has its poster picture, made by bun run previews", () => {
    // The poster on the shelf shows a picture from its game (user request, 24 November 2026).
    const toys = CATEGORIES.filter((category) => category.toy);
    expect(toys.length).toBeGreaterThan(0);
    for (const toy of toys) {
      const file = `src/components/bilder/plakat-${toy.id}.webp`;
      expect(existsSync(join(ROOT, file)), file).toBe(true);
      expect(TOOL.includes(`"${file}"`), file).toBe(true);
      expect(statSync(join(ROOT, file)).size, file).toBeLessThan(60_000);
    }
  });

  test("the pictures are small: a menu of twenty cards stays light on a phone", () => {
    for (const folder of new Set(folders)) {
      for (const name of picturesIn(folder)) {
        expect(name, folder).toMatch(/\.webp$/);
        expect(statSync(join(ROOT, folder, name)).size, `${folder}/${name}`).toBeLessThan(24_000);
      }
    }
  });
});
