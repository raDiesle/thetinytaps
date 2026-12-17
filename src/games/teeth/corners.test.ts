import { expect, test } from "bun:test";
import { FLAT_CORNER, roundedPath } from "./mouth";

/** The corners a path rounds off (its curves) and how many it has in all. */
const corners = (d: string) => ({ round: d.match(/Q/g)?.length ?? 0, all: d.match(/[ML]/g)?.length ?? 0 });

test("a real corner of a tooth's face is rounded off", () => {
  const square = [
    { x: 0, y: 0 },
    { x: 40, y: 0 },
    { x: 40, y: 40 },
    { x: 0, y: 40 },
  ];
  expect(corners(roundedPath(square, 3))).toEqual({ round: 4, all: 4 });
  expect(roundedPath(square, 3)).toStartWith("M0 3 Q0 0 3 0 L37 0 Q40 0 40 3 ");
});

test("a corner too flat to be seen rounded is written as one point, so a glide's frame writes and paints less", () => {
  // A gum's edge: a wide arc in short pieces. Rounded off, each corner would move by far less than a pixel.
  const arc = Array.from({ length: 34 }, (_, i) => ({ x: 100 * Math.cos((i / 34) * 2 * Math.PI), y: 100 * Math.sin((i / 34) * 2 * Math.PI) }));
  expect(corners(roundedPath(arc, 0.5))).toEqual({ round: 0, all: 34 });
  // A tenth of a picture unit is what the paths are written to: never leave out more than that.
  expect(FLAT_CORNER).toBeLessThanOrEqual(0.1);
});
