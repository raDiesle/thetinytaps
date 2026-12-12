import { readFileSync } from "node:fs";
import { expect, test } from "bun:test";

const playing = readFileSync("src/styles/playing.css", "utf8");
const code = readFileSync("src/components/PlayOptions.tsx", "utf8");

// A game with many ways to play behind ⚙️ shows so as play starts: the gear comes in bigger and shrinks onto its note,
// once (user feedback, December 2026). The note of words under it that did this before („Hier lässt sich viel
// einstellen“) covered the child's picture and was taken out: never a note of words there again.
test("⚙️ of a game with many options comes in big and shrinks, with no note of words", () => {
  const rule = playing.match(/\.play-options-corner\[data-intro\]\s*\{([^}]*)\}/)?.[1] ?? "";
  const animation = rule.match(/animation:\s*([^;]+);/)?.[1] ?? "";
  expect(animation).toContain("play-options-grow");
  expect(animation).not.toContain("infinite");
  // It starts bigger and ends at the note's own size.
  expect(playing).toMatch(/@keyframes play-options-grow \{\s*0%[^}]*scale: 1\.\d+;[\s\S]*?100% \{[^}]*scale: 1;/);
  expect(code).toContain("data-intro");
  expect(code).toMatch(/intro\?: boolean/);
  expect(playing + readFileSync("src/styles/book.css", "utf8")).not.toContain("play-options-intro");
});

test("Buchstaben & Zahlen's ⚙️ comes in big as play starts", () => {
  expect(readFileSync("src/games/letters/LettersGame.tsx", "utf8")).toMatch(/<PlayOptions intro>/);
});
