import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { languagePrefix } from "@/content/seo";
import { FEELING_SONGS } from "@/content/feelingSongDrafts";
import { PART_SENTENCES, SONG_LANGUAGES, SONG_PARTS, TURN_LEAD_S } from "@/games/encourage/song";
import { SENTENCES } from "@/games/encourage/content";
import { PICTURES } from "@/games/encourage/poster";
import { chapterList, MIN_CHAPTER_SECONDS, MIN_CHAPTERS, srt } from "../captions";
import { introVideo } from "../intro/videos";
import { SUNG_LINES, sungLines } from "./lyrics";
import { songUrl } from "./sound";
import { THUMBNAIL_PICTURE, thumbnailWords } from "./EncourageSongScene";
import {
  chapters,
  encourageVideo,
  FADE_SECONDS,
  LINE_SENTENCES,
  MAX_ZOOM,
  MIN_HOLD,
  paperAt,
  partAt,
  picturesAt,
  SEAM_SECONDS,
  SONG_SECONDS,
  SONG_START,
  SONG_WRITTEN,
  VIDEO_LANGUAGES,
  VIDEO_NAME,
} from "./timeline";

const VIDEOS = VIDEO_LANGUAGES.map((language) => encourageVideo(language));

// A new song file (Chinese, Hindi and Arabic wait for their download) makes a video once its length is written down.
test.each(SONG_LANGUAGES)("%s: a song file has its length, so its video is made", (language) => {
  expect(SONG_SECONDS[language as keyof typeof SONG_SECONDS], `SONG_SECONDS.${language} (ffprobe)`).toBeGreaterThan(60);
  expect(VIDEO_LANGUAGES).toContain(language as (typeof VIDEO_LANGUAGES)[number]);
  expect(songUrl(language)).toBeTruthy();
});

test("there is a video in at least German, English, Spanish and Russian", () => {
  for (const language of ["de", "en", "es", "ru"] as const) expect(VIDEO_LANGUAGES).toContain(language);
});

// Every language the song is written in has its lines already (from the takes' alignment), its file or not.
test.each(SONG_WRITTEN)("%s: the sung lines are the song's words, in order, each part's first where its part begins", (language) => {
  const lines = SUNG_LINES[language];
  expect(lines).toHaveLength(32);
  expect(LINE_SENTENCES).toHaveLength(32);
  const sections = FEELING_SONGS.find((song) => song.id === "mutmach-lied")?.words[language];
  if (sections) expect(lines.map((line) => line.text)).toEqual(sections.flatMap((section) => section.lines));
  let last = 0;
  for (const line of lines) {
    expect(line.from).toBeGreaterThanOrEqual(last);
    expect(line.to).toBeGreaterThan(line.from);
    last = line.from;
  }
  SONG_PARTS[language]!.forEach((start, part) => expect(Math.abs(lines[part * 4]!.from - start), `part ${part}`).toBeLessThan(1));
  const length = SONG_SECONDS[language];
  if (length) expect(lines.at(-1)!.to).toBeLessThan(length);
});

test("each part's first line shows the picture the game's page shows for that part", () => {
  PART_SENTENCES.forEach((id, part) => expect(LINE_SENTENCES[part * 4]).toBe(id));
  const known = new Set(SENTENCES.map((s) => s.id));
  for (const id of LINE_SENTENCES) {
    expect(known.has(id)).toBe(true);
    expect(PICTURES.get(id), id).toBeTruthy();
  }
});

test.each(VIDEOS)("$language: the pictures change calmly: the hug first, each staying long enough, never a cut", (video) => {
  const shows = video.shows;
  expect(shows[0]).toEqual({ id: "love", from: 0 });
  for (let i = 1; i < shows.length; i++) {
    expect(shows[i]!.id).not.toBe(shows[i - 1]!.id);
    expect(shows[i]!.from - shows[i - 1]!.from).toBeGreaterThanOrEqual(MIN_HOLD);
    // Each comes in just before a line sings it.
    const line = SUNG_LINES[video.language].find((l) => Math.abs(l.from - TURN_LEAD_S - shows[i]!.from) < 1e-6);
    expect(line, `${shows[i]!.id} at ${shows[i]!.from}`).toBeDefined();
  }
  expect(shows.at(-1)!.from).toBeLessThan(video.songSeconds - MIN_HOLD);
  // Every part's picture shows during its part.
  for (const id of new Set(PART_SENTENCES)) expect(shows.some((show) => show.id === id)).toBe(true);
  // The new one fades in over the old one, and both grow slowly and evenly.
  const second = shows[1]!;
  const mid = picturesAt(video, second.from + FADE_SECONDS / 2);
  expect(mid.map((p) => p.id)).toEqual([shows[0]!.id, second.id]);
  expect(mid[1]!.opacity).toBeCloseTo(0.5, 6);
  expect(picturesAt(video, second.from + FADE_SECONDS)).toEqual([{ id: second.id, opacity: 1, scale: 1 + Math.min(FADE_SECONDS * 0.0025, MAX_ZOOM) }]);
  for (let t = 0; t < video.songSeconds; t += 0.25) {
    for (const picture of picturesAt(video, t)) {
      expect(picture.scale).toBeGreaterThanOrEqual(1);
      expect(picture.scale).toBeLessThanOrEqual(1 + MAX_ZOOM);
    }
  }
  // The song's first frame is the hug as it is, the intro's first page.
  expect(picturesAt(video, 0)).toEqual([{ id: "love", opacity: 1, scale: 1 }]);
});

test.each(VIDEOS)("$language: every part takes its turn; the paper lies over the pin board's seam only – the book opens straight into the song", (video) => {
  const end = video.outroStart;
  expect(end).toBeCloseTo(SONG_START + video.songSeconds, 6);
  expect(partAt(video, 0).part).toBe("intro");
  expect(partAt(video, SONG_START - 0.01).part).toBe("intro");
  expect(partAt(video, SONG_START)).toEqual({ part: "song", t: 0 });
  expect(partAt(video, end - 0.01).part).toBe("song");
  expect(partAt(video, end).part).toBe("outro");
  expect(partAt(video, video.videoSeconds + 5).part).toBe("outro");
  expect(paperAt(video, end)).toBe(1);
  expect(paperAt(video, end - SEAM_SECONDS)).toBe(0);
  expect(paperAt(video, end + SEAM_SECONDS)).toBe(0);
  for (let t = 0; t <= SONG_START + 1; t += 0.05) expect(paperAt(video, t)).toBe(0);
});

test.each(VIDEOS)("$language: YouTube shows every chapter: the start, each verse, the outro and the pin board, each at least ten seconds", (video) => {
  const marks = chapters(video);
  expect(marks).toHaveLength(6);
  const list = chapterList(marks, video.videoSeconds);
  expect(list).toEqual(marks);
  expect(list.length).toBeGreaterThanOrEqual(MIN_CHAPTERS);
  for (let i = 0; i < list.length; i++) expect((list[i + 1]?.at ?? video.videoSeconds) - list[i]!.at).toBeGreaterThanOrEqual(MIN_CHAPTER_SECONDS);
  expect(new Set(marks.map((m) => m.title)).size).toBe(marks.length);
});

test.each(VIDEOS)("$language: the subtitles are timed in the video, not in the song, and none runs past its end", (video) => {
  const lines = sungLines(video.language, SONG_START);
  expect(lines[0]!.at).toBeCloseTo(SONG_START + SUNG_LINES[video.language][0]!.from, 6);
  const file = srt(lines, video.videoSeconds);
  expect(file.split("\n\n").filter(Boolean)).toHaveLength(32);
  expect(lines.at(-1)!.at + lines.at(-1)!.seconds).toBeLessThan(video.outroStart);
});

test.each(SONG_WRITTEN)("%s: the intro's cover and the thumbnail name the song and what it is", (language) => {
  const [name, kind] = thumbnailWords(language);
  expect(name.length).toBeGreaterThan(2);
  expect(kind.length).toBeGreaterThan(2);
  expect(introVideo(VIDEO_NAME).id).toBe(VIDEO_NAME);
  expect(PICTURES.get(THUMBNAIL_PICTURE)).toBeTruthy();
});

// Tests load every language's texts up front, the rendered page only the app language's.
test("the video page loads its language's texts before the render starts, and fetches its song by its own address", () => {
  const page = readFileSync(join(import.meta.dir, "EncourageSongVideo.tsx"), "utf8");
  expect(page).toContain("loadEveryText(video.language)");
  const sound = readFileSync(join(import.meta.dir, "sound.ts"), "utf8");
  expect(sound).not.toContain("downloadMusic(");
});

test.each(VIDEOS)("$language: the text for YouTube is all in its language and leads to the poster's page", async (video) => {
  const { encourageSongFiles } = await import("./EncourageSongVideo");
  const text = encourageSongFiles(video)["youtube.txt"]!;
  expect(text).toContain(`▶ https://www.littlestepstogrow.com${languagePrefix(video.language)}/mutmach-saetze/`);
  if (video.language !== "en") expect(text).not.toContain("A calm sing-along song");
  for (const mark of chapters(video)) expect(text).toContain(mark.title);
});
