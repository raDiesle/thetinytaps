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

// Its sign is the one thing on the shelf allowed to move by itself (user decisions, 21 and 22 December 2026; the trophy
// sign's glints went with the sign): a ladybug walking about on it now and then – it replaced a light running round the tag's
// edge. It is a small layer of its own moved by transform alone, so a phone never paints the sign or the shelf again,
// and it sets off only once the shelf lies still, never while a book flies. Its wandering is tested in ladybugWalk.test.ts.
test("the sign „All Stories“ has a ladybug walking on it by transform, once the shelf lies still", () => {
  const tag = readFileSync(new URL("./StoryTag.tsx", import.meta.url), "utf8");
  expect(code).toContain("<StoryTag text={tag} picked={picked} />");
  expect(css).toMatch(/\.shelf-story-bug \{[^}]*will-change: transform;/);
  expect(properties(keyframes("shelf-story-waddle"))).toEqual(new Set(["transform"]));
  expect(properties(keyframes("shelf-story-swing"))).toEqual(new Set(["transform"]));
  expect(properties(keyframes("shelf-story-bug-away"))).toEqual(new Set(["transform", "opacity"]));
  // It waddles only while it walks, and walks only once nothing else moves.
  expect(css).toMatch(/\.shelf-story-bug\[data-walking\] \.shelf-story-bug-body \{\s*animation: shelf-story-waddle/);
  expect(tag).toContain("afterPageMotion(");
  expect(tag).toMatch(/ladybug\.animate\(\s*frames\.map\(\(f\) => \(\{ transform: /);
  // Still for those who ask for less motion.
  expect(tag).toContain('matchMedia("(prefers-reduced-motion: reduce)")');
  // The light round the old tag's edge and its glints stay gone.
  expect(css).not.toMatch(/shelf-story-(light|glint|trail)\b/);
});

// The tag „All Stories“ opens the stories' own menu, with their sorts and cards – never the shelf's menu and its map
// (user request, 21 December 2026: „man soll das normale Menü der Stories sehen, nicht das Such-Menü“).
test("the tag „All Stories“ takes the pile's top book and opens the stories' menu, not the shelf's menu", () => {
  const stack = code.slice(code.indexOf("function ShelfStack("), code.indexOf("function BookBundle("));
  expect(stack).toContain('className="shelf-story-tag"');
  expect(stack).toContain("takeFrom(book, top)");
  expect(stack).not.toMatch(/openMenuAt|armMenu|loadMenu/);
  expect(code).not.toContain("openMenuAt");
});
