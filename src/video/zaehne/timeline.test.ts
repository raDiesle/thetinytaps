import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { languagePrefix } from "@/content/seo";
import { STEPS } from "@/games/teeth/steps";
import { videoElapsed, videoHearing } from "@/games/teeth/TeethPlay";
import { targetLanguageFor } from "@/content/targetLanguages";
import { chapterList, MIN_CHAPTER_SECONDS, MIN_CHAPTERS, srt } from "../captions";
import { SUNG_LINES, sungLines } from "./lyrics";
import { type PlacedLine, placeLines } from "../placeLines";
import { lowSpans } from "./sound";
import { thumbnailName } from "./TeethSongScene";
import { chapters, PAPER, paperAt, partAt, ROUTINE_START, routineToVideo, SEAM_SECONDS, SONG_SECONDS, teethVideo, VIDEO_LANGUAGES } from "./timeline";

// Every app language has its Brush Your Teeth Song video (user request, 4 December 2026), each with its own sung song:
// the checks run for all of them.
const VIDEOS = VIDEO_LANGUAGES.map((language) => teethVideo(language));

/** Where the first verse begins in the song's file, as the game reads it (`musik/<file>.json`). */
const firstVerse = (language: string) =>
  (JSON.parse(readFileSync(join(import.meta.dir, `../../games/teeth/musik/musik-zaehneputzen-lied-${language}.json`), "utf8")) as { verses: number[] })
    .verses[0];

/** A decoded recording only as long as `seconds`, all `placeLines` reads of it. */
const recording = (seconds: number) => ({ duration: seconds }) as AudioBuffer;

test.each(VIDEOS)("$language: the video plays its own language's song, from its first verse to its end, before the pin board", (video) => {
  expect(video.routine.sung).toBe(video.language);
  expect(video.songStart).toBeCloseTo(firstVerse(video.language), 6);
  // The finale (the song's eighth part) begins inside the file, and the file rings out before the pin board.
  const finale = (video.routine.steps[STEPS.length] - video.routine.introMs) / 1000 + video.songStart;
  expect(finale).toBeLessThan(SONG_SECONDS[video.language]);
  const songEnd = routineToVideo(video.routine.introMs) + SONG_SECONDS[video.language] - video.songStart;
  expect(songEnd).toBeLessThanOrEqual(video.outroStart);
  // The brush is put away before the pin board too.
  expect(routineToVideo(video.routine.endAt)).toBeLessThan(video.outroStart);
});

test.each(VIDEOS)("$language: the routine's parts follow each other as the game plays them", (video) => {
  const { prelude, introMs, steps, spitAt, tidyAt, endAt } = video.routine;
  expect(prelude.map((p) => p.part)).toEqual(["sweets", "grow", "brush", "paste", "lion", "monsters"]);
  for (let i = 1; i < prelude.length; i++) expect(prelude[i].at).toBeCloseTo(prelude[i - 1].at + prelude[i - 1].ms, 6);
  expect(introMs).toBeCloseTo(prelude.at(-1)!.at + prelude.at(-1)!.ms, 6);
  expect(steps[0]).toBeCloseTo(introMs, 6);
  for (let k = 1; k < steps.length; k++) expect(steps[k]).toBeGreaterThan(steps[k - 1]);
  expect(spitAt).toBeGreaterThan(steps[STEPS.length]);
  expect(tidyAt).toBeGreaterThan(spitAt);
  expect(endAt).toBeGreaterThan(tidyAt);
});

test.each(VIDEOS)("$language: every part takes its turn; the paper lies over the pin board's seam only – the book opens straight into the story", (video) => {
  const end = video.outroStart;
  expect(partAt(video, 0).part).toBe("intro");
  expect(partAt(video, ROUTINE_START - 0.01).part).toBe("intro");
  expect(partAt(video, ROUTINE_START)).toEqual({ part: "routine", t: 0 });
  expect(partAt(video, end - 0.01).part).toBe("routine");
  expect(partAt(video, end).part).toBe("outro");
  expect(partAt(video, video.videoSeconds + 5).part).toBe("outro");
  expect(paperAt(video, end)).toBe(1);
  expect(paperAt(video, end - SEAM_SECONDS)).toBe(0);
  expect(paperAt(video, end + SEAM_SECONDS)).toBe(0);
  for (let t = 0; t <= ROUTINE_START + 1; t += 0.05) expect(paperAt(video, t)).toBe(0);
  expect(paperAt(video, video.videoSeconds)).toBe(0);
  expect(PAPER).toMatch(/^#[0-9a-f]{6}$/);
});

test.each(VIDEOS)(
  "$language: YouTube shows every chapter – the story, the sink, the lion, each sung step, the end, the pin board – each at least ten seconds",
  (video) => {
    const marks = chapters(video);
    expect(marks).toHaveLength(STEPS.length + 5);
    for (let i = 1; i < marks.length; i++) expect(marks[i].at).toBeGreaterThan(marks[i - 1].at);
    for (const mark of marks) expect(mark.title.trim().length).toBeGreaterThan(3);
    expect(new Set(marks.map((m) => m.title)).size).toBe(marks.length);
    // The steps' chapters lie on the song's verses.
    STEPS.forEach((_, k) => expect(marks[3 + k].at).toBeCloseTo(routineToVideo(video.routine.steps[k]), 6));
    const list = chapterList(marks, video.videoSeconds);
    expect(list.length).toBeGreaterThanOrEqual(MIN_CHAPTERS);
    for (let i = 0; i < list.length; i++) expect((list[i + 1]?.at ?? video.videoSeconds) - list[i].at).toBeGreaterThanOrEqual(MIN_CHAPTER_SECONDS);
  },
);

test.each(VIDEOS)("$language: the sung lines run in order within the song, the first where the first verse begins", (video) => {
  const lines = SUNG_LINES[video.language];
  expect(lines.length).toBeGreaterThan(20);
  let last = 0;
  for (const line of lines) {
    expect(line.from).toBeGreaterThanOrEqual(last);
    expect(line.to).toBeGreaterThan(line.from);
    expect(line.to).toBeLessThanOrEqual(SONG_SECONDS[video.language]);
    expect(line.text.trim().length).toBeGreaterThan(0);
    last = line.from;
  }
  expect(Math.abs(lines[0].from - video.songStart)).toBeLessThan(1.5);
});

test.each(VIDEOS)("$language: the subtitles are timed in the video, the first as the brushing begins, and none runs past the video", (video) => {
  const offset = routineToVideo(video.routine.introMs) - video.songStart;
  const lines = sungLines(video.language, offset);
  expect(Math.abs(lines[0].at - routineToVideo(video.routine.introMs))).toBeLessThan(1.5);
  const file = srt(lines, video.videoSeconds);
  expect(file.split("\n\n").filter(Boolean)).toHaveLength(lines.length);
  expect(lines.at(-1)!.at + lines.at(-1)!.seconds).toBeLessThan(video.videoSeconds);
});

test.each(VIDEOS)("$language: the thumbnail's words are the song's name from the intro's cover", (video) => {
  expect(thumbnailName(video.language).length).toBeGreaterThan(2);
});

test("a video's clock ticks as the game's does: 80 ms before and after the brushing, 200 ms while brushing", () => {
  expect(videoElapsed(1_039, 50_000, 100_000)).toBe(960);
  expect(videoElapsed(50_399, 50_000, 100_000)).toBe(50_200);
  expect(videoElapsed(150_100, 50_000, 100_000)).toBe(150_080);
});

test("the voice's lines are placed as `say` says them: queued after the line before, or cutting it off and dropping what waits", () => {
  const placed = placeLines([
    { at: 0, buffer: recording(2), text: "a", queue: false },
    { at: 500, buffer: recording(1), text: "b", queue: true },
    { at: 1_000, buffer: null, text: "silent", queue: true },
    { at: 2_500, buffer: recording(1), text: "c", queue: false },
  ]);
  // „b“ waited for „a“ (until 2000 ms) and was cut by „c“ at 2500; the line without a recording stays silent.
  expect(placed.map((l) => [l.text, l.from, l.to])).toEqual([
    ["a", 0, 2_000],
    ["b", 2_000, 2_500],
    ["c", 2_500, 3_500],
  ]);
  // A line not queued drops what had not begun yet.
  const dropped = placeLines([
    { at: 0, buffer: recording(3), text: "a", queue: false },
    { at: 100, buffer: recording(1), text: "b", queue: true },
    { at: 1_000, buffer: recording(1), text: "c", queue: false },
  ]);
  expect(dropped.map((l) => [l.text, l.from, l.to])).toEqual([
    ["a", 0, 1_000],
    ["c", 1_000, 2_000],
  ]);
});

test.each(VIDEOS)("$language: the background song is low while the voice speaks and the lion roars, in spans joined where they touch", (video) => {
  const line = (from: number, to: number): PlacedLine => ({ from, to, buffer: recording((to - from) / 1000), text: "" });
  const lion = video.routine.prelude.find((p) => p.part === "lion")!;
  const spans = lowSpans(video, [line(1_000, 2_000), line(1_500, 3_000), line(lion.at + 1_000, lion.at + 2_000)]);
  expect(spans[0]).toEqual([1_000, 3_000]);
  expect(spans).toContainEqual([lion.at, lion.at + lion.ms]);
});

// Tests load every language's texts up front, the rendered page only the app language's (3 December 2026, the Tidy-Up Song).
test("the video page loads its language's texts and sets its child before the render starts", () => {
  const page = readFileSync(join(import.meta.dir, "TeethSongVideo.tsx"), "utf8");
  expect(page).toContain("loadEveryText(video.language)");
  expect(page).toContain("update({ figure: video.child })");
});

// downloadMusic() is one buffer for the whole visit, and the first decode detaches it: decoded a second time (the effect
// run again), the sound never loaded and the tool waited in vain for the page (4 December 2026).
test("the background song is fetched afresh for the video, never the visit's one shared download", () => {
  const sound = readFileSync(join(import.meta.dir, "sound.ts"), "utf8");
  expect(sound).not.toContain('from "@/lib/musicFile"');
});

test.each(VIDEOS)("$language: the text for YouTube is all in its language, with the chapters", async (video) => {
  const { teethSongFiles } = await import("./TeethSongVideo");
  const text = teethSongFiles(video, [])["youtube.txt"];
  const prefix = languagePrefix(video.language);
  expect(text).toContain(`▶ https://www.littlestepstogrow.com${prefix}/zaehne/`);
  expect(text).toContain("0:00 ");
  if (video.language !== "en") expect(text).not.toContain("A brushing song for toddlers");
});

// The subtitles showed only the song, while Tapsi's lines before it – the story, the sink, the lion – had none (user
// feedback, 4 December 2026): every line said is in them, in the video's language.
test.each(VIDEOS)("$language: the subtitles have Tapsi's lines before the brushing, in the video's language, then the song's", async (video) => {
  const { teethSongFiles } = await import("./TeethSongVideo");
  const language = targetLanguageFor(video.language);
  const hearing = videoHearing(video.routine, video.daytime, language);
  for (const l of hearing.lines) expect(l.line.lang).toBe(language.speechLang);
  const voice = placeLines(hearing.lines.map((l) => ({ at: l.at, buffer: recording(1.5), text: l.line.text, queue: l.queue })));
  expect(voice.length).toBeGreaterThan(3);
  const file = teethSongFiles(video, voice).srt;
  for (const line of voice) expect(file).toContain(line.text.trim());
  const blocks = file.split("\n\n").filter(Boolean);
  expect(blocks[0]).toContain(voice[0].text.trim());
  // The song's first line follows the voice's last.
  const firstSung = SUNG_LINES[video.language][0].text.trim();
  expect(file.indexOf(firstSung)).toBeGreaterThan(file.indexOf(voice.at(-1)!.text.trim()));
});

test("the rendered page writes the voice's lines into the subtitles", () => {
  expect(readFileSync(join(import.meta.dir, "TeethSongVideo.tsx"), "utf8")).toContain("teethSongFiles(video, sound.lines)");
});

// The greeting comes from the language's chunk: laid out before it was loaded, every video but the German one lost its
// „Good morning!“ (4 December 2026).
test("the page lays out its sound only once the language's texts are loaded", () => {
  const page = readFileSync(join(import.meta.dir, "TeethSongVideo.tsx"), "utf8");
  expect(page).toContain("const sound = useSound(video, ready);");
  expect(page).toMatch(/if \(!ready\) return;\s+let current = true;\s+loadTeethVideoSound\(video\)/);
});
