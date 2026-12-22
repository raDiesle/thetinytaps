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

// Its tag is the one thing on the shelf allowed to move by itself (user decision, 21 December 2026; the trophy sign's
// glints beside it went with the sign, 22 December 2026): a soft light wandering slowly round its edge, then resting – never a glow lighting up the whole tag
// or a glint flashing, which blinked too much (user feedback, 21 December 2026). Each of its parts is a layer of its own
// moved only by opacity and transform, so a phone never paints the tag or the shelf again – and only once the shelf lies
// still, never while a book flies.
test("the tag „All Stories“ has a light wandering round its edge, by transform and opacity, once the shelf lies still", () => {
  expect(properties(keyframes("shelf-story-trail-x"))).toEqual(new Set(["transform"]));
  expect(properties(keyframes("shelf-story-trail-y"))).toEqual(new Set(["transform"]));
  expect(properties(keyframes("shelf-story-trail-light"))).toEqual(new Set(["opacity"]));
  expect(css).toMatch(/\.shelf-story-trail \{[^}]*will-change: transform;/);
  expect(css).toMatch(/\.shelf-story-trail-y \{[^}]*will-change: transform;/);
  expect(css).toMatch(/\.shelf-story-trail-light \{[^}]*will-change: opacity;/);
  // The flashing light and glint of the first try stay gone.
  expect(css).not.toMatch(/shelf-story-(light|glint)\b/);
  expect(code).not.toContain("shelf-story-glint");
  // Slow: a round takes seconds, and the light rests between rounds (a share of each turn without it).
  const duration = (name: string) => Number(css.match(new RegExp(`animation: ${name} (\\d+(?:\\.\\d+)?)s`))?.[1]);
  expect(duration("shelf-story-trail-x")).toBeGreaterThanOrEqual(8);
  expect(keyframes("shelf-story-trail-light")).toMatch(/\b(7\d|8\d|9\d)%,\s*100% \{\s*opacity: 0;|0%,\s*(7\d|8\d)%,\s*100% \{\s*opacity: 0;/);
  // All of it runs only under `data-light`, which the tag gets once nothing moves.
  const animated = [...css.matchAll(/([^{}]+)\{[^}]*animation: shelf-story-trail(-x|-y|-light)\b/g)].map((m) => m[1].trim());
  expect(animated.length).toBe(3);
  for (const selector of animated) expect(selector).toContain(".shelf-story-tag[data-light]");
  expect(code).toMatch(/useEffect\(\(\) => afterPageMotion\(\(\) => setLight\(true\)\), \[\]\)/);
  expect(code).toContain("data-light={light || undefined}");
  // Still for those who ask for less motion.
  expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.shelf-story-tag\[data-light\] \.shelf-story-trail,[^}]*animation: none;/);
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
