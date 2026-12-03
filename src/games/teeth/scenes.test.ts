import { expect, test } from "bun:test";
import { held, sceneAfter } from "./scenes";

// A phase tapped on the bar while paused showed the picture before it until the game went on: the slide to the new
// picture stood still on its first frame (user feedback, November 2026). Paused, the picture comes at once.
test("paused, a new picture comes at once with nothing sliding", () => {
  const shown = { key: "0-story", move: "", leaving: [] };
  expect(sceneAfter(shown, "0-lion", "fade", { kind: "story", node: "story" }, true)).toEqual({ key: "0-lion", move: "", leaving: [] });
  // A slide that was still running when the game paused goes too.
  const sliding = { key: "0-sink", move: "enter-down", leaving: [{ key: "0-story", kind: "story" as const, node: "story", move: "leave-down" }] };
  expect(sceneAfter(sliding, "0-lion", "fade", { kind: "sink", node: "sink" }, true)).toEqual({ key: "0-lion", move: "", leaving: [] });
});

test("playing, the old picture slides out while the new one slides in", () => {
  const shown = { key: "0-story", move: "", leaving: [] };
  expect(sceneAfter(shown, "0-sink", "down", { kind: "story", node: "story" }, false)).toEqual({
    key: "0-sink",
    move: "enter-down",
    leaving: [{ key: "0-story", kind: "story", node: "story", move: "leave-down" }],
  });
});

// Pausing toggled `paused` on the game's root, and rules like `.teeth-play.paused .origin *` (and other games' `.paused …
// *`, which the shelf preloads) had the browser restyle every element of the mirror at each tap that paused or went on:
// about 1300, 30 ms on an old phone (`bun run perf zaehne`, December 2026). A class toggled before a `*` lies only on
// the small pictures' wrappers, and the root's pause class is the game's own.
test("pausing restyles only what it pauses", async () => {
  const css = await Bun.file("src/games/teeth/teeth.css").text();
  const play = await Bun.file("src/games/teeth/TeethPlay.tsx").text();
  const selectors = css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split(/[{}]/)
    .filter((_, i) => i % 2 === 0)
    .flatMap((group) => group.split(","))
    .map((s) => s.trim());
  const universal = selectors.filter((s) => /(^|\s)\*$/.test(s));
  expect(universal.filter((s) => s.startsWith(".teeth-scene-held ")).length).toBe(4);
  for (const s of universal) expect(s).not.toContain(".teeth-play");
  // No rule's last part is a bare tag after the pause class: it would restyle every element of that kind.
  for (const s of selectors.filter((s) => s.includes(".teeth-on-hold"))) expect(s).toMatch(/\.[\w-]+$/);
  expect(css).not.toMatch(/\.paused\b/);
  expect(play).toContain('paused ? " teeth-on-hold" : ""');
  expect(held("mirror", true)).toBe(false);
  for (const kind of ["story", "sink", "lion", "spit"] as const) expect(held(kind, true)).toBe(true);
  expect(held("story", false)).toBe(false);
});
