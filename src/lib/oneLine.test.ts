import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { SCENE_MODES } from "@/games/scenes/settings";
import { APP_LANGUAGES, pick } from "./language";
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

  test("never below the smallest size: past it the words go, then the row scrolls sideways", () => {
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
  // Too narrow even so, the ways not chosen keep their emoji only.
  expect(css).toMatch(/\.one-line\[data-compact\] \.choice button:not\(\.selected\) \.one-line-words \{/);
  expect(menu).toContain('className="one-line-words"');
});

test("every way to play's label starts with its emoji and a space, so a narrow row can show the emoji alone", () => {
  for (const { label } of SCENE_MODES)
    for (const language of APP_LANGUAGES) {
      const text = pick(label, language);
      expect(text).toMatch(/^\p{Extended_Pictographic}\S* \S/u);
    }
});
