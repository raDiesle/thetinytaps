// A look at a marble run's parts without playing it: with SHEET=<level> this draws the world's spots' parts (each in a
// spot going right and one going left, at rest and just hit) and its stations on their piece of the wall, the way through
// them dotted with things on it, as PNGs into SHEET_OUT. Only on demand, e.g.
//   SHEET=snowtrack SHEET_OUT=/tmp/sheets bun test src/games/marbles/sheet.scan.test.tsx
// SHEET_AGE (seconds after a hit, 0.15) picks the moment that is drawn beside the resting one.

import { expect, test } from "bun:test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { BALL_R, type Pt } from "./path";
import { Spot, SpotBoard } from "./spotParts";
import { buildRoutes, PLACE_NAMES, PLACES, pointAt, type Route, SLOTS, slotBoard, toRoute } from "./track";
import { TrackRail } from "./trackLook";
import { inset, RollerBody, StationArt, Wall } from "./trackParts";
import { SETTLED_S } from "./trackPieces";
import { TrackLook } from "./trackTheme";
import { WORLDS } from "./worlds";

const { SHEET, SHEET_OUT = "/tmp/sheets", SHEET_AGE = "0.15" } = process.env;
const noTap = () => undefined;

/** Dots along a way, and a thing on it every `every` units. */
function Way({ route, every }: { route: Route; every: number }) {
  const at: Pt[] = [];
  for (let s = 0; s <= route.total; s += every) at.push(pointAt(route, s).pt);
  return (
    <g opacity="0.75">
      <path d={route.pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ")} fill="none" stroke="#d000ff" strokeWidth="3" strokeDasharray="3 9" />
      {at.map((p, i) => (
        <RollerBody key={i} kind="marble" color="#3a86ff" x={p.x} y={p.y} spin={p.x / BALL_R} />
      ))}
    </g>
  );
}

test.skipIf(!SHEET)(
  "draws the parts and stations of SHEET as pictures",
  async () => {
    const world = WORLDS.find((w) => w.level === SHEET);
    expect(world, `no marble run „${SHEET}“`).toBeDefined();
    if (!world) return;
    mkdirSync(SHEET_OUT, { recursive: true });
    const routes = buildRoutes(world);
    const hit = Number(SHEET_AGE);
    const draw = async (name: string, box: { x: number; y: number; w: number; h: number }, px: number, art: ReactNode) => {
      const svg = renderToStaticMarkup(
        <svg xmlns="http://www.w3.org/2000/svg" viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} width={px} height={Math.round((px * box.h) / box.w)}>
          <TrackLook.Provider value={world}>{art}</TrackLook.Provider>
        </svg>,
      );
      await sharp(Buffer.from(svg))
        .png()
        .toFile(join(SHEET_OUT, `${name}.png`));
    };

    for (const { id, steps = 1 } of world.pieces) {
      // Right and left, at rest and just hit, side by side: the same part four times, each on its own copy of the wall.
      const tiles = [0, 2].flatMap((i) => [SETTLED_S, hit].map((age) => ({ i, age })));
      const size = { w: 400, h: 420 };
      await draw(
        `spot-${id}`,
        { x: 0, y: 0, w: size.w * 4, h: size.h },
        1600,
        tiles.map(({ i, age }, n) => {
          const slot = SLOTS[i];
          const b = slotBoard(slot);
          const props = { slot, piece: id, age: SETTLED_S, ages: Array.from({ length: steps }, () => age), angle: age === hit ? 0.5 : 0 };
          return (
            <svg key={n} x={n * size.w} y="0" width={size.w} height={size.h} viewBox={`${b.x + b.w / 2 - size.w / 2} ${b.y - 100} ${size.w} ${size.h}`}>
              <world.Backdrop />
              <SpotBoard slot={slot} />
              <Spot layer="back" {...props} />
              <Way route={routes.pieces[i][id]} every={70} />
              <Spot layer="front" {...props} />
            </svg>
          );
        }),
      );
    }

    for (const place of PLACE_NAMES) {
      const station = world.stations?.[place];
      if (!station) continue;
      const { room } = PLACES[place];
      const x = Math.min(...room.map((b) => b.x)) - 30;
      const y = Math.min(...room.map((b) => b.y)) - 30;
      const box = { x, y, w: Math.max(...room.map((b) => b.x + b.w)) + 30 - x, h: Math.max(...room.map((b) => b.y + b.h)) + 30 - y };
      for (const [name, age] of [
        ["rest", SETTLED_S],
        ["hit", hit],
      ] as const) {
        const ages = Array.from({ length: station.cues }, () => age);
        await draw(
          `station-${place}-${name}`,
          box,
          1200,
          <>
            <world.Backdrop />
            {/* The room the station may use, and the spots next to it */}
            {room.map((b, i) => (
              <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} fill="none" stroke="#d000ff" strokeDasharray="8 8" strokeWidth="2" />
            ))}
            {SLOTS.map((slot, i) => (
              <SpotBoard key={i} slot={slot} />
            ))}
            {routes.turns.map((turn, i) => (
              <Wall key={i} turn={turn} index={i} age={SETTLED_S} />
            ))}
            {station.rails.map((row, i) => (
              <TrackRail key={i} a={inset(row.from, row, 10)} b={row.to} />
            ))}
            <StationArt place={place} layer="back" ages={ages} onTap={noTap} />
            <Way route={toRoute(station.parts)} every={90} />
            <StationArt place={place} layer="front" ages={ages} onTap={noTap} />
          </>,
        );
      }
    }
  },
  120_000,
);
