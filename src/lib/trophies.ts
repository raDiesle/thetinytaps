import { CATEGORIES, type Game } from "@/content/games";
import { LEVEL_IDS } from "@/content/levelPages";
import { levelHref } from "@/lib/levelAddress";
import { createStore, useStore } from "@/lib/store";

/*
 * The trophies a child collects (user decision, November 2026): every level or story played to its end (`GameEnd`)
 * gives a trophy of its own, made for that game and level (Trophy.tsx), and the trophies won stand in the trophy room
 * next to the bookshelf (TrophyMuseum). Played to its end again, the same trophy counts how often (user request,
 * November 2026): the number stands on its foot's plate. Kept in this browser only, like the settings; nothing is sent
 * anywhere.
 */

/**
 * A trophy won: the game's address, the level's id within it ("" where the game has one level only), when it was first
 * won, and how often it was won.
 */
export interface TrophyWon {
  game: string;
  level: string;
  at: number;
  wins: number;
}

const KEY = "tinytaps.trophies.v1";

function read(): TrophyWon[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as { won?: TrophyWon[] }).won : undefined;
    if (!Array.isArray(list)) return [];
    // Trophies kept before they were counted were won once.
    return list
      .filter((t) => typeof t?.game === "string" && typeof t.level === "string")
      .map((t) => ({ ...t, wins: typeof t.wins === "number" && t.wins > 0 ? t.wins : 1 }));
  } catch {
    return [];
  }
}

/** The trophies won, read from storage the first time they are asked for. */
const won = createStore(read);
const current = won.get;

/** One trophy per game and level: the key both are stored and drawn by. */
export const trophyKey = (game: string, level: string) => `${game}#${level}`;

/** Whether the trophy of `game` and `level` was won before. */
export const hasTrophy = (game: string, level: string) => current().some((t) => t.game === game && t.level === level);

/** How often the trophy of `game` and `level` was won: 0 before the first time. */
export const trophyWins = (game: string, level: string) => current().find((t) => t.game === game && t.level === level)?.wins ?? 0;

/**
 * A trophy given before its level's end (Kettenreaktion: one ball in the goal, `early`), which the end then shows
 * without counting it a second time.
 */
let claimed: string | undefined;

/**
 * Gives the trophy of `game` and `level`, or counts one more win of it: each time a level is played to its end, once
 * (`early` where a game gives it before the end, which then doesn't count again). Returns whether it is new.
 */
export function awardTrophy(game: string, level: string, now = Date.now(), { early = false } = {}): boolean {
  const key = trophyKey(game, level);
  if (!early && claimed === key) {
    claimed = undefined;
    return false;
  }
  claimed = early ? key : undefined;
  const before = current().find((t) => t.game === game && t.level === level);
  const next = before ? current().map((t) => (t === before ? { ...t, wins: t.wins + 1 } : t)) : [...current(), { game, level, at: now, wins: 1 }];
  try {
    localStorage.setItem(KEY, JSON.stringify({ won: next }));
  } catch {
    // Storage full or disabled: the trophy still stands on the shelf for this visit.
  }
  won.set(next);
  return !before;
}

/** The trophies won, in the order they were won. */
export function useTrophies(): TrophyWon[] {
  return useStore(won);
}

/** Every game on the shelf or in a book, with the addresses of its parts. */
const GAMES: Game[] = CATEGORIES.flatMap((category) => category.games);

/**
 * The game an address belongs to: the one whose address it starts with, the longest where several do – its own address,
 * or one of its others (`Game.also`: a story of the book „Schlafen“ standing at an address of its own, `/letztes-licht/`).
 */
export function gameOfPath(pathname: string): Game | undefined {
  return GAMES.flatMap((game) => [game.href, ...(game.also ?? [])].map((href) => ({ game, href })))
    .filter(({ href }) => pathname.startsWith(href))
    .sort((a, b) => b.href.length - a.href.length)[0]?.game;
}

/** The game a trophy was won in, by its stored address. */
export const gameOf = (href: string) => GAMES.find((game) => game.href === href);

/**
 * Where a trophy's play sign in the trophy room leads (user request, November 2026): its level's own address where the
 * level has one (`LEVEL_IDS`, and Lebendige Bilder's pictures at `/bilder/<id>/`), else the game's own address – a story
 * or a round without an address of its own opens its game. Undefined for a game no longer on the shelf.
 */
export function trophyHref(game: string, level: string): string | undefined {
  if (!gameOf(game)) return undefined;
  const addressed = game === "/bilder/" || LEVEL_IDS[game]?.includes(level);
  return level && addressed ? levelHref(game, level) : game;
}

/** Where a game stands among all games: trophies are shown in the shelf's order of the games. */
export const gameOrder = (href: string) => GAMES.findIndex((game) => game.href === href);

/** Forgets every trophy: only for tests. */
export function resetTrophiesForTest(list: TrophyWon[] = []) {
  claimed = undefined;
  won.set(list);
}
