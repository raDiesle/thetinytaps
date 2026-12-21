import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { SHELF } from "@/content/games";

const css = readFileSync(new URL("../styles/bookshelf-books.css", import.meta.url), "utf8");
const code = readFileSync(new URL("./Bookshelf.tsx", import.meta.url), "utf8");

const keyframes = (name: string) => css.match(new RegExp(`@keyframes ${name} \\{([\\s\\S]*?)\\n\\}`))?.[1] ?? "";
const properties = (frames: string) => new Set([...frames.matchAll(/^\s*([a-z-]+):/gm)].map((m) => m[1]));

// The pile of everyday stories is „All Stories“ (user request, 21 December 2026: „More Stories“ was hardly noticed).
test("the pile of everyday stories is called „All Stories“", () => {
  const stack = SHELF.find((e) => e.game?.stack)?.game;
  expect(stack?.spine?.en).toBe("All Stories");
  expect(stack?.spine?.de).toBe("Alle Stories");
});

// Its tag is the second thing on the shelf allowed to move by itself, beside the trophy sign's glints (user decision,
// 21 December 2026): a glow and a glint, each a layer of its own moved only by opacity and transform, so a phone never
// paints the tag or the shelf again – and only once the shelf lies still, never while a book flies.
test("the tag „All Stories“ lights up only by opacity and transform, once the shelf lies still", () => {
  expect(properties(keyframes("shelf-story-light"))).toEqual(new Set(["opacity"]));
  expect(properties(keyframes("shelf-story-glint"))).toEqual(new Set(["opacity", "transform"]));
  expect(css).toMatch(/\.shelf-story-tag-paper::after \{[^}]*will-change: opacity;/);
  expect(css).toMatch(/\.shelf-story-glint \{[^}]*will-change: transform, opacity;/);
  // Both run only under `data-light`, which the tag gets once nothing moves.
  const animated = [...css.matchAll(/([^{}]+)\{[^}]*animation: shelf-story-(light|glint)\b/g)].map((m) => m[1].trim());
  expect(animated.length).toBe(2);
  for (const selector of animated) expect(selector).toContain(".shelf-story-tag[data-light]");
  expect(code).toMatch(/useEffect\(\(\) => afterPageMotion\(\(\) => setLight\(true\)\), \[\]\)/);
  expect(code).toContain("data-light={light || undefined}");
  // Still for those who ask for less motion.
  expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.shelf-story-tag\[data-light\][^}]*animation: none;/);
});

// The tag „All Stories“ opens the stories' own menu, with their sorts and cards – never the shelf's menu and its map
// (user request, 21 December 2026: „man soll das normale Menü der Stories sehen, nicht das Such-Menü“).
test("the tag „All Stories“ takes the pile's top book and opens the stories' menu, not the shelf's menu", () => {
  const stack = code.slice(code.indexOf("function ShelfStack("), code.indexOf("function TagLines("));
  expect(stack).toContain('className="shelf-story-tag"');
  expect(stack).toContain("takeFrom(book, top)");
  expect(stack).not.toMatch(/openMenuAt|armMenu|loadMenu/);
  expect(code).not.toContain("openMenuAt");
});
