import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chapterList, MIN_CHAPTER_SECONDS, MIN_CHAPTERS, srt } from "../captions";
import { sungLines, SUNG_LINES } from "./lyrics";
import { PLOPS } from "./sound";
import { chapters, OUTRO_START, paperAt, partAt, ROOM_START, SEAM_SECONDS, SONG, SONG_SECONDS, VIDEO_SECONDS } from "./timeline";

test("the song rings out within its file: the room's end and „Geschafft!“ lie before the pin board", () => {
  expect(SONG.measured.done).toBeLessThan(SONG_SECONDS);
  expect(SONG.measured.countdown).toBeLessThan(SONG.measured.done);
  expect(OUTRO_START).toBeCloseTo(ROOM_START + SONG_SECONDS, 6);
});

test("every part takes its turn; the paper lies over the pin board's seam only – the book opens straight into the room", () => {
  expect(partAt(0).part).toBe("intro");
  expect(partAt(ROOM_START - 0.01).part).toBe("intro");
  expect(partAt(ROOM_START)).toEqual({ part: "room", t: 0 });
  expect(partAt(OUTRO_START - 0.01).part).toBe("room");
  expect(partAt(OUTRO_START).part).toBe("outro");
  expect(partAt(VIDEO_SECONDS + 5).part).toBe("outro");
  expect(paperAt(OUTRO_START)).toBe(1);
  expect(paperAt(OUTRO_START - SEAM_SECONDS)).toBe(0);
  expect(paperAt(OUTRO_START + SEAM_SECONDS)).toBe(0);
  for (let t = 0; t <= ROOM_START + 1; t += 0.05) expect(paperAt(t)).toBe(0);
  expect(paperAt(150)).toBe(0);
  expect(paperAt(VIDEO_SECONDS)).toBe(0);
});

test("YouTube shows every chapter: one per place, the count and the pin board, each at least ten seconds", () => {
  const marks = chapters();
  expect(marks).toHaveLength(SONG.measured.blocks.length + 3);
  const list = chapterList(marks, VIDEO_SECONDS);
  expect(list).toEqual(marks);
  expect(list.length).toBeGreaterThanOrEqual(MIN_CHAPTERS);
  for (let i = 0; i < list.length; i++) {
    expect((list[i + 1]?.at ?? VIDEO_SECONDS) - list[i].at).toBeGreaterThanOrEqual(MIN_CHAPTER_SECONDS);
  }
});

test("the sung lines run in order within the song, and each chorus sings the minutes its block has left", () => {
  let last = 0;
  for (const line of SUNG_LINES) {
    expect(line.from).toBeGreaterThanOrEqual(last);
    expect(line.to).toBeGreaterThan(line.from);
    expect(line.to).toBeLessThanOrEqual(SONG_SECONDS);
    last = line.from;
  }
  const minutes = ["fünf", "vier", "drei", "zwei", "eine"];
  SONG.measured.blocks.forEach((block, i) => {
    const sung = SUNG_LINES.filter((l) => l.text.startsWith("Noch ") && l.from >= block.chorus - 1);
    expect(sung[0]?.text).toContain(`Noch ${minutes[i]} Minute`);
  });
  const done = SUNG_LINES.find((l) => l.text.startsWith("Geschafft"));
  expect(done?.from).toBeCloseTo(SONG.measured.done, 0);
});

test("the subtitles are timed in the video, not in the song, and none runs past its end", () => {
  const lines = sungLines(ROOM_START);
  expect(lines[0].at).toBeCloseTo(ROOM_START + SUNG_LINES[0].from, 6);
  const file = srt(lines, VIDEO_SECONDS);
  expect(file.split("\n\n").filter(Boolean)).toHaveLength(SUNG_LINES.length);
  expect(lines.at(-1)!.at + lines.at(-1)!.seconds).toBeLessThan(VIDEO_SECONDS);
});

test("the toys' plops come as in the Timer: spaced, and only while the room is tidied", () => {
  expect(PLOPS.length).toBeGreaterThan(10);
  for (let i = 1; i < PLOPS.length; i++) expect(PLOPS[i] - PLOPS[i - 1]).toBeGreaterThanOrEqual(2.5);
  expect(PLOPS.at(-1)!).toBeLessThanOrEqual(SONG.measured.done);
});

test("the room fills the picture without the Timer's bar and digits: YouTube's player shows the time (user request, 2 December 2026)", () => {
  const room = readFileSync(join(import.meta.dir, "RoomPart.tsx"), "utf8");
  for (const part of ["TimeBar", "TimeShownNote", "tm-with-bar"]) expect(room).not.toContain(part);
});
