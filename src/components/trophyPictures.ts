import { bookIdOf, CATEGORIES } from "@/content/games";
import type { Figure } from "@/lib/common";
import { forFigure } from "@/lib/figurePictures";
import type { TrophyWon } from "@/lib/trophies";
import adventure from "../games/adventure/vorschau/*.webp?glob";
import elevator from "../games/elevator/vorschau/*.webp?glob";
import elevatorGirl from "../games/elevator/vorschau-maedchen/*.webp?glob";
import everyday from "../games/everyday/vorschau/*.webp?glob";
import feelings from "../games/feelings/vorschau/*.webp?glob";
import marbles from "../games/marbles/vorschau/*.webp?glob";
import scenes from "../games/scenes/vorschau/*.webp?glob";
import timer from "../games/timer/vorschau/*.webp?glob";
import shelfPictures from "./bilder/*.webp?glob";
import books from "./vorschau/*.webp?glob";
import booksGirl from "./vorschau-maedchen/*.webp?glob";

/*
 * The picture in a trophy's medallion (Trophy.tsx): the level's own cut from its game's menu card where there is one,
 * else the game's line in its book's table of contents, else the little picture on its spine on the shelf. Still
 * pictures the menus have anyway – so each trophy shows what was played, until each gets a picture of its own.
 */

/** The cuts of each game's levels (`<level id>.webp` in its `vorschau/` folder), by the game's address. */
const LEVELS: Record<string, Record<string, string>> = {
  "/bilder/": scenes,
  "/kettenreaktion/": marbles,
  "/kleine-abenteuer/": elevator,
  "/abenteuer/": adventure,
  "/gefuehle/": feelings,
  "/wie-gehts-dir/": feelings,
  "/alltagsgeschichten/": everyday,
  // The Timer draws its cards live; these are cut from them for the shelf's menu and the trophies (`ART_MENUS`).
  "/timer/": timer,
};

/** The girl's versions of those cuts, where the game draws the child (`vorschau-maedchen/`, `forFigure`). */
const GIRL_LEVELS: Record<string, Record<string, string>> = {
  "/kleine-abenteuer/": elevatorGirl,
};

/** The picture for the trophy of `level` in the game at `game`, if any, showing the child as `figure`. */
export function trophyPicture(game: string, level: string, figure: Figure = "boy"): string | undefined {
  const id = bookIdOf(game);
  const levels = forFigure(figure, LEVELS[game] ?? {}, GIRL_LEVELS[game] ?? {});
  return (
    (level ? levels[`${level}.webp`] : undefined) ??
    forFigure(figure, books, booksGirl)[`${id}.webp`] ??
    (figure === "girl" ? shelfPictures[`spine-${id}-maedchen.webp`] : undefined) ??
    shelfPictures[`spine-${id}.webp`]
  );
}

/**
 * The picture of a page of the home menu, for the search's results (SiteSearch.tsx): a level's own cut where it has one
 * (`/bilder/zoo/`, `/kleine-abenteuer/feuerwehr/`), a book's cover for its table of contents (`/spiele/<id>/`), a toy's
 * poster on the shelf (`/drauflos/`), else the game's or its volume's line or spine as on its trophy, else the one of
 * the address above it (`/kita/tagesmutter/kurz/` → `/kita/tagesmutter/` → `/kita/`).
 */
export function pagePicture(path: string, figure: Figure = "boy"): string | undefined {
  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "spiele") return shelfPictures[`cover-${parts[1]}.webp`];
  for (let n = parts.length; n > 0; n--) {
    const at = `/${parts.slice(0, n).join("/")}/`;
    const parent = n > 1 ? `/${parts.slice(0, n - 1).join("/")}/` : undefined;
    const levels = parent ? forFigure(figure, LEVELS[parent] ?? {}, GIRL_LEVELS[parent] ?? {}) : {};
    const picture = levels[`${parts[n - 1]}.webp`] ?? trophyPicture(at, "", figure) ?? shelfPictures[`plakat-${bookIdOf(at)}.webp`];
    if (picture) return picture;
  }
  // An address of its own that a game also answers to (`Game.also`: „Sleep Tight“'s `/letztes-licht/`) shows the game's.
  const owner = CATEGORIES.flatMap((category) => category.games).find((game) => game.also?.includes(path));
  return owner ? pagePicture(owner.href, figure) : undefined;
}

/**
 * A trophy for every level that has a picture, and one for every other finished game: what the shelf shows on
 * `/pokale/?alle`, so grown-ups can look at all of them without playing (the link on /management/). Never stored.
 * „Wie geht's dir?“ borrows Gefühle's pictures, so it gets its one trophy only.
 */
export function everyTrophy(): TrophyWon[] {
  // A toy on the shelf (`Category.toy`) has no end, so no trophy.
  return CATEGORIES.filter((category) => !category.toy)
    .flatMap((category) => category.games)
    .filter((game) => !game.unfinished)
    .flatMap((game) => {
      const levels = game.href === "/wie-gehts-dir/" ? [] : Object.keys(LEVELS[game.href] ?? {}).map((file) => file.replace(/\.webp$/, ""));
      // Some won more than once, so the test view shows the count on their foot too.
      return (levels.length ? levels : [""]).map((level, i) => ({ game: game.href, level, at: i, wins: (i % 3) + 1 }));
    });
}
