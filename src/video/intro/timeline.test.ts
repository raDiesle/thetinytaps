import { expect, test } from "bun:test";
import { CANVAS } from "../canvas";
import { PINBOARD_BEATS } from "../outro/pinboard";
import { BOOK, BOOK_BEATS, BOOK_INTRO_SECONDS, bookIntroPose } from "./bookIntro";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { INTRO_SOUND_END } from "./introSound";
import { BEATS, bookPose, HERO, SHELF_BOOK_SECONDS } from "./timeline";

test("the intro's book is big and alone, shut for about four seconds before it opens (user request, 1 December 2026)", () => {
  expect(BOOK.width).toBeGreaterThanOrEqual(CANVAS.width * 0.7);
  expect(BOOK.height).toBeLessThan(CANVAS.height - 120);
  expect(BOOK_BEATS.open[0]).toBeGreaterThanOrEqual(4);
  for (let t = 0; t < BOOK_BEATS.open[0]; t += 0.1) expect(bookIntroPose(t).cover).toBe(0);
  // The cover's tracks and stamp move as on the outro's sheet, so both videos look alike.
  expect(BOOK_BEATS.paws).toEqual(PINBOARD_BEATS.paws);
  expect(BOOK_BEATS.stamp).toEqual(PINBOARD_BEATS.stamp);
});

test("it ends as the first page fills the picture exactly, and the video starts at once – no screen about the site after it", () => {
  const end = bookIntroPose(BOOK_INTRO_SECONDS);
  expect(end.cover).toBe(180);
  expect(BOOK.width * end.scale).toBeCloseTo(CANVAS.width, 3);
  expect(BOOK.height * end.scale).toBeCloseTo(CANVAS.height, 3);
  expect(BOOK_INTRO_SECONDS - BOOK_BEATS.zoom[1]).toBeLessThanOrEqual(0.2);
  expect(BOOK_BEATS.zoom[0]).toBeGreaterThan(BOOK_BEATS.open[0]);
  expect(INTRO_SOUND_END).toBeLessThanOrEqual(BOOK_INTRO_SECONDS);
});

/** The shelf book's first page on the canvas at second `t` (its pages' box, scaled round its centre). */
function pageBox(t: number) {
  const pose = bookPose(t);
  const width = HERO.width * pose.scale;
  const height = HERO.height * pose.scale;
  return { left: pose.x - width / 2, right: pose.x + width / 2, top: pose.y - height / 2, bottom: pose.y + height / 2 };
}

test("the outro „Regal“: the name is printed only once the shelf book's first page fills the whole picture", () => {
  for (let t = BEATS.letters[0]; t <= SHELF_BOOK_SECONDS; t += 0.05) {
    const page = pageBox(t);
    expect(page.left).toBeLessThanOrEqual(0);
    expect(page.right).toBeGreaterThanOrEqual(CANVAS.width);
    expect(page.top).toBeLessThanOrEqual(0);
    expect(page.bottom).toBeGreaterThanOrEqual(CANVAS.height);
  }
});

test("the shelf book starts in its place on the shelf, closed and upright", () => {
  expect(bookPose(0)).toEqual({ x: HERO.x + HERO.width / 2, y: HERO.y + HERO.height / 2, scale: 1, tip: 0, cover: 0 });
  for (const [from, to] of Object.values(BEATS)) {
    expect(from).toBeLessThan(to);
    expect(to).toBeLessThanOrEqual(SHELF_BOOK_SECONDS);
  }
});

test("until it opens, the book stands still from the very first frame: no fade from paper, no camera coming closer, no drifting clouds (user feedback, 2 December 2026)", () => {
  for (let t = 0; t < BOOK_BEATS.open[0]; t += 0.05) expect(bookIntroPose(t)).toEqual({ scale: 1, cover: 0 });
  const read = (file: string) => readFileSync(join(import.meta.dir, file), "utf8");
  // The first frame – the one YouTube shows before the video plays – is the book, never white paper.
  expect(read("BookIntroScene.tsx")).not.toContain("vi-paper-fade");
  expect(Object.keys(BOOK_BEATS).sort()).toEqual(["open", "paws", "stamp", "zoom"]);
  // The clouds stand where they are: nothing on the cover moves with `t` but the tracks and the stamp.
  expect(read("CoverFront.tsx")).not.toMatch(/--d[xy]|drift/i);
});
