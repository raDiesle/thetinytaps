import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { languagePrefix } from "@/content/seo";
import { SONG_PARTS } from "@/games/encourage/song";
import { PICTURES } from "@/games/encourage/poster";
import { SHORT_CANVAS } from "../canvas";
import { srt } from "../captions";
import { YOUTUBE_VIDEOS } from "../youtubeTexts";
import { PICTURE_BOTTOM, PICTURE_TOP } from "./EncourageShortScene";
import { SUNG_LINES } from "./lyrics";
import { BEFORE_VERSE, CHORUS_LINES, encourageShort, FADE_OUT, SHORT_NAME, shortLines } from "./short";
import { FADE_SECONDS, MAX_ZOOM, picturesAt, VIDEO_LANGUAGES } from "./timeline";

const SHORTS = VIDEO_LANGUAGES.map((language) => encourageShort(language));

test("there is a Short in every language whose song is there", () => {
  expect(SHORTS.map((s) => s.language)).toEqual([...VIDEO_LANGUAGES]);
});

test.each(SHORTS)("$language: the Short is the whole chorus and nothing of the verse, short enough for a loop", (short) => {
  const lines = SUNG_LINES[short.language];
  expect(short.songFrom).toBeLessThan(lines[0]!.from);
  expect(short.songUntil).toBeGreaterThan(lines[CHORUS_LINES - 1]!.to);
  expect(short.songUntil).toBeLessThanOrEqual(SONG_PARTS[short.language]![1]! - BEFORE_VERSE + 1e-9);
  expect(short.seconds).toBeGreaterThan(10);
  expect(short.seconds).toBeLessThan(30);
});

test.each(SHORTS)("$language: the hug comes first, then „so glad you're here“, and the hug again at the end, so the loop runs on", (short) => {
  expect(short.shows.map((s) => s.id)).toEqual(["love", "glad", "love"]);
  expect(short.shows[0]!.from).toBe(0);
  expect(short.shows.at(-1)!.from).toBeCloseTo(short.seconds - FADE_OUT, 6);
  // Each picture stands whole for a moment before the next fades in: never a picture fading out as it comes.
  for (let i = 1; i < short.shows.length; i++) expect(short.shows[i]!.from - short.shows[i - 1]!.from).toBeGreaterThan(FADE_SECONDS);
  // The last frame is the first picture whole again, as the loop starts.
  const last = picturesAt(short, short.seconds);
  expect(last.at(-1)).toMatchObject({ id: "love", opacity: 1 });
  for (let t = 0; t <= short.seconds; t += 0.25) for (const picture of picturesAt(short, t)) expect(picture.scale).toBeLessThanOrEqual(1 + MAX_ZOOM);
  for (const show of short.shows) expect(PICTURES.get(show.id)).toBeTruthy();
});

test.each(SHORTS)("$language: the subtitles are the chorus, timed in the Short, none running past its end", (short) => {
  const lines = shortLines(short);
  expect(lines).toHaveLength(CHORUS_LINES);
  expect(lines[0]!.at).toBeCloseTo(SUNG_LINES[short.language][0]!.from - short.songFrom, 6);
  for (const line of lines) expect(line.at + line.seconds).toBeLessThanOrEqual(short.seconds + 1e-9);
  expect(srt(lines, short.seconds).split("\n\n").filter(Boolean)).toHaveLength(CHORUS_LINES);
});

test("the Short is upright and its picture lies clear of YouTube's buttons at the top and its title at the foot", () => {
  expect(SHORT_CANVAS.height / SHORT_CANVAS.width).toBeCloseTo(16 / 9, 6);
  expect(PICTURE_TOP).toBeGreaterThan(SHORT_CANVAS.height * 0.15);
  expect(PICTURE_BOTTOM).toBeLessThan(SHORT_CANVAS.height * 0.72);
});

test.each(SHORTS)("$language: its text for YouTube is in its language, leads to the poster's page and has no chapters", async (short) => {
  const { encourageShortFiles } = await import("./EncourageSongVideo");
  const text = encourageShortFiles(short)["youtube.txt"]!;
  expect(text).toContain(`▶ https://www.littlestepstogrow.com${languagePrefix(short.language)}/mutmach-saetze/`);
  expect(text).toContain(YOUTUBE_VIDEOS[SHORT_NAME].about[short.language]);
  expect(text).toContain("=== BESCHREIBUNG ===\n");
  expect(text).not.toContain("-vorschaubild.jpg");
});

test("the tool renders the Short upright from the long video's page", () => {
  const tool = readFileSync(join(import.meta.dir, "../../../tools/video.ts"), "utf8");
  expect(tool).toContain(`"${SHORT_NAME}": { path: "/management/video-mutmachlied/", query: { short: "" }, upright: true }`);
});
