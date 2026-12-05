import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { MIN_TILE, partPlayed, phaseState, ROUTE_GAP, ROUTE_PAD, routeGrid, routePhase } from "./routeGrid";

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

  test("a part's groove fills from its start to its end and stays full", () => {
    const bounds = [0, 10, 30];
    expect([-1, 0, 5, 10, 40].map((t) => partPlayed(bounds, 0, t))).toEqual([0, 0, 0.5, 1, 1]);
    expect(partPlayed(bounds, 1, 20)).toBe(0.5);
  });

  // The progress and the buttons follow Zähne putzen's (user request, December 2026): one strip of paper along the left
  // edge, the route on top and pause beside the time under it, drawn signs and no emoji, no buttons to skip.
  test("the strip holds the route, pause and the time, in that order, with drawn signs only", () => {
    const source = readFileSync(new URL("./AdventurePlay.tsx", import.meta.url), "utf8");
    const strip = source.slice(source.indexOf('<div className="adventure-controls"'), source.indexOf("{ended && <GameEnd"));
    const order = ['className="adventure-route"', "adventure-pause", 'className="adventure-time"'].map((part) => strip.indexOf(part));
    expect(order.every((at) => at >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(strip).toContain("<ControlIcon");
    for (const emoji of ["⏮", "⏭", "⏸", "▶"]) expect(source.includes(emoji) ? emoji : "").toBe("");
    const css = readFileSync(new URL("./adventure.css", import.meta.url), "utf8");
    // Shown on phones too, as Zähne putzen's: never hidden by the screen's height.
    expect(css).not.toMatch(/max-height[^{]*\{\s*\.adventure-(route|controls)/);
  });
});
