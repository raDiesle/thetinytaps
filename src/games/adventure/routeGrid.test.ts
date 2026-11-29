import { describe, expect, test } from "bun:test";
import { MIN_TILE, ROUTE_GAP, ROUTE_PAD, routeGrid } from "./routeGrid";

const tile = (steps: number, height: number) => {
  const { rows } = routeGrid(steps, height);
  return (height - 2 * ROUTE_PAD - (rows - 1) * ROUTE_GAP) / rows;
};

describe("the route along the left edge", () => {
  test("one column where the pictures stay big enough", () => {
    expect(routeGrid(8, 500)).toEqual({ cols: 1, rows: 8 });
    expect(routeGrid(22, 1000)).toEqual({ cols: 1, rows: 22 });
  });

  test("more columns rather than pictures too small to make out", () => {
    // Die Schatzinsel's 22 steps on a 1280 × 720 screen: about 500 px between the controls and the time.
    expect(routeGrid(22, 500)).toEqual({ cols: 2, rows: 11 });
    for (const height of [300, 500, 640, 880, 1200]) for (const steps of [8, 11, 22]) expect(tile(steps, height)).toBeGreaterThanOrEqual(MIN_TILE);
  });
});
