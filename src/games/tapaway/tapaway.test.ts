import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { FIREWORK_KINDS, SURPRISE, SURPRISE_KINDS } from "@/games/letters/Surprises";
import { MAGIC_FIREWORKS, MAGIC_SURPRISES } from "./magic";
import { freeSpot, type Placed } from "./place";
import { SHAPES } from "./shapes";
import {
  GLYPH_SHARE,
  MAX_POPS,
  MAX_SPARKLES,
  POP_COLORS,
  POP_GAP_MS,
  POP_MS,
  POP_SPARKS,
  RIPPLE_GAP_MS,
  SHAPE_SHARE,
  SPARKLE_GAP_MS,
  SPARKLE_MS,
  SURPRISE_SHARE,
  TAP_AWAY_SURPRISES,
  ENTRANCES,
} from "./TapAwayPlay";

const css = readFileSync(new URL("./tapaway.css", import.meta.url), "utf8");

describe("Tap Magic shows several things at once, yet never a storm", () => {
  // Quick presses one after the other show several things at once (user request, 24 November 2026): the one game
  // where that is wanted. A held-down hand still can't flood the page.
  test("several letters and shapes at once, yet within limits", () => {
    expect(MAX_POPS).toBeGreaterThanOrEqual(6);
    expect(MAX_POPS).toBeLessThanOrEqual(10);
    expect(POP_GAP_MS).toBeGreaterThanOrEqual(60);
    expect(POP_GAP_MS).toBeLessThan(250);
    expect(POP_MS).toBeLessThanOrEqual(3000);
  });

  test("its surprises come quicker than Frei tippen's, still few at once", () => {
    expect(TAP_AWAY_SURPRISES.maxAtOnce).toBeGreaterThan(SURPRISE.maxAtOnce);
    expect(TAP_AWAY_SURPRISES.maxAtOnce).toBeLessThanOrEqual(6);
    expect(TAP_AWAY_SURPRISES.gapMs).toBeLessThan(SURPRISE.gapMs);
    expect(TAP_AWAY_SURPRISES.gapMs).toBeGreaterThanOrEqual(100);
  });

  // A smashing hand kept about 18 rings on the page, a fifth of an old phone's main thread: presses landing together
  // share one ripple, while a child's single taps (a few a second) each still get theirs.
  test("presses landing together share one ripple", () => {
    expect(RIPPLE_GAP_MS).toBeGreaterThanOrEqual(100);
    expect(RIPPLE_GAP_MS).toBeLessThanOrEqual(250);
  });

  test("a mouse's sparkles stay a short trail", () => {
    expect(MAX_SPARKLES).toBeLessThanOrEqual(12);
    expect(SPARKLE_GAP_MS).toBeGreaterThanOrEqual(50);
    expect((SPARKLE_MS * (1000 / SPARKLE_GAP_MS)) / 1000).toBeLessThanOrEqual(MAX_SPARKLES);
  });

  // Phones must keep up: what moves is a small HTML layer moved by transform and opacity alone.
  test("its keyframes animate only transform and opacity", () => {
    for (const [, body] of css.matchAll(/@keyframes [\w-]+ \{([\s\S]*?)\n\}/g)) {
      // A keyframe's own easing only times the move, it paints nothing.
      const props = [...body.matchAll(/^\s+([\w-]+):/gm)].map((m) => m[1]).filter((p) => p !== "animation-timing-function");
      expect(
        props.every((p) => p === "transform" || p === "opacity"),
        props.join(),
      ).toBe(true);
    }
  });

  test("its classes and keyframes carry the game's prefix", () => {
    for (const [, name] of css.matchAll(/^\.([\w-]+)/gm)) expect(name.startsWith("tw-"), name).toBe(true);
    for (const [, name] of css.matchAll(/@keyframes ([\w-]+)/g)) expect(name.startsWith("tw-"), name).toBe(true);
  });

  test("its shapes and colours are distinct", () => {
    expect(new Set(SHAPES).size).toBe(SHAPES.length);
    expect(new Set(POP_COLORS).size).toBe(POP_COLORS.length);
  });
});

// User feedback, 25 November 2026: the letters, shapes and surprises looked chunky („klobig“) – they stay small, so
// several stand light on the page; and more fireworks, so over half the surprises are one and every press bursts.
describe("Tap Magic stays light and full of fireworks", () => {
  test("letters, shapes and surprises stay small shares of the page", () => {
    expect(GLYPH_SHARE).toBeLessThanOrEqual(0.24);
    expect(SHAPE_SHARE).toBeLessThanOrEqual(0.16);
    expect(SURPRISE_SHARE).toBeLessThanOrEqual(0.32);
  });

  test("over half of its surprises are fireworks", () => {
    const bag = TAP_AWAY_SURPRISES.bag ?? [];
    const fireworks = bag.filter((k) => (typeof k === "string" ? (FIREWORK_KINDS as readonly string[]).includes(k) : MAGIC_FIREWORKS.includes(k))).length;
    expect(fireworks / bag.length).toBeGreaterThan(0.5);
  });

  test("every letter, digit and shape bursts with a few sparks, never a storm", () => {
    expect(POP_SPARKS).toBeGreaterThanOrEqual(6);
    expect(POP_SPARKS * MAX_POPS).toBeLessThanOrEqual(120);
  });
});

describe("each new thing stands beside the others while there is room", () => {
  const room = { width: 1024, height: 700, top: 72 };
  /** A repeatable chance, so the test never flickers. */
  const seeded = (seed: number) => () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  test("three letters on a tablet's page never overlap", () => {
    for (let seed = 1; seed < 40; seed++) {
      const random = seeded(seed);
      const taken: Placed[] = [];
      for (let i = 0; i < 3; i++) taken.push({ ...freeSpot(room, 120, taken, random), reach: 120 });
      for (const a of taken) for (const b of taken) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(240);
    }
  });

  test("on a full page it still lands inside, where it covers least", () => {
    const random = seeded(7);
    const taken: Placed[] = [];
    for (let i = 0; i < 12; i++) {
      const at = freeSpot(room, 150, taken, random);
      expect(at.x).toBeGreaterThanOrEqual(150);
      expect(at.x).toBeLessThanOrEqual(room.width - 150);
      expect(at.y).toBeGreaterThanOrEqual(room.top + 150);
      expect(at.y).toBeLessThanOrEqual(room.height - 150);
      taken.push({ ...at, reach: 150 });
    }
  });
});

// User request, 22 December 2026: a letter brings a thing starting with it, shown as Frei tippen's picture but never
// with its word written; and a run of presses stays exciting, each coming in another way than the one before.
describe("letters bring their pictures, and each press comes in its own way", () => {
  const play = readFileSync(new URL("./TapAwayPlay.tsx", import.meta.url), "utf8");

  test("every way of coming has its own keyframes and class", () => {
    expect(ENTRANCES.length).toBeGreaterThanOrEqual(5);
    for (const enter of ENTRANCES.filter((e) => e !== "pop")) {
      expect(css).toContain(`.tw-pop.tw-in-${enter} {`);
      expect(css).toContain(`@keyframes tw-${enter} {`);
    }
  });

  test("a letter's picture shows the thing, never its word", () => {
    const peek = play.slice(play.indexOf("function Peek("), play.indexOf("function Counted("));
    expect(peek).toContain("word.emoji");
    expect(peek).not.toMatch(/word\.word|spelling/);
  });
});

// Its own surprises (user request, 22 December 2026: „mehr Effekte … die anders aussehen“) come beside Frei tippen's.
describe("its own surprises", () => {
  const own = [...MAGIC_SURPRISES, ...MAGIC_FIREWORKS];

  test("there are many, each with a name of its own", () => {
    expect(own.length).toBeGreaterThanOrEqual(12);
    const names = own.map((s) => s.name);
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) expect(SURPRISE_KINDS as readonly string[]).not.toContain(name);
  });

  test("each comes in its bag and goes within the time of a surprise", () => {
    for (const s of own) {
      expect(TAP_AWAY_SURPRISES.bag).toContain(s);
      expect(s.lifeMs).toBeGreaterThanOrEqual(2000);
      expect(s.lifeMs).toBeLessThanOrEqual(3200);
    }
  });
});

// The shelf's poster plays a fresh bag shuffled in place, so its first surprise must be a firework and its count of
// shuffle calls the bag's length – read from the tool's text, which loads Chrome's helpers.
test("the poster's play knows the bag: a firework first, and its length", () => {
  const bag = TAP_AWAY_SURPRISES.bag ?? [];
  expect(FIREWORK_KINDS as readonly unknown[]).toContain(bag[0]);
  const tool = readFileSync("tools/gameMoments.ts", "utf8");
  expect(tool).toContain(`export const TAP_MAGIC_BAG = ${bag.length};`);
});
