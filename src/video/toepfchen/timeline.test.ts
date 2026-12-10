import { expect, test } from "bun:test";
import { STEPS, WAIT_SCENE_MS } from "@/games/potty/content";
import { VIDEO_LOOK_MS, VIDEO_TAIL_MS } from "@/games/potty/PottyPlay";
import { chapterList, MIN_CHAPTERS, srt } from "../captions";
import { SUNG_LINES, sungLines } from "./lyrics";
import { chapters, PAPER, paperAt, partAt, pottyVideo, SEAM_SECONDS, STORY_START, storyToVideo, VIDEO_LANGUAGES, videoLines } from "./timeline";

// Every app language has its potty video (Y-39, user request, 9 December 2026): the checks run for all of them, with
// every line taken as three seconds long (the page measures the recordings).
const LINE_MS = 3000;
const VIDEOS = VIDEO_LANGUAGES.map((language) => pottyVideo(language, () => LINE_MS));

test.each(VIDEOS)("$language: the story runs from eating to the party, each step after the one before", (video) => {
  const ids = video.steps.map((s) => s.id);
  expect(ids).toEqual(STEPS.slice(0, ids.length).map((s) => s.id));
  expect(ids[0]).toBe("eat");
  expect(ids.at(-1)).toBe("party");
  for (let i = 1; i < video.steps.length; i++) expect(video.steps[i].at).toBe(video.steps[i - 1].at + video.steps[i - 1].ms);
  expect(video.storyMs).toBe(video.steps.at(-1)!.at + video.steps.at(-1)!.ms);
  expect(video.outroStart).toBeCloseTo(storyToVideo(video.storyMs), 6);
});

test.each(VIDEOS)("$language: every step but sitting says its line and lasts past it; the waiting song plays alone", (video) => {
  for (const [i, step] of video.steps.entries()) {
    if (step.id === "sit") {
      expect(step.line).toBeNull();
      continue;
    }
    expect(step.line).toBeTruthy();
    const after = i === video.steps.length - 1 ? VIDEO_TAIL_MS : VIDEO_LOOK_MS;
    expect(step.ms).toBeGreaterThanOrEqual(LINE_MS + after);
  }
  expect(videoLines(video.language)).toHaveLength(video.steps.length - 1);
});

test.each(VIDEOS)("$language: Tapsi sits through a whole pass of the song; thoughts for pee and poop take turns in the bubble", (video) => {
  const sit = video.steps.find((s) => s.id === "sit")!;
  expect(video.sit).toEqual({ at: sit.at, end: sit.at + sit.ms });
  const pass = (video.loop.loopEnd - video.loop.loopStart) * 1000;
  expect(sit.ms).toBeGreaterThanOrEqual(pass - 1);
  expect(video.thoughts.length).toBeGreaterThan(2);
  for (const [k, thought] of video.thoughts.entries()) {
    expect(thought.at).toBeGreaterThan(video.sit.at);
    expect(thought.at).toBeLessThan(video.sit.end);
    if (k > 0) expect(thought.at - video.thoughts[k - 1].at).toBe(WAIT_SCENE_MS);
  }
  const needs = new Set(video.thoughts.map((t) => t.scene.need));
  expect(needs.has("pipi") && needs.has("kaka")).toBe(true);
  for (const mouse of video.mice) expect(mouse).toBeLessThan(video.sit.end);
});

test.each(VIDEOS)("$language: the book opens straight into the story, and the paper lies over the pin board's seam only", (video) => {
  expect(partAt(video, 0).part).toBe("intro");
  expect(partAt(video, STORY_START)).toEqual({ part: "story", t: 0 });
  expect(partAt(video, video.outroStart - 0.01).part).toBe("story");
  expect(partAt(video, video.outroStart).part).toBe("outro");
  expect(paperAt(video, STORY_START)).toBe(0);
  expect(paperAt(video, video.outroStart)).toBe(1);
  expect(paperAt(video, video.outroStart - SEAM_SECONDS)).toBe(0);
  expect(PAPER).toBe("#fffaf0");
});

test.each(VIDEOS)("$language: YouTube shows its chapters – at least three of ten seconds, the first at 0:00, the pin board last", (video) => {
  const marks = chapterList(chapters(video), video.videoSeconds);
  expect(marks.length).toBeGreaterThanOrEqual(MIN_CHAPTERS);
  expect(marks[0].at).toBe(0);
  expect(marks.at(-1)!.at).toBeCloseTo(video.outroStart, 6);
});

test.each(VIDEOS)("$language: the subtitles hold the sung lines while Tapsi sits, in order and never past the waiting", (video) => {
  expect(SUNG_LINES[video.language].length).toBeGreaterThan(4);
  const sung = sungLines(video);
  expect(sung.length).toBeGreaterThan(4);
  for (const [k, line] of sung.entries()) {
    expect(line.at).toBeGreaterThanOrEqual(storyToVideo(video.sit.at) - 1e-6);
    expect(line.at + line.seconds).toBeLessThanOrEqual(storyToVideo(video.sit.end) + 1e-6);
    expect(line.text.length).toBeGreaterThan(0);
    if (k > 0) expect(line.at).toBeGreaterThanOrEqual(sung[k - 1].at);
  }
  expect(srt(sung, video.videoSeconds).length).toBeGreaterThan(0);
});
