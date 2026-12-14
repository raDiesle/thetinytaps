import { beforeAll, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { StoryTranslation } from "@/components/ChapterBook";
import { byLanguage, loadEveryText } from "@/content/texts";
import { PACIFIER_STORY } from "@/games/pacifierstory/pacifierStory";
import { chapterList, MIN_CHAPTERS, srt } from "../captions";
import { BOOK_INTRO_SECONDS } from "../intro/bookIntro";
import { PINBOARD_SECONDS } from "../outro/pinboard";
import { hasRecording } from "./sound";
import {
  AFTER,
  chapters,
  fairyVideo,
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

const TRANSLATIONS = byLanguage((texts) => texts.pacifierStory);
const translationOf = (language: string) => (TRANSLATIONS as Record<string, StoryTranslation | undefined>)[language];

beforeAll(() => Promise.all(VIDEO_LANGUAGES.map(loadEveryText)));

// Every line is taken as four seconds long here (the page measures the recordings).
const LINE = 4;
const videoIn = (language: (typeof VIDEO_LANGUAGES)[number]) => fairyVideo(language, readPages(language, translationOf(language)), () => LINE);
const PAGE_COUNT = PACIFIER_STORY.reduce((n, chapter) => n + chapter.pages.length, 0);

test.each(VIDEO_LANGUAGES)("%s: every page of the story is read in its language, from its own recording", (language) => {
  const pages = readPages(language, translationOf(language));
  expect(pages).toHaveLength(PAGE_COUNT);
  for (const page of pages) {
    if (language !== "de") expect(page.text, `${language} ${page.id}`).toBe(translationOf(language)!.pages[page.id]!);
    // A page without its recording would stand silent: the story is recorded in every app language (23 November 2026).
    expect(hasRecording(page.text, language), `${language} ${page.id}: ${page.text}`).toBe(true);
  }
});

test.each(VIDEO_LANGUAGES)("%s: the pages follow each other with a turn between, each read after a breath and looked at after", (language) => {
  const video = videoIn(language);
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

test("the story begins as the intro's book lies open, on its first page with no turn and no paper", () => {
  const video = videoIn("en");
  expect(STORY_START).toBe(BOOK_INTRO_SECONDS);
  expect(partAt(video, STORY_START - 0.01).part).toBe("intro");
  expect(partAt(video, STORY_START).part).toBe("story");
  expect(paperAt(video, STORY_START)).toBe(0);
  expect(pagesAt(video, 0)).toEqual({ page: { id: video.pages[0]!.id, scale: 1, origin: expect.any(String) } });
});

test("a page turns over the one before from lifted to lying flat, and the camera never jumps", () => {
  const video = videoIn("en");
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

test.each(VIDEO_LANGUAGES)("%s: the paper fades into the pin board only at its seam", (language) => {
  const video = videoIn(language);
  expect(paperAt(video, video.outroStart)).toBe(1);
  expect(paperAt(video, video.outroStart - SEAM_SECONDS - 0.01)).toBe(0);
  expect(paperAt(video, video.outroStart + SEAM_SECONDS + 0.01)).toBe(0);
  expect(partAt(video, video.outroStart).part).toBe("outro");
});

test.each(VIDEO_LANGUAGES)("%s: the chapters are the story's own, in its language, and the pin board", (language) => {
  const video = videoIn(language);
  const marks = chapters(video);
  expect(marks).toHaveLength(PACIFIER_STORY.length + 1);
  expect(marks[0]!.at).toBe(0);
  for (const [i, chapter] of PACIFIER_STORY.entries()) {
    const title = language === "de" ? chapter.title : translationOf(language)!.chapters[chapter.id];
    expect(marks[i]!.title, `${language} ${chapter.id}`).toBe(title!);
  }
  expect(marks.at(-1)!.at).toBe(video.outroStart);
  for (let i = 1; i < marks.length; i++) expect(marks[i]!.at).toBeGreaterThan(marks[i - 1]!.at);
  expect(chapterList(marks, video.videoSeconds).length).toBeGreaterThanOrEqual(MIN_CHAPTERS);
});

test.each(VIDEO_LANGUAGES)("%s: the subtitles hold every sentence read, in its language, while it is read", (language) => {
  const video = videoIn(language);
  const lines = readLines(video);
  expect(lines).toHaveLength(PAGE_COUNT);
  for (const [i, line] of lines.entries()) {
    expect(line.text).toBe(video.pages[i]!.text);
    expect(line.at).toBeCloseTo(STORY_START + video.pages[i]!.said, 6);
    if (i > 0) expect(line.at).toBeGreaterThan(lines[i - 1]!.at + lines[i - 1]!.seconds);
  }
  expect(srt(lines, video.videoSeconds)).toContain(video.pages[0]!.text);
});

test("the page lays out the story only once the video's language's texts are loaded", () => {
  // Without them every page but the German ones would fall back to German and find no recording in its language.
  const page = readFileSync(join(import.meta.dir, "FairyStoryVideo.tsx"), "utf8");
  expect(page).toContain("loadTexts(language)");
});
