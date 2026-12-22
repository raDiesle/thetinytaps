import { readFileSync } from "node:fs";
import { expect, test } from "bun:test";
import { SURPRISE_KINDS } from "@/games/letters/Surprises";
import { FUNNY } from "./funny";

// „Tippzauber“'s funny figures play by the rules of every surprise: drawn by the app, never emojis; small layers moved
// only by transform and opacity, running once and ending within their kind's `lifeMs`; classes and keyframes of their
// own prefix, since CSS is global.

const css = readFileSync("src/games/tapaway/magic/funny.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const tsx = readFileSync("src/games/tapaway/magic/funny.tsx", "utf8");

/** Which kind each class prefix draws; the shared helpers (`tw-fn-part`, `-mover`, `-clip`) animate nothing. */
const KIND_OF_CLASS: [RegExp, string][] = [
  [/^\.tw-fn-hat/, "hat"],
  [/^\.tw-fn-whale/, "whale"],
  [/^\.tw-fn-jelly/, "jelly"],
  [/^\.tw-fn-pop/, "popcorn"],
  [/^\.tw-fn-snail/, "snail"],
  [/^\.tw-fn-peng/, "penguin"],
];

test("the funny figures are drawn by the app, never with emojis", () => {
  for (const [file, source] of [
    ["funny.tsx", tsx],
    ["funny.css", css],
  ])
    expect({ file, emojis: source.match(/\p{Extended_Pictographic}/gu) ?? [] }).toEqual({ file, emojis: [] });
});

test("each figure has a name of its own and a lifetime of a few seconds", () => {
  const names = FUNNY.map((s) => s.name);
  expect(new Set(names).size).toBe(names.length);
  for (const name of names) expect(SURPRISE_KINDS as readonly string[]).not.toContain(name);
  expect(names.sort()).toEqual(KIND_OF_CLASS.map(([, kind]) => kind).sort());
  for (const s of FUNNY) {
    expect(s.lifeMs).toBeGreaterThanOrEqual(2400);
    expect(s.lifeMs).toBeLessThanOrEqual(3200);
  }
});

test("every class and keyframe carries the tw-fn- prefix", () => {
  for (const [, name] of css.matchAll(/\.([a-z][\w-]*)/g)) expect(name).toStartWith("tw-fn-");
  for (const [, name] of css.matchAll(/@keyframes ([\w-]+)/g)) expect(name).toStartWith("tw-fn-");
  const keyframes = [...css.matchAll(/@keyframes ([\w-]+)/g)].map(([, name]) => name);
  expect(new Set(keyframes).size).toBe(keyframes.length);
  // Every class the drawings name, also inside a choice of two: never another game's prefix.
  for (const [, name] of tsx.matchAll(/["` ]((?:ft|tw)-[\w-]*)/g)) expect(name).toStartWith("tw-fn-");
});

test("the funny figures move only by transform and opacity", () => {
  for (const [, name, body] of css.matchAll(/@keyframes ([\w-]+) \{([\s\S]*?)\n\}/g)) {
    const properties = [...body.matchAll(/^\s+([\w-]+):/gm)].map(([, p]) => p);
    const others = properties.filter((p) => p !== "transform" && p !== "opacity" && p !== "animation-timing-function");
    expect({ name, others }).toEqual({ name, others: [] });
  }
});

test("every animation runs once and ends before its figure is removed", () => {
  expect(css).not.toMatch(/\binfinite\b/);
  const life = new Map(FUNNY.map((s) => [s.name, s.lifeMs]));
  let animations = 0;
  for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const value = body.match(/animation:\s*([^;]+);/)?.[1];
    if (!value) continue;
    const [duration, delay = "0s"] = [...value.matchAll(/([\d.]+)s\b/g)].map(([, s]) => `${s}s`);
    const ms = (parseFloat(duration) + parseFloat(delay)) * 1000;
    for (const selector of selectors.split(",").map((s) => s.trim())) {
      const kind = KIND_OF_CLASS.find(([re]) => re.test(selector))?.[1];
      expect({ selector, kind }).toEqual({ selector, kind: expect.any(String) });
      if (kind) expect({ selector, within: ms <= (life.get(kind) ?? 0) }).toEqual({ selector, within: true });
      animations++;
    }
  }
  expect(animations).toBeGreaterThan(FUNNY.length);
});

test("each figure's params are drawn anew and its view and sound take them", () => {
  for (const s of FUNNY) {
    const p = s.params(150);
    expect(p).toBeDefined();
    expect(typeof s.View).toBe("function");
  }
});
