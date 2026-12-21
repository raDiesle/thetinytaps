// How long each part of a marble run still moves after a hit: the run holds its age at `SETTLED_S` from then on, so React
// skips it (`still`) instead of drawing it again in every frame for eight seconds though it stands still after two – with
// a world's own parts and stations, each a drawing of its own, that kept an old phone's main thread a tenth busier
// (perf, 16 December 2026). Measured, never guessed: `settles.test.tsx` draws every part at every age, fails on one that
// is missing or still moves after its time, and prints this table anew with
//   SETTLES=1 bun test src/games/marbles/settles.test.tsx

import type { MarbleLevel } from "./settings";
import type { Place } from "./track";
import { SETTLED_S } from "./trackPieces";

/** One part of a world: a spot's part by its id, the station at a place, or the stretch down the lower wall. */
export type SettleKey = `spot:${string}` | `at:${Place}` | "stretch";

/** Seconds after which nothing of a part moves any more, one for each of its steps or cues. */
export const SETTLES: Partial<Record<MarbleLevel, Record<string, readonly number[]>>> = {
  track: {
    "spot:bell": [2.6],
    "spot:pipes": [1.2, 1.2, 1.2, 1.2],
    "spot:clock": [1.1, 1.5],
    "spot:dominoes": [2.2, 2.2, 2.2, 2.2, 2.2, 2.2],
    "spot:chick": [1.7],
    "spot:trampoline": [1.1],
    "spot:funnel": [1],
    "spot:wheel": [0.2],
    stretch: [1.5, 1.5, 1.5, 1.5, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 1.7, 1.7, 1.7, 1.7, 1.7, 1.7],
  },
  colortrack: {
    "spot:paintpots": [1.2, 1.2, 1.2],
    "spot:pinwheel": [0.2],
    "spot:umbrella": [2.9],
    "spot:painttube": [0.7, 1.2],
    "spot:crayons": [1.3, 1.3, 1.3, 1.3, 1.3],
    "spot:canvas": [7.8, 0.2],
    "at:swing": [7.8, 0.2],
    "at:left": [1.8, 1.8, 1.8, 1.8, 1.8],
    "at:round": [1.9, 1.9, 1.9, 1.9, 1.9, 1.9],
    "at:hops": [2.2, 2.2, 2.2, 2.2],
    "at:hang": [7.8, 7.8, 7.8, 7.8, 7.8, 7.8],
    stretch: [1.7, 1.7, 1.7, 1.7, 1.7, 1.7, 2.1],
  },
  snowtrack: {
    "spot:floes": [2.8, 2.8, 2.8],
    "spot:igloo": [2.6, 1.6],
    "spot:seal": [3.3],
    "spot:sledge": [2.7, 1.6],
    "spot:drift": [1.5, 1.5, 1.5, 1.2],
    "spot:snowflake": [1.5],
    "at:swing": [3.1, 3.1],
    "at:left": [2.2, 2.2, 1.8, 1.2],
    "at:round": [4.3, 4.3, 4.3],
    "at:hops": [2.6, 2.6, 2.6, 2.6],
    "at:hang": [2.2, 2.2, 2.2, 2.2, 2.4, 1.3],
    stretch: [1, 1, 8, 1, 1, 1],
  },
  spacetrack: {
    "spot:ufo": [8, 3.1],
    "spot:aliens": [1.8, 1.8],
    "spot:moon": [8, 1.9, 1.9],
    "spot:rocket": [8, 1.5],
    "spot:rings": [1.1, 1.1, 1.1],
    "spot:station": [0.2],
    "at:swing": [4.2, 7.9],
    "at:left": [3.5, 3.5, 3.5, 3.5, 3.9],
    "at:round": [4.6, 0.7, 0.7, 0.7],
    "at:hops": [4.2, 4.2, 4.2, 4.2],
    "at:hang": [1.9, 1.9, 1.9, 1.9, 3.7],
    stretch: [1.9, 1.9, 6.2, 6.2],
  },
  slidetrack: {
    "spot:whale": [1.8, 1.5],
    "spot:lilies": [2.4, 2.2, 2.2],
    "spot:bucket": [1.2, 3.6],
    "spot:tube": [1.3, 1.3, 1.3, 1.3, 1.3],
    "spot:octopus": [1.6, 1.3, 1.6],
    "spot:puffer": [2.9],
    "at:swing": [4.9, 3.7],
    "at:left": [2.8, 2.8, 2, 2.9, 3.1],
    "at:round": [3.3, 2.2, 0.9],
    "at:hops": [1.8, 1.8, 1.8, 1.8],
    "at:hang": [1.1, 1.5, 3.5, 3.5, 3.5, 0.5],
    stretch: [0.8, 0.8, 0.8, 0.8, 1.7, 8, 0.2, 0.8, 0.8, 0.8],
  },
  sitetrack: {
    "spot:digger": [1.2, 1.6],
    "spot:gears": [0.2, 0.2],
    "spot:magnet": [8, 1.5, 0.2],
    "spot:tyres": [1.2, 1.2, 1.2],
    "spot:lorry": [1, 1.6],
    "spot:lift": [8, 0.2, 0.2, 1.5],
    "at:swing": [4.9],
    "at:left": [1.6, 1.6, 1.6, 1.6, 1.6, 1.9],
    "at:round": [1.2, 3.5, 0.2],
    "at:hops": [1.6, 1.6, 1.6, 1.6],
    "at:hang": [3.3, 3.3, 3.3, 3.3],
    stretch: [1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 6, 1.9, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5],
  },
};

/** `ages` with every step that is over held at `SETTLED_S`; a part without an entry moves for all of it. */
export function settledAges(level: MarbleLevel, key: SettleKey, ages: readonly number[]): number[] {
  const over = SETTLES[level]?.[key];
  return ages.map((age, i) => (age >= (over?.[i] ?? SETTLED_S) ? SETTLED_S : age));
}
