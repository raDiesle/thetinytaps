import { beforeAll, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadEveryText } from "@/content/texts";
import { storyIn } from "@/games/adventure/stories/story";
import { TREASURE_ISLAND } from "@/games/adventure/stories/treasureIsland";
import { storyTimes } from "@/games/adventure/three/player";
import { heavyTest } from "@/heavyTest";
import { chapterList, MIN_CHAPTER_SECONDS, srt } from "../captions";
import { PINBOARD_SECONDS } from "../outro/pinboard";
import { type Hearing, hearStory } from "./hearing";
import { hasRecording } from "./sound";
import {
  chapters,
  type IslandVideo,
  islandVideo,
  paperAt,
  partAt,
  SEAM_SECONDS,
  STORY_CHAPTERS,
  STORY_START,
  speakingAt,
  THUMBNAIL_AT,
  VIDEO_LANGUAGES,
  type VideoLanguage,
} from "./timeline";

beforeAll(() => Promise.all(VIDEO_LANGUAGES.map(loadEveryText)));

const storyOf = (language: VideoLanguage) => storyIn(TREASURE_ISLAND, language);

// Each line is taken as a second long here (the page measures the recordings).
const heard = (language: VideoLanguage, hearing: Hearing): IslandVideo =>
  islandVideo(
    language,
    storyTimes(storyOf(language)),
    hearing.lines.map((line) => ({ at: line.at, seconds: 1, text: line.text })),
  );
const silent = (language: VideoLanguage) => islandVideo(language, storyTimes(storyOf(language)), []);

for (const language of VIDEO_LANGUAGES)
  heavyTest(`${language}: everything Tapsi says has its recording in that language and stands in the subtitles`, () => {
    const story = storyOf(language);
    const hearing = hearStory(story);
    const video = heard(language, hearing);
    expect(hearing.lines.length).toBeGreaterThan(80);
    const srtText = srt(video.said, video.videoSeconds);
    for (const line of hearing.lines) {
      expect(hasRecording(line.text, language), `${language}: ${line.text}`).toBe(true);
      expect(srtText).toContain(line.text);
    }
    // The story's world is heard too, and Kiki never chirps twice in a short while.
    expect(hearing.cues.length).toBeGreaterThan(50);
    const tweets = hearing.cues.filter((cue) => cue.cue === "tweet").map((cue) => cue.at);
    for (let i = 1; i < tweets.length; i++) expect(tweets[i]! - tweets[i - 1]!).toBeGreaterThanOrEqual(12);
    expect(speakingAt(video, hearing.lines[0]!.at + 0.5)).toBe(true);
  });

test("the story begins as the intro's book lies open, runs whole, and the paper fades into the pin board only at its seam", () => {
  const video = silent("en");
  expect(partAt(video, STORY_START - 0.01).part).toBe("intro");
  expect(partAt(video, STORY_START)).toEqual({ part: "story", t: 0 });
  expect(video.outroStart).toBeCloseTo(STORY_START + storyTimes(storyOf("en")).total, 6);
  expect(partAt(video, video.outroStart).part).toBe("outro");
  expect(video.videoSeconds).toBeCloseTo(video.outroStart + PINBOARD_SECONDS, 6);
  expect(paperAt(video, STORY_START)).toBe(0);
  expect(paperAt(video, video.outroStart)).toBe(1);
  expect(paperAt(video, video.outroStart - SEAM_SECONDS - 0.01)).toBe(0);
  expect(paperAt(video, video.outroStart + SEAM_SECONDS + 0.01)).toBe(0);
});

test("a last line running over the story's end is heard out before the pin board", () => {
  const times = storyTimes(storyOf("en"));
  const video = islandVideo("en", times, [{ at: times.total - 1, seconds: 4, text: "Bye" }]);
  expect(video.outroStart).toBeGreaterThan(STORY_START + times.total + 3);
});

test.each([...VIDEO_LANGUAGES])("%s: the chapters are long enough for YouTube as they are and follow the story's steps", (language) => {
  const video = silent(language);
  const marks = chapters(video);
  expect(marks[0]!.at).toBe(0);
  for (let i = 1; i < marks.length; i++) expect(marks[i]!.at - marks[i - 1]!.at, marks[i - 1]!.title).toBeGreaterThanOrEqual(MIN_CHAPTER_SECONDS);
  expect(chapterList(marks, video.videoSeconds)).toHaveLength(STORY_CHAPTERS.length + 1);
  for (const mark of marks.slice(0, -1)) if (["zh", "hi", "ar", "ru"].includes(language)) expect(mark.title).not.toMatch(/[a-z]/i);
});

test("the thumbnail's moment is Tapsi waving to Kiki, the story's first step", () => {
  const { starts } = storyTimes(storyOf("en"));
  expect(THUMBNAIL_AT).toBeGreaterThan(starts[0]!);
  expect(THUMBNAIL_AT).toBeLessThan(starts[1]!);
});

test("the page lays out the story only once the video's language's texts are loaded", () => {
  // Without them every language but German would be told in German and find no recording of its own.
  expect(readFileSync(join(import.meta.dir, "IslandVideo.tsx"), "utf8")).toContain("loadEveryText(language)");
});
