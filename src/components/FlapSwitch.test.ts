import { readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";

// The switch of the flap stories (user request, 22 December 2026): by hand by default, or the flaps open by themselves.
// It stands beside the voice note only in a flap story and never anywhere else (src/components/FLAP-STORIES.md).

const read = (file: string) => readFileSync(file, "utf8");
const SOURCES = [...new Bun.Glob("src/**/*.tsx").scanSync()].filter((file) => !/\.test\.tsx?$/.test(file));

describe("the flap switch", () => {
  test("only the chapter book mounts it, and only for a flap story", () => {
    expect(SOURCES.filter((file) => read(file).includes("<FlapSwitch")).sort()).toEqual(["src/components/ChapterBook.tsx"]);
    expect(read("src/components/ChapterBook.tsx")).toMatch(/beside=\{flapBook && <FlapSwitch/);
  });

  test("flaps are opened by hand until a grown-up switches it", () => {
    expect(read("src/components/ChapterBook.tsx")).toMatch(/flapsByHand: true/);
  });

  test("the flaps that open by themselves wait for the page, the reading and the voice, and stop at the child's own tap", () => {
    const code = read("src/components/FlapPicture.tsx");
    const auto = code.slice(code.indexOf("export function useAutoFlaps"));
    for (const waits of ["afterPageMotion", "voiceQuiet()", "AUTO_READ_MS", "handOn()"]) expect(auto, waits).toContain(waits);
    // An automatic step is no tap of the child's, so it never stops what follows.
    expect(auto).toMatch(/tap\([^)]*, false\)/);
  });

  test("no hand points at a flap that opens by itself", () => {
    expect(read("src/components/FlapPicture.tsx")).toMatch(/auto \? undefined/);
  });
});
