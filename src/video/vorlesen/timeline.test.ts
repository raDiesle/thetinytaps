import { beforeAll, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadEveryText } from "@/content/texts";
import { chapterList, MIN_CHAPTERS, srt } from "../captions";
import { BOOK_INTRO_SECONDS } from "../intro/bookIntro";
import { PINBOARD_SECONDS } from "../outro/pinboard";
import { READ_ALOUD_BOOKS, type ReadAloudBook } from "./books";
import { hasRecording } from "./sound";
import {
  AFTER,
  chapters,
  storyVideo,
  LEAD,
  MIN_PAGE,
  paperAt,
  partAt,
  readLines,
  readPages,
  SEAM_SECONDS,
  STORY_START,
  pagesAt,
  TURN,
  VIDEO_LANGUAGES,
} from "./timeline";

beforeAll(() => Promise.all(VIDEO_LANGUAGES.map(loadEveryText)));

// Every line is taken as four seconds long here (the page measures the recordings).
const LINE = 4;
type Language = (typeof VIDEO_LANGUAGES)[number];
const videoIn = (book: ReadAloudBook, language: Language) => storyVideo(book, language, readPages(book, language), () => LINE);
const pageCount = (book: ReadAloudBook) => book.story.reduce((n, chapter) => n + chapter.pages.length, 0);

/** Every book in every language, as `test.each` takes them. */
const EVERY = READ_ALOUD_BOOKS.flatMap((book) => VIDEO_LANGUAGES.map((language) => [book.name, language, book] as const));

test.each(EVERY)("%s, %s: every page of the story is read in its language, from its own recording, over its own picture", (_, language, book) => {
  const pages = readPages(book, language);
  expect(pages).toHaveLength(pageCount(book));
  for (const page of pages) {
    if (language !== "de") expect(page.text, `${language} ${page.id}`).toBe(book.translations[language]!.pages[page.id]!);
    // A page without its recording would stand silent: each book is recorded in every app language (23 November 2026).
    expect(hasRecording(book, page.text, language), `${language} ${page.id}: ${page.text}`).toBe(true);
    // A page without its picture would show the paper behind it.
    expect(book.pictures.has(page.id), `${book.name} ${page.id}`).toBe(true);
  }
});

test.each(READ_ALOUD_BOOKS.map((book) => [book.name, book] as const))("%s: its thumbnail shows one of its pages", (_, book) => {
  expect(readPages(book, "de").map((page) => page.id)).toContain(book.thumbnailPage);
});

test.each(EVERY)("%s, %s: the pages follow each other with a turn between, each read after a breath and looked at after", (_, language, book) => {
  const video = videoIn(book, language);
  expect(video.pages[0]!.from).toBe(0);
  for (const [i, page] of video.pages.entries()) {
    expect(page.said).toBeCloseTo(page.from + LEAD, 6);
    expect(page.until - page.from).toBeGreaterThanOrEqual(MIN_PAGE);
    expect(page.until).toBeGreaterThanOrEqual(page.said + page.seconds + AFTER);
    if (i > 0) expect(page.from).toBeCloseTo(video.pages[i - 1]!.until + TURN, 6);
  }
  expect(video.outroStart).toBeCloseTo(STORY_START + video.pages.at(-1)!.until, 6);
  expect(video.videoSeconds).toBeCloseTo(video.outroStart + PINBOARD_SECONDS, 6);
});

test.each(READ_ALOUD_BOOKS.map((book) => [book.name, book] as const))(
  "%s: the story begins as the intro's book lies open, on its first page with no turn and no paper",
  (_, book) => {
    const video = videoIn(book, "en");
    expect(STORY_START).toBe(BOOK_INTRO_SECONDS);
    expect(partAt(video, STORY_START - 0.01).part).toBe("intro");
    expect(partAt(video, STORY_START).part).toBe("story");
    expect(paperAt(video, STORY_START)).toBe(0);
    expect(pagesAt(video, 0)).toEqual({ page: { id: video.pages[0]!.id, scale: 1, origin: expect.any(String) } });
  },
);

test("a page turns over the one before from lifted to lying flat, and the camera never jumps", () => {
  const video = videoIn(READ_ALOUD_BOOKS[0]!, "en");
  const [first, second] = video.pages;
  const before = pagesAt(video, first!.until - 0.001);
  const lifted = pagesAt(video, first!.until);
  const half = pagesAt(video, first!.until + TURN / 2);
  const down = pagesAt(video, first!.until + TURN);
  expect(before.turning).toBeUndefined();
  expect(lifted.turning?.turn).toBe(0);
  expect(lifted.page.id).toBe(first!.id);
  expect(half.turning?.page.id).toBe(second!.id);
  expect(half.turning?.turn).toBeCloseTo(0.5, 6);
  expect(down.turning).toBeUndefined();
  expect(down.page.id).toBe(second!.id);
  // The turning page arrives still at its start, so it lies down just as it then begins to grow.
  expect(half.turning?.page.scale).toBe(1);
  expect(down.page.scale).toBe(1);
  expect(Math.abs(before.page.scale - lifted.page.scale)).toBeLessThan(0.001);
});

test.each(EVERY)("%s, %s: the paper fades into the pin board only at its seam", (_, language, book) => {
  const video = videoIn(book, language);
  expect(paperAt(video, video.outroStart)).toBe(1);
  expect(paperAt(video, video.outroStart - SEAM_SECONDS - 0.01)).toBe(0);
  expect(paperAt(video, video.outroStart + SEAM_SECONDS + 0.01)).toBe(0);
  expect(partAt(video, video.outroStart).part).toBe("outro");
});

test.each(EVERY)("%s, %s: the chapters are the story's own, in its language, and the pin board", (_, language, book) => {
  const video = videoIn(book, language);
  const marks = chapters(video);
  expect(marks).toHaveLength(book.story.length + 1);
  expect(marks[0]!.at).toBe(0);
  for (const [i, chapter] of book.story.entries()) {
    const title = language === "de" ? chapter.title : book.translations[language]!.chapters[chapter.id];
    expect(marks[i]!.title, `${language} ${chapter.id}`).toBe(title!);
  }
  expect(marks.at(-1)!.at).toBe(video.outroStart);
  for (let i = 1; i < marks.length; i++) expect(marks[i]!.at).toBeGreaterThan(marks[i - 1]!.at);
  expect(chapterList(marks, video.videoSeconds).length).toBeGreaterThanOrEqual(MIN_CHAPTERS);
});

test.each(EVERY)("%s, %s: the subtitles hold every sentence read, in its language, while it is read", (_, language, book) => {
  const video = videoIn(book, language);
  const lines = readLines(video);
  expect(lines).toHaveLength(pageCount(book));
  for (const [i, line] of lines.entries()) {
    expect(line.text).toBe(video.pages[i]!.text);
    expect(line.at).toBeCloseTo(STORY_START + video.pages[i]!.said, 6);
    if (i > 0) expect(line.at).toBeGreaterThan(lines[i - 1]!.at + lines[i - 1]!.seconds);
  }
  expect(srt(lines, video.videoSeconds)).toContain(video.pages[0]!.text);
});

test("the page lays out the story only once the video's language's texts are loaded", () => {
  // Without them every page but the German ones would fall back to German and find no recording in its language.
  const page = readFileSync(join(import.meta.dir, "ReadAloudVideo.tsx"), "utf8");
  expect(page).toContain("loadEveryText(language)");
});
