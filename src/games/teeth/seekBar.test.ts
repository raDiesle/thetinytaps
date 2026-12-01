import { expect, test } from "bun:test";
import { type BarBox, GROOVE_SLOP_PX, pressedSection } from "./seekBar";

/** A box `width` wide and `height` tall at `left`, `top`. */
const box = (left: number, top: number, width: number, height: number): BarBox => ({ left, top, right: left + width, bottom: top + height });

// The bar as it stands beside a picture held sideways: three phases before the song in a frame, two steps in the song's
// frame, one phase after it; the grooves in one lane at x 80–94, the frames from x 18 to 134.
const grooves = [box(80, 30, 14, 20), box(80, 55, 14, 20), box(80, 80, 14, 20), box(80, 120, 14, 14), box(80, 140, 14, 14), box(80, 180, 14, 20)];
const frames = [
  { box: box(18, 25, 116, 80), first: 0 },
  { box: box(18, 112, 116, 60), first: 3 },
  { box: box(18, 176, 116, 30), first: 5 },
];

// A tap on the progress bar starts the groove tapped from its beginning (user feedback, November 2026).
test("a press on a groove, or just beside it, plays that groove", () => {
  expect(pressedSection(87, 60, grooves, frames)).toBe(1);
  expect(pressedSection(87, 145, grooves, frames)).toBe(4);
  // Between two of the song's steps the nearer one.
  expect(pressedSection(87, 136, grooves, frames)).toBe(3);
  expect(pressedSection(87, 138.5, grooves, frames)).toBe(4);
  expect(pressedSection(94 + GROOVE_SLOP_PX, 90, grooves, frames)).toBe(2);
});

// The phases before and after the song got a frame like the song's, a tap on its surface playing its first part, so the
// song's beginning is one tap away (user request, 1 December 2026).
test("a press on a frame's surface beside its grooves plays the frame's first groove", () => {
  // The lion's symbol, left of its groove: the frame before the song, from eating.
  expect(pressedSection(40, 90, grooves, frames)).toBe(0);
  // The song's frame beside its last step: its first step, the song's beginning.
  expect(pressedSection(40, 147, grooves, frames)).toBe(3);
  expect(pressedSection(125, 165, grooves, frames)).toBe(3);
  expect(pressedSection(30, 200, grooves, frames)).toBe(5);
  // In the gap between two frames, the nearer frame.
  expect(pressedSection(40, 107, grooves, frames)).toBe(0);
  // Without frames the nearest groove.
  expect(pressedSection(40, 147, grooves, [])).toBe(4);
});

test("the progress bar seeks only to a groove's start", async () => {
  const play = await Bun.file("src/games/teeth/TeethPlay.tsx").text();
  const body = play.slice(play.indexOf("const seekFromPointer"), play.indexOf("useEffect(", play.indexOf("const seekFromPointer")));
  expect(body).toContain("segments[pressedSection(");
  expect(body).toContain(")][0];");
  expect(body).not.toMatch(/seek\(Math\.min\(start \+ k \* length/);
});

// A tap low on the sweets' groove once started only the monsters growing, the second part hidden in it: a tap plays the
// groove as it is seen from its start (user feedback, November 2026).
test("the sections are the bar's grooves as they are seen, not the parts inside them", async () => {
  const play = await Bun.file("src/games/teeth/TeethPlay.tsx").text();
  expect(play).toMatch(/const segments: \[number, number\]\[\] = \[\.\.\.tileParts, \.\.\.stepParts/);
  expect(play).toContain('querySelectorAll(".teeth-segment")');
});

// A step tapped on the bar while paused showed the one before (user feedback, November 2026): the clock lands on
// `introMs + start`, and `(introMs + start) - introMs` can come out a hair under `start`, so a phase reached by
// `brushed >= start` was not reached until the clock ran on. TeethPlay compares on the clock, summed as the bar's
// sections are, and a paused jump to another picture shows it at once (`sceneAfter` in scenes.tsx).
test("the part tapped while paused is the part shown", async () => {
  // Such sums really do lose the start: the reason the comparison is made on the clock.
  const introMs = 0.7;
  const start = 0.1;
  expect(introMs + start - introMs).toBeLessThan(start);
  const play = await Bun.file("src/games/teeth/TeethPlay.tsx").text();
  expect(play).toContain("elapsed >= introMs + at");
  expect(play).toContain("const pastEnd = (at: number) => elapsed >= introMs + totalMs + at;");
  expect(play).not.toMatch(/brushed >= (at|totalMs)\b/);
  expect(play).not.toContain("const after = brushed - totalMs");
});
