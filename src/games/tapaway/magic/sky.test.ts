import { readFileSync } from "node:fs";
import { expect, test } from "bun:test";
import { SURPRISE_KINDS } from "@/games/letters/Surprises";
import { CRACKER_BANG, SKY_FIREWORKS } from "./sky";
import { SKY_BOX, SKY_CANVAS_KINDS, SKY_MAX_DPR, SKY_SECONDS, skyEffect, skyParams } from "./skyCanvas";

// Tippzauber's own fireworks (user request, 22 December 2026) play by every surprise's rules: drawn by the app, one
// thing at its spot, moved only by transform and opacity or on one small canvas, and gone within their `lifeMs`.

const DIR = "src/games/tapaway/magic";
const css = readFileSync(`${DIR}/sky.css`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

test("drawn by the app itself, never with emojis", () => {
  for (const file of ["sky.tsx", "skyCanvas.ts", "sky.css"]) {
    const source = readFileSync(`${DIR}/${file}`, "utf8");
    expect({ file, emojis: source.match(/\p{Extended_Pictographic}/gu) ?? [] }).toEqual({ file, emojis: [] });
  }
});

test("names are their own, never a shared kind's", () => {
  const names = SKY_FIREWORKS.map((f) => f.name);
  expect(names.length).toBeGreaterThanOrEqual(4);
  expect(new Set(names).size).toBe(names.length);
  for (const name of names) expect(SURPRISE_KINDS as readonly string[]).not.toContain(name);
});

test("they move only by transform and opacity, with classes and keyframes of their own", () => {
  const keyframes = [...css.matchAll(/@keyframes ([\w-]+) \{([\s\S]*?)\n\}/g)];
  expect(keyframes.length).toBeGreaterThan(0);
  for (const [, name, body] of keyframes) {
    expect(name).toStartWith("tw-sky-");
    const properties = [...body.matchAll(/^\s+([\w-]+):/gm)].map(([, p]) => p);
    const others = properties.filter((p) => p !== "transform" && p !== "opacity" && p !== "animation-timing-function");
    expect({ name, others }).toEqual({ name, others: [] });
  }
  for (const [, cls] of css.matchAll(/(?:^|[\s,>])\.([a-z][\w-]*)/gm)) expect(cls).toStartWith("tw-sky-");
  expect(css).not.toContain(":has(");
  expect(css).not.toMatch(/infinite/);
});

test("every CSS animation ends within its surprise's life", () => {
  const crackers = SKY_FIREWORKS.find((f) => f.name === "crackers");
  expect(crackers).toBeDefined();
  // The latest a cracker starts: the last of twelve, set by `--delay` in sky.tsx.
  const latestPop = CRACKER_BANG - 0.38 - 0.085;
  const animations = [...css.matchAll(/animation: tw-sky-[\w-]+ ([\d.]+)s [^;]*?(?:([\d.]+)s|var\(--delay\))? ?\w*;/g)];
  expect(animations.length).toBe([...css.matchAll(/animation:/g)].length);
  for (const [, duration, delay] of animations) {
    const start = delay === undefined ? latestPop : Number(delay);
    expect((Number(duration) + start) * 1000).toBeLessThanOrEqual(crackers?.lifeMs ?? 0);
  }
});

test("a canvas firework stays small, aimed at its spot, and its loop ends before the surprise goes", () => {
  expect(SKY_MAX_DPR).toBeLessThanOrEqual(1.5);
  const size = 100;
  for (const kind of SKY_CANVAS_KINDS) {
    const own = SKY_FIREWORKS.find((f) => f.name === kind);
    expect(own).toBeDefined();
    expect(SKY_SECONDS[kind] * 1000).toBeLessThan(own?.lifeMs ?? 0);
    for (let round = 0; round < 20; round++) {
      const effect = skyEffect(skyParams(kind), size);
      let seconds = 0;
      let reach = 0;
      let most = 0;
      while (effect.step(1 / 60)) {
        seconds += 1 / 60;
        const frame = effect.frame();
        most = Math.max(most, frame.dots.length + frame.lines.length + frame.glows.length);
        for (const d of frame.dots) reach = Math.max(reach, Math.hypot(d.x, d.y) + d.r);
        for (const l of frame.lines) for (let i = 0; i < l.points.length; i += 2) reach = Math.max(reach, Math.hypot(l.points[i], l.points[i + 1]));
        expect(seconds).toBeLessThan(SKY_SECONDS[kind] + 0.05);
      }
      // Within 1.3 sizes of the spot, and inside the canvas.
      expect({ kind, reach: reach <= size * 1.3 }).toEqual({ kind, reach: true });
      expect(reach).toBeLessThan((SKY_BOX / 2) * size);
      // Few enough parts for an old phone to draw in every frame.
      expect(most).toBeLessThan(400);
    }
  }
});
