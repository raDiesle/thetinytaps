import { readFileSync } from "node:fs";
import { expect, test } from "bun:test";
import { SURPRISE_KINDS } from "@/games/letters/Surprises";
import { planeAt, WONDERS } from "./wonders";

// Tippzauber's wonders (user request, 22 December 2026) play by every surprise's rules: drawn by the app, one thing at
// its spot, moved only by transform and opacity in small HTML layers, running once and gone within their `lifeMs`.

const DIR = "src/games/tapaway/magic";
const css = readFileSync(`${DIR}/wonders.css`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const lifeOf = (name: string) => WONDERS.find((w) => w.name === name)?.lifeMs ?? 0;

test("drawn by the app itself, never with emojis, and never a rainbow (user feedback, November 2026: not cool)", () => {
  for (const file of ["wonders.tsx", "wonders.css"]) {
    const source = readFileSync(`${DIR}/${file}`, "utf8");
    expect({ file, emojis: source.match(/\p{Extended_Pictographic}/gu) ?? [] }).toEqual({ file, emojis: [] });
    expect(source.toLowerCase()).not.toContain("rainbow");
  }
});

test("names are their own, never a shared kind's, and each stays a moment like the shared ones", () => {
  const names = WONDERS.map((w) => w.name);
  expect(names.length).toBeGreaterThanOrEqual(5);
  expect(new Set(names).size).toBe(names.length);
  for (const name of names) expect(SURPRISE_KINDS as readonly string[]).not.toContain(name);
  for (const w of WONDERS) {
    expect(w.lifeMs).toBeGreaterThanOrEqual(2400);
    expect(w.lifeMs).toBeLessThanOrEqual(3200);
  }
});

test("they move only by transform and opacity, with classes and keyframes of their own", () => {
  const keyframes = [...css.matchAll(/@keyframes ([\w-]+) \{([\s\S]*?)\n\}/g)];
  expect(keyframes.length).toBeGreaterThan(0);
  const names = keyframes.map(([, name]) => name);
  expect(new Set(names).size).toBe(names.length);
  for (const [, name, body] of keyframes) {
    expect(name).toStartWith("tw-wd-");
    const properties = [...body.matchAll(/^\s+([\w-]+):/gm)].map(([, p]) => p);
    // A keyframe's own easing only times the move, it paints nothing.
    const others = properties.filter((p) => p !== "transform" && p !== "opacity" && p !== "animation-timing-function");
    expect({ name, others }).toEqual({ name, others: [] });
  }
  for (const [, cls] of css.matchAll(/(?:^|[\s,>])\.([a-z][\w-]*)/gm)) expect(cls).toStartWith("tw-wd-");
  expect(css).not.toContain(":has(");
  expect(css).not.toMatch(/infinite/);
  // Never the separate properties, which Chrome doesn't composite inside an svg and which the rules leave out.
  expect(css).not.toMatch(/^\s+(translate|rotate|scale):/m);
});

/** Which wonder each class draws, and the latest `--delay` the TSX gives it (0 where it sets none). */
const CLASSES: { match: RegExp; kind: string; latestDelayMs: number }[] = [
  { match: /^\.tw-wd-top/, kind: "spinning-top", latestDelayMs: 0 },
  { match: /^\.tw-wd-plane/, kind: "paper-plane", latestDelayMs: 0 },
  { match: /^\.tw-wd-puff/, kind: "paper-plane", latestDelayMs: 0.75 * 2400 },
  { match: /^\.tw-wd-domino-star/, kind: "dominoes", latestDelayMs: 1650 },
  { match: /^\.tw-wd-domino/, kind: "dominoes", latestDelayMs: 11 * 60 },
  { match: /^\.tw-wd-(tree|mound|seed|trunk|crown|apple)/, kind: "apple-tree", latestDelayMs: 0 },
  { match: /^\.tw-wd-(planet|orbit|moon)/, kind: "planet", latestDelayMs: 0 },
  { match: /^\.tw-wd-star/, kind: "planet", latestDelayMs: 300 + 2 * 380 },
  { match: /^\.tw-wd-(gem|facet)/, kind: "crystal", latestDelayMs: 5 * 120 },
  { match: /^\.tw-wd-glint-last/, kind: "crystal", latestDelayMs: 2300 },
  { match: /^\.tw-wd-glint/, kind: "crystal", latestDelayMs: 5 * 120 + 500 + 220 },
];

test("every animation runs once and ends before its wonder is removed", () => {
  let checked = 0;
  for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const value = body.match(/animation:\s*([^;]+);/)?.[1];
    if (!value) continue;
    const durations = [...value.matchAll(/([\d.]+)s\b/g)].map(([, s]) => Number(s) * 1000);
    const name = selector.trim();
    const entry = CLASSES.find((c) => c.match.test(name));
    expect({ name, kind: entry?.kind }).toEqual({ name, kind: expect.any(String) });
    if (!entry) continue;
    const delay = /var\(--delay\)/.test(value) ? entry.latestDelayMs : (durations[1] ?? 0);
    expect({ name, endsInTime: durations[0] + delay <= lifeOf(entry.kind) }).toEqual({ name, endsInTime: true });
    checked++;
  }
  expect(checked).toBeGreaterThan(10);
});

/** Every `delay` a drawn look holds, however deep. */
function delaysIn(value: unknown): number[] {
  if (Array.isArray(value)) return value.flatMap(delaysIn);
  if (value && typeof value === "object") return Object.entries(value).flatMap(([key, v]) => (key === "delay" && typeof v === "number" ? [v] : delaysIn(v)));
  return [];
}

test("no drawn look delays a part longer than the test above allows", () => {
  const latest: Record<string, number> = {
    "paper-plane": 0.75 * 2400,
    dominoes: 11 * 60,
    planet: 300 + 2 * 380,
  };
  for (let i = 0; i < 30; i++)
    for (const w of WONDERS)
      for (const delay of delaysIn(w.params(300))) expect({ kind: w.name, late: delay > (latest[w.name] ?? 0) }).toEqual({ kind: w.name, late: false });
});

// User feedback, 25 November 2026: a surprise is one thing at its spot, never things spread over the page.
test("the paper plane's flight stays round its spot", () => {
  for (let t = 0; t <= 1; t += 0.01) {
    const at = planeAt(t);
    expect(Math.abs(at.x)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(at.y)).toBeLessThanOrEqual(0.5);
  }
});
