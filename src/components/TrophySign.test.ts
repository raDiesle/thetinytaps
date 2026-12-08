import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../styles/bookshelf.css", import.meta.url), "utf8");

// The trophy sign's glints are the one thing on the shelf that moves by itself (user request, November 2026): only
// transform and opacity of their own tiny layers, so a phone never paints the sign or the shelf again for them.
test("the trophy sign's glints move only by transform and opacity", () => {
  const frames = css.match(/@keyframes trophy-glint \{([\s\S]*?)\n\}/)?.[1] ?? "";
  expect(frames).not.toBe("");
  const properties = [...frames.matchAll(/^\s*([a-z-]+):/gm)].map((m) => m[1]);
  expect(new Set(properties)).toEqual(new Set(["opacity", "transform"]));
  expect(css).toMatch(/\.shelf-trophy-glint \{[^}]*will-change: transform, opacity;/);
});

// Percentages of padding measure the shelf, not the sign: the sign grew to twice its size with them.
test("the trophy sign is sized by its own width, never by the shelf's", () => {
  const sign = css.match(/\.shelf-trophy-sign \{([^}]*)\}/)?.[1] ?? "";
  expect(sign).toContain("--trophy-sign:");
  expect(sign).not.toMatch(/padding:[^;]*%/);
});

// A little wooden board sitting in the compartment's bottom right corner, held by three nails in its corners (user
// request, November 2026): a paper sign hanging above the board on one nail looked flat and loose.
test("the trophy sign is a wooden board in the corner with three nails", () => {
  const sign = css.match(/\.shelf-trophy-sign \{([^}]*)\}/)?.[1] ?? "";
  expect(sign).toContain("var(--wood-grain-h)");
  expect(sign).not.toContain("--paper-grain");
  // Its foot on the board: moved up by its whole height and its thickness, never lifted above the board.
  expect(sign).toMatch(/translate: [^;]+ calc\(-100% - var\(--edge\)\);/);
  const nails = css.match(/\.shelf-trophy-sign::before \{([^}]*)\}/)?.[1] ?? "";
  expect(nails.match(/var\(--head\)/g)?.length).toBe(3);
});

// The sign stands at the end of the learning games' board, in the bottom right corner of the lowest compartment with
// picture books (user request, 8 December 2026: the speaker's compartment it was nailed into went with the column of
// things at the shelf's right).
test("the trophy sign stands in the picture books' bottom right corner", () => {
  const shelf = readFileSync(new URL("./Bookshelf.tsx", import.meta.url), "utf8");
  expect(shelf).toContain("return { left: cell.x + cell.w, top: cell.y + cell.h };");
  expect(css).not.toContain("data-from");
});

// Small beside the books (user request, 8 December 2026: at 0.56 of their height, up to 124 px, it was too big), and the
// room the plan keeps for it (`trophyKeep`) the same as the CSS's width, or it lies over the last book or leaves a gap.
test("the trophy sign stays small and the plan keeps exactly its width", () => {
  const shelf = readFileSync(new URL("./Bookshelf.tsx", import.meta.url), "utf8");
  const [, min, factor, max] = css.match(/--trophy-sign: clamp\((\d+)px, calc\(var\(--bh\) \* ([\d.]+)\), (\d+)px\);/) ?? [];
  expect(Number(factor)).toBeLessThanOrEqual(0.4);
  expect(Number(max)).toBeLessThanOrEqual(90);
  expect(shelf).toContain(`const trophyKeep = (bh: number) => Math.min(${max}, Math.max(${min}, bh * ${factor}));`);
});
