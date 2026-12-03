import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chapterList, MIN_CHAPTER_SECONDS, MIN_CHAPTERS, srt } from "../captions";
import { SUNG_LINES, sungLines } from "./lyrics";
import { plops } from "./sound";
import { thumbnailWords } from "./TidySongScene";
import { chapters, paperAt, partAt, ROOM_START, SEAM_SECONDS, tidyVideo, VIDEO_LANGUAGES } from "./timeline";

// Every app language has its video (user request, 3 December 2026), each with its own song: the checks run for all.
const VIDEOS = VIDEO_LANGUAGES.map(tidyVideo);

test.each(VIDEOS)("$language: the song rings out within its file: the room's end and its „Geschafft!“ lie before the pin board", (video) => {
  expect(video.song.file).toBe(`musik-aufraeumzeit-5-${video.language}.mp3`);
  expect(video.song.measured.done).toBeLessThan(video.songSeconds);
  expect(video.song.measured.countdown).toBeLessThan(video.song.measured.done);
  expect(video.outroStart).toBeCloseTo(ROOM_START + video.songSeconds, 6);
});

test.each(VIDEOS)("$language: every part takes its turn; the paper lies over the pin board's seam only – the book opens straight into the room", (video) => {
  const end = video.outroStart;
  expect(partAt(video, 0).part).toBe("intro");
  expect(partAt(video, ROOM_START - 0.01).part).toBe("intro");
  expect(partAt(video, ROOM_START)).toEqual({ part: "room", t: 0 });
  expect(partAt(video, end - 0.01).part).toBe("room");
  expect(partAt(video, end).part).toBe("outro");
  expect(partAt(video, video.videoSeconds + 5).part).toBe("outro");
  expect(paperAt(video, end)).toBe(1);
  expect(paperAt(video, end - SEAM_SECONDS)).toBe(0);
  expect(paperAt(video, end + SEAM_SECONDS)).toBe(0);
  for (let t = 0; t <= ROOM_START + 1; t += 0.05) expect(paperAt(video, t)).toBe(0);
  expect(paperAt(video, 150)).toBe(0);
  expect(paperAt(video, video.videoSeconds)).toBe(0);
});

test.each(VIDEOS)("$language: YouTube shows every chapter: one per place, the count and the pin board, each at least ten seconds", (video) => {
  const marks = chapters(video);
  expect(marks).toHaveLength(video.song.measured.blocks.length + 3);
  const list = chapterList(marks, video.videoSeconds);
  expect(list).toEqual(marks);
  expect(list.length).toBeGreaterThanOrEqual(MIN_CHAPTERS);
  for (let i = 0; i < list.length; i++) {
    expect((list[i + 1]?.at ?? video.videoSeconds) - list[i].at).toBeGreaterThanOrEqual(MIN_CHAPTER_SECONDS);
  }
});

test.each(VIDEOS)("$language: the sung lines run in order within the song, a line starting where each measured part begins", (video) => {
  const lines = SUNG_LINES[video.language];
  let last = 0;
  for (const line of lines) {
    expect(line.from).toBeGreaterThanOrEqual(last);
    expect(line.to).toBeGreaterThan(line.from);
    expect(line.to).toBeLessThanOrEqual(video.songSeconds);
    last = line.from;
  }
  const near = (at: number) => Math.min(...lines.map((l) => Math.abs(l.from - at)));
  for (const block of video.song.measured.blocks) {
    expect(near(block.chorus)).toBeLessThan(1);
    expect(near(block.verse)).toBeLessThan(1);
  }
  expect(near(video.song.measured.countdown)).toBeLessThan(1);
  expect(near(video.song.measured.done)).toBeLessThan(1);
});

test("the German choruses sing the minutes their block has left", () => {
  const minutes = ["fünf", "vier", "drei", "zwei", "eine"];
  tidyVideo("de").song.measured.blocks.forEach((block, i) => {
    const sung = SUNG_LINES.de.filter((l) => l.text.startsWith("Noch ") && l.from >= block.chorus - 1);
    expect(sung[0]?.text).toContain(`Noch ${minutes[i]} Minute`);
  });
});

test.each(VIDEOS)("$language: the subtitles are timed in the video, not in the song, and none runs past its end", (video) => {
  const lines = sungLines(video.language, ROOM_START);
  expect(lines[0].at).toBeCloseTo(ROOM_START + SUNG_LINES[video.language][0].from, 6);
  const file = srt(lines, video.videoSeconds);
  expect(file.split("\n\n").filter(Boolean)).toHaveLength(lines.length);
  expect(lines.at(-1)!.at + lines.at(-1)!.seconds).toBeLessThan(video.videoSeconds);
});

test.each(VIDEOS)("$language: the thumbnail's words are the song's name and its length, from the intro's cover", (video) => {
  const [name, time] = thumbnailWords(video.language);
  expect(name.length).toBeGreaterThan(2);
  expect(time).toContain("5");
});

test.each(VIDEOS)("$language: the toys' plops come as in the Timer: spaced, and only while the room is tidied", (video) => {
  const at = plops(video);
  expect(at.length).toBeGreaterThan(10);
  for (let i = 1; i < at.length; i++) expect(at[i] - at[i - 1]).toBeGreaterThanOrEqual(2.5);
  expect(at.at(-1)!).toBeLessThanOrEqual(video.song.measured.done);
});

test("the room fills the picture without the Timer's bar and digits: YouTube's player shows the time (user request, 2 December 2026)", () => {
  const room = readFileSync(join(import.meta.dir, "RoomPart.tsx"), "utf8");
  for (const part of ["TimeBar", "TimeShownNote", "tm-with-bar"]) expect(room).not.toContain(part);
});

// Tests load every language's texts up front, the rendered page only the app language's: the video's description for
// YouTube came out in English for Chinese, Hindi and Arabic until the page loaded its video's language (3 December 2026).
test("the video page loads its language's texts before the render starts", () => {
  const page = readFileSync(join(import.meta.dir, "TidySongVideo.tsx"), "utf8");
  expect(page).toContain("loadTexts(video.language)");
});

test.each(VIDEOS)("$language: the text for YouTube is all in its language", async (video) => {
  const { tidySongFiles } = await import("./TidySongVideo");
  const text = tidySongFiles(video)["youtube.txt"];
  const prefix = video.language === "de" ? "" : `/${video.language}`;
  expect(text).toContain(`▶ https://www.littlestepstogrow.com${prefix}/timer/`);
  if (video.language !== "en") expect(text).not.toContain("A five-minute tidy-up song");
});
