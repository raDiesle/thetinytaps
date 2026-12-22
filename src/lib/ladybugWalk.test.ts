import { expect, test } from "bun:test";
import { coversText, onSign, restingPlace, type WalkArea, walkFrames, walkRound } from "@/lib/ladybugWalk";

/** A random number generator that gives the same numbers every run. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

// The sign „All Stories“ as it measures on a computer and on a phone: the fan over the name, room beside the fan.
const AREAS: WalkArea[] = [
  {
    w: 97,
    h: 79,
    keepOff: [
      { x: 10, y: 24, w: 75, h: 48 },
      { x: 37, y: 2, w: 24, h: 24 },
    ],
    bug: 18,
  },
  {
    w: 64,
    h: 50,
    keepOff: [
      { x: 6, y: 15, w: 52, h: 29 },
      { x: 25, y: 1, w: 14, h: 14 },
    ],
    bug: 18,
  },
];

// User request, 22 December 2026: the ladybug walks at random over the whole sign, its body never sticking out over
// the sign's edge (where the sign above could cover it), and it never stays long on the name – so it rests only off it.
test("the ladybug walks at random, always wholly on the sign, and rests only off its name and symbol", () => {
  for (const area of AREAS) {
    const random = seeded(7);
    let at = restingPlace(area, random);
    const places = new Set<string>();
    for (let round = 0; round < 200; round++) {
      const way = walkRound(area, at, random);
      expect(way.length).toBeGreaterThanOrEqual(2);
      for (const p of way) {
        expect(onSign(p, area)).toBe(true);
        places.add(`${Math.round(p.x / 10)},${Math.round(p.y / 10)}`);
      }
      at = way[way.length - 1];
      // It rests off the name and symbol: on the computer's sign there is room for it; the phone's is too small for
      // that and takes the corner farthest from them.
      if (area.w > 90) expect(coversText(at, area)).toBe(false);
    }
    // At random over the whole sign: it comes to many places, not a fixed round, and to its foot as well as its top.
    expect(places.size).toBeGreaterThan(area.w > 90 ? 40 : 15);
    expect([...places].some((key) => Number(key.split(",")[1]) * 10 > area.h * 0.6)).toBe(true);
  }
});

test("the ladybug turns on the spot to face where it goes, then walks there slowly", () => {
  const area = AREAS[0];
  const frames = walkFrames(area, { x: 20, y: 15 }, 0, [
    { x: 90, y: 15 },
    { x: 90, y: 75 },
  ]);
  expect(frames.map((f) => Math.round(f.angle))).toEqual([0, 0, 0, 90, 90]);
  // About a ladybug's length and a third a second: crossing the sign takes seconds, not a dash.
  expect(frames[2].at - frames[1].at).toBeGreaterThan(2500);
  for (let i = 1; i < frames.length; i++) expect(frames[i].at).toBeGreaterThan(frames[i - 1].at);
});
