import { bookIdOf, CATEGORIES } from "@/content/games";
import type { Figure } from "@/lib/common";
import { forFigure } from "@/lib/figurePictures";
import type { TrophyWon } from "@/lib/trophies";
import adventure from "../games/adventure/vorschau/*.webp?glob";
import elevator from "../games/elevator/vorschau/*.webp?glob";
import elevatorGirl from "../games/elevator/vorschau-maedchen/*.webp?glob";
import feelings from "../games/feelings/vorschau/*.webp?glob";
import marbles from "../games/marbles/vorschau/*.webp?glob";
import scenes from "../games/scenes/vorschau/*.webp?glob";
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
