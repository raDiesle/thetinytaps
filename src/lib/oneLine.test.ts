import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { MIN_ROW_FIT, rowFit } from "./oneLine";

describe("rowFit", () => {
  test("a row that fits keeps its size", () => {
    expect(rowFit(600, 640)).toBe(1);
    expect(rowFit(640, 640)).toBe(1);
  });

  test("a row too wide shrinks to fit, a hair under the exact ratio", () => {
    const fit = rowFit(775, 639);
    expect(fit).toBeLessThanOrEqual(639 / 775);
    expect(fit).toBeGreaterThan(639 / 775 - 0.02);
  });

  test("never below the smallest size: past it the row scrolls sideways", () => {
    expect(rowFit(1000, 300)).toBe(MIN_ROW_FIT);
  });
});

test("Lebendige Bilder's ways to play stand in one line that never wraps (user feedback, December 2026)", () => {
  const menu = readFileSync(new URL("../pages/ScenesMenu.tsx", import.meta.url), "utf8");
  expect(menu).toMatch(/ref=\{modes\} className="mode-level one-line"/);
  const css = readFileSync(new URL("../styles/start-screen.css", import.meta.url), "utf8");
  const rule = css.match(/\.mode-level\.one-line \.choice \{[^}]*\}/)?.[0] ?? "";
  expect(rule).toContain("flex-wrap: nowrap");
  expect(rule).toContain("var(--row-fit");
  // Smaller words, never hidden ones: no choice shows its emoji alone (user decision, December 2026).
  expect(css).not.toMatch(/\.one-line\[data-compact\]|one-line-words/);
  expect(menu).not.toMatch(/one-line-words|data-compact/);
});

// On a phone the row's slips never touch the cards under them nor each other (user feedback, December 2026: shrunk to
// fit, the slips lay on the cards' tape and 3 px apart): the head keeps room below it, and their gap never shrinks to nothing.
test("Lebendige Bilder's ways to play keep clear of the cards and of each other on a phone", () => {
  const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");
  const row = strip(readFileSync(new URL("../styles/start-screen.css", import.meta.url), "utf8")).match(/\.mode-level\.one-line \.choice \{[^}]*\}/)?.[0];
  expect(row).toMatch(/gap: max\((\d+)px, [\d.]+em\);/);
  expect(Number(row?.match(/gap: max\((\d+)px/)?.[1])).toBeGreaterThanOrEqual(6);
  const book = strip(readFileSync(new URL("../styles/book.css", import.meta.url), "utf8"));
  const below = book.match(/> \.menu-head:has\(> \.mode-level\.one-line\) \{\s*margin-bottom: (\d+)px;/);
  expect(Number(below?.[1])).toBeGreaterThanOrEqual(16);
});
