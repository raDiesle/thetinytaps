import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { MIN_TILE, phaseState, ROUTE_GAP, ROUTE_PAD, routeGrid, routePhase } from "./routeGrid";

const tile = (steps: number, height: number) => {
  const { rows } = routeGrid(steps, height);
  return (height - 2 * ROUTE_PAD - (rows - 1) * ROUTE_GAP) / rows;
};

describe("the route along the left edge", () => {
  test("one column where the steps stay big enough", () => {
    expect(routeGrid(8, 500)).toEqual({ cols: 1, rows: 8 });
    expect(routeGrid(22, 1000)).toEqual({ cols: 1, rows: 22 });
  });

  test("more columns rather than steps too small to read", () => {
    // Die Schatzinsel's 22 steps on a 1280 × 720 screen: about 500 px between the controls and the time.
    expect(routeGrid(22, 500)).toEqual({ cols: 2, rows: 11 });
    for (const height of [300, 500, 640, 880, 1200]) for (const steps of [8, 11, 22]) expect(tile(steps, height)).toBeGreaterThanOrEqual(MIN_TILE);
  });

  test("the opening and the way before a step are its pause, the movement its number, the praise the next one's pause", () => {
    const frame = (step: number, act: number, praise: number, opening: number | null = null) => ({ step, act, praise, opening });
    expect(routePhase(frame(0, -10, -20, 3))).toBe(0);
    expect(routePhase(frame(4, -1, -12))).toBe(8);
    expect(routePhase(frame(4, 0.1, -11))).toBe(9);
    expect(routePhase(frame(4, 11.5, 0.5))).toBe(10);
  });

  test("parts before the one playing are played, those after it still to come", () => {
    expect([0, 1, 2, 3].map((part) => phaseState(part, 2))).toEqual(["done", "done", "now", "next"]);
  });

  test("the route shows numbers and pauses, never a step's own picture or symbol (user request, 29 November 2026)", () => {
    const source = readFileSync(new URL("./AdventurePlay.tsx", import.meta.url), "utf8");
    const route = source.slice(source.indexOf('className="adventure-route"'), source.indexOf("</ol>"));
    expect(route).toContain("{i + 1}");
    for (const scenic of [".icon", "Silhouette", "Pose", "<img", "<svg"]) expect(route).not.toContain(scenic);
  });
});
