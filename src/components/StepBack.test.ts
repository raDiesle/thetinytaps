import { readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";

// The way back in every story and game of short scenes is small and quiet, the way on big (user request, 12 December
// 2026: „relativ klein … nicht so auffällig, weil ihn Kinder in der Regel nicht klicken. Der Weiter-Button dafür
// größer“). `StepBack` sizes itself; a game only places it.

/** Every .tsx file under src, tests left out. */
const SOURCES = [...new Bun.Glob("src/**/*.tsx").scanSync()].filter((file) => !/\.test\.tsx?$/.test(file));
const STYLES = [...new Bun.Glob("src/**/*.css").scanSync()];

/** The largest px size `--step-back` takes in stepBack.css. */
function stepBackMax(): number {
  const css = readFileSync("src/components/stepBack.css", "utf8");
  return Math.max(...[...css.matchAll(/--step-back: (\d+)px/g)].map((m) => Number(m[1])));
}

describe("the way back", () => {
  test("every story read page by page has the shared small ◀", () => {
    for (const file of ["src/components/ChapterBook.tsx", "src/components/ParentsPage.tsx"]) {
      const code = readFileSync(file, "utf8");
      expect(code, file).toContain('<StepBack className="cb-back"');
      expect(code, file).not.toContain("cb-turn");
    }
  });

  test("sizes itself small, and no game sizes it", () => {
    expect(stepBackMax()).toBeLessThanOrEqual(48);
    const classes = new Set(
      SOURCES.flatMap((file) => [...readFileSync(file, "utf8").matchAll(/<(?:Shared)?StepBack[^>]*className="([\w-]+)"/g)].map((m) => m[1])),
    );
    classes.add("fg-back");
    for (const name of classes) {
      for (const file of STYLES) {
        if (file === "src/components/stepBack.css") continue;
        const css = readFileSync(file, "utf8");
        for (const rule of css.matchAll(new RegExp(`\\.${name}\\s*\\{([^}]*)\\}`, "g")))
          expect(rule[1], `${file} .${name}`).not.toMatch(/(^|[\s;])(width|height|--step-back):/);
      }
    }
  });

  test("▶ of the stories is far bigger than ◀", () => {
    const book = readFileSync("src/components/chapterBook.css", "utf8");
    const next = Number(book.match(/--next: clamp\((\d+)px/)?.[1]);
    expect(next).toBeGreaterThanOrEqual(64);
    const feelings = readFileSync("src/games/feelings/feelings.css", "utf8");
    const sizes = [...feelings.matchAll(/--next-w: (\d+)px/g)].map((m) => Number(m[1]));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(72);
    expect(Math.min(next, ...sizes)).toBeGreaterThan(stepBackMax() * 1.3);
  });

  // ◀ mirrors ▶ (user feedback, 12 December 2026: it hugged the page's left edge and looked out of place): its middle
  // level with ▶'s and as far from the left edge as ▶'s middle from the right.
  test("◀ mirrors ▶, level with it and as far from its edge", () => {
    const rule = (css: string, name: string) => css.slice(css.indexOf(`${name} {`), css.indexOf("}", css.indexOf(`${name} {`)));
    const book = readFileSync("src/components/chapterBook.css", "utf8");
    expect(rule(book, ".cb-next")).toContain("right: var(--turn-side);");
    expect(rule(book, ".cb-next")).toContain("bottom: var(--turn-bottom);");
    expect(rule(book, ".cb-back")).toContain("left: calc(var(--turn-side) + (var(--next) - var(--step-back)) / 2);");
    expect(rule(book, ".cb-back")).toContain("bottom: calc(var(--turn-bottom) + (var(--next) - var(--step-back)) / 2);");
    const feelings = readFileSync("src/games/feelings/feelings.css", "utf8");
    expect(rule(feelings, ".fg-next")).toContain("right: var(--pad);");
    expect(rule(feelings, ".fg-next")).toContain("bottom: var(--pad);");
    expect(rule(feelings, ".fg-back")).toContain("left: calc(var(--pad) + (var(--next-w) - var(--step-back)) / 2);");
    expect(rule(feelings, ".fg-back")).toContain("bottom: calc(var(--pad) + (var(--next-w) - var(--step-back)) / 2);");
  });
});
