// The table in `settles.ts` is true: from a part's time on it looks the same as long after, so holding it there never
// cuts a movement short, and every part of every world has its times.

import { expect, test } from "bun:test";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { type SettleKey, SETTLES } from "./settles";
import { Spot } from "./spotParts";
import { buildRoutes, PLACE_NAMES, SLOTS } from "./track";
import { StationArt, StretchArt } from "./trackParts";
import { SETTLED_S } from "./trackPieces";
import { TrackLook, type TrackTheme } from "./trackTheme";
import { WORLDS } from "./worlds";

const LAYERS = ["back", "front"] as const;
const noTap = () => undefined;
/** Seconds between two looks at a part: finer than any wobble's swing. */
const STEP = 0.1;

/** Every part of a world that is hit: its key, how many steps or cues it has, and how it is drawn at their ages. */
function partsOf(world: TrackTheme): { key: SettleKey; n: number; draw: (ages: number[]) => ReactNode }[] {
  const routes = buildRoutes(world);
  return [
    ...world.pieces.map(({ id, steps = 1 }) => ({
      key: `spot:${id}` as const,
      n: steps,
      draw: (ages: number[]) => LAYERS.map((layer) => <Spot key={layer} slot={SLOTS[0]} piece={id} age={SETTLED_S} ages={ages} angle={0} layer={layer} />),
    })),
    ...PLACE_NAMES.filter((place) => world.stations?.[place]).map((place) => ({
      key: `at:${place}` as const,
      n: routes.stations[place].cues,
      draw: (ages: number[]) => LAYERS.map((layer) => <StationArt key={layer} place={place} layer={layer} ages={ages} onTap={noTap} />),
    })),
    {
      key: "stretch" as const,
      n: world.stretch.cues,
      draw: (ages: number[]) => LAYERS.map((layer) => <StretchArt key={layer} layer={layer} ages={ages} onTap={noTap} />),
    },
  ];
}

/** The last moment at which a part, hit at its step `i` alone, still looks different from long after. */
function lastMove(world: TrackTheme, n: number, i: number, draw: (ages: number[]) => ReactNode): number {
  const at = (age: number) =>
    renderToStaticMarkup(
      <svg>
        <TrackLook.Provider value={world}>{draw(Array.from({ length: n }, (_, k) => (k === i ? age : SETTLED_S)))}</TrackLook.Provider>
      </svg>,
    );
  const over = at(SETTLED_S);
  for (let k = Math.round(SETTLED_S / STEP) - 1; k >= 0; k--) if (at(k * STEP) !== over) return k * STEP;
  return 0;
}

const table: string[] = [];
for (const world of WORLDS) {
  test(`${world.level}: every part is held still only once it stands still`, () => {
    const lines: string[] = [];
    for (const { key, n, draw } of partsOf(world)) {
      const moves = Array.from({ length: n }, (_, i) => lastMove(world, n, i, draw));
      lines.push(`"${key}": [${moves.map((s) => Math.min(SETTLED_S, Math.round((s + 2 * STEP) * 10) / 10)).join(", ")}],`);
      if (process.env.SETTLES) continue;
      const over = SETTLES[world.level]?.[key];
      expect(over?.length, `${key} has no times: SETTLES=1 bun test src/games/marbles/settles.test.tsx`).toBe(n);
      moves.forEach((s, i) => {
        expect(over?.[i] ?? 0, `${key}, step ${i} still moves`).toBeGreaterThan(s);
      });
    }
    table.push(`${world.level}: {\n${lines.join("\n")}\n},`);
    if (process.env.SETTLES && table.length === WORLDS.length) console.log(`@@\n${table.join("\n")}\n@@`);
  });
}
