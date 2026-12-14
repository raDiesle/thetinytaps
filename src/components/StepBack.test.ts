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
      expect(code, file).toContain('className="cb-back"');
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

  /** A rule's body in a stylesheet. */
  const rule = (css: string, name: string) => css.slice(css.indexOf(`${name} {`), css.indexOf("}", css.indexOf(`${name} {`)));

  // The stories read page by page print ◀ and ▶ into the page's margin, ◀ low in the bottom left corner just inside the
  // frame's line (user choice, 14 December 2026: „in den Rand gedruckt“, „weiter nach unten und in das Eck“).
  test("the stories print ◀ and ▶ into the margin, ◀ in the corner", () => {
    const code = readFileSync("src/components/ChapterBook.tsx", "utf8");
    expect(code).toContain('<PrintedArrow to="next" />');
    for (const file of ["src/components/ChapterBook.tsx", "src/components/ParentsPage.tsx"])
      expect(readFileSync(file, "utf8"), file).toContain('<StepBack printed className="cb-back"');
    const book = readFileSync("src/components/chapterBook.css", "utf8");
    expect(rule(book, ".cb-next")).toContain("right: var(--turn-side);");
    expect(rule(book, ".cb-next")).toContain("bottom: var(--turn-bottom);");
    expect(rule(book, ".cb-next")).not.toMatch(/border-radius|box-shadow|background: #/);
    expect(rule(book, ".cb-back")).toContain("left: calc(var(--frame, 0px) + var(--back-inset));");
    expect(rule(book, ".cb-back")).toContain("bottom: calc(var(--frame, 0px) + var(--back-inset));");
  });

  // Gefühle prints them alike, ◀ low in the bottom left corner as far in as ▶ in the right one (user request, 14 December
  // 2026: „Gefühle auch“).
  test("Gefühle prints ◀ and ▶ too, ◀ in the corner", () => {
    const parts = readFileSync("src/games/feelings/storyParts.tsx", "utf8");
    expect(parts).toContain('<PrintedArrow to="next" />');
    expect(parts).toContain('<SharedStepBack printed className="fg-back"');
    const feelings = readFileSync("src/games/feelings/feelings.css", "utf8");
    expect(rule(feelings, ".fg-next")).toContain("right: var(--pad);");
    expect(rule(feelings, ".fg-next")).toContain("bottom: var(--pad);");
    expect(rule(feelings, ".fg-back")).toContain("left: var(--pad);");
    expect(rule(feelings, ".fg-back")).toContain("bottom: var(--pad);");
    // In the corner on every screen: on a wide day's page it once stood under the column of words, right of the picture
    // (user feedback, 14 December 2026: „besser unten links ins Eck“).
    expect(feelings).not.toMatch(/\.fg-back\s*\{[^}]*left:\s*calc\(var\(--pad\) \+ \(100cqw/);
    expect(feelings.match(/\.fg-back\s*\{[^}]*\bleft:/g)?.length, "one place for ◀").toBe(1);
    // Inside the page frame's line, whose paper band lay over their outer edges at a bare 12px.
    for (const name of ["story-play", "fg-day"])
      expect(feelings, name).toMatch(new RegExp(`\\.${name} \\{[^}]*--pad: max\\(12px, calc\\(var\\(--frame, 0px\\) \\+ 4px\\)\\);`));
  });
});
