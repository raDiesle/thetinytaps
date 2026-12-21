// What glides in a level arrives: a glide that only comes closer for ever kept a run's whole wall busy (perf, 17 December 2026).

import { expect, test } from "bun:test";
import { glide } from "./level";

test("a glide reaches its target exactly, from both sides, and stays there", () => {
  for (const [from, to] of [
    [0, 38],
    [38, -38],
  ] as const) {
    let at: number = from;
    let steps = 0;
    while (at !== to && steps < 300) {
      at = glide(at, to, 0.2, 0.05);
      steps++;
    }
    expect(at, `${from} → ${to}`).toBe(to);
    expect(steps).toBeLessThan(60);
    expect(glide(at, to, 0.2, 0.05)).toBe(to);
  }
});

test("a glide never shoots past its target when a frame came late", () => {
  expect(glide(0, 10, 3, 0.05)).toBe(10);
});
