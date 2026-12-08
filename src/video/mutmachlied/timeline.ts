// The Mutmach-Lied video (P-10, user request, 8 December 2026): the intro, then the poster „Mutmach-Sätze“'s painted
// pictures along the song „Komm in den Arm“ (P-07) in the video's language – each part's picture as the app's page
// shows it while the song plays (`PART_SENTENCES`), and within a part another poster picture where a line sings its
// sentence –, then the pin board. Every part is placed here in seconds of the video, so the frame at any second and the
// sound under it come from the same numbers.

import { SONG_LANGUAGES, SONG_PARTS, TURN_LEAD_S } from "@/games/encourage/song";
import type { SentenceId } from "@/games/encourage/content";
import type { Chapter } from "../captions";
import { BOOK_INTRO_SECONDS } from "../intro/bookIntro";
import { PINBOARD_SECONDS } from "../outro/pinboard";
import { SUNG_LINES } from "./lyrics";

/** A language the song is written in: every app language. */
export type SongLanguage = "de" | "en" | "zh" | "hi" | "es" | "ar" | "ru";

/** Every language the song is written in, in the app's order: a video is made in each whose file is there. */
export const SONG_WRITTEN: readonly SongLanguage[] = ["de", "en", "zh", "hi", "es", "ar", "ru"];

/**
 * Length of each language's song file in seconds (ffprobe, 8 December 2026): it rings out this long after its start. A
 * new file (Chinese, Hindi and Arabic wait for their download) brings its length here, and a new take its new one
 * (`timeline.test.ts` fails on a song file without one).
 */
export const SONG_SECONDS: Partial<Record<SongLanguage, number>> = {
  de: 172.0,
  en: 163.48,
  es: 184.96,
  ru: 143.16,
};

/** The languages there is a video in: the song's file and its length are there. */
export const VIDEO_LANGUAGES: readonly SongLanguage[] = SONG_WRITTEN.filter((id) => SONG_LANGUAGES.includes(id) && SONG_SECONDS[id] !== undefined);

/** The song begins as the intro's book lies open, its first page the first picture. */
export const SONG_START = BOOK_INTRO_SECONDS;

/** How long the paper takes to fade into the pin board and out of it. */
export const SEAM_SECONDS = 0.5;

/** The book's paper, which the pin board starts from. */
export const PAPER = "#fffaf0";

/** How long a new picture takes to fade in over the one before: slowly, never a cut. */
export const FADE_SECONDS = 1.5;

/** A picture stays at least this long: a line that would bring one for less leaves the picture before it standing. */
export const MIN_HOLD = 4;

/** How much a picture grows each second it is shown: a slow, even move towards it, never a jump. */
export const ZOOM_PER_SECOND = 0.0025;

/** It grows at most this much, however long it stays. */
export const MAX_ZOOM = 0.08;

/**
 * Which poster picture each of the song's 32 lines sings about, in every language alike (the lines are the same in
 * each): the chorus's „I love you as you are“ and the hug with the love picture, its „so glad you're here“ with the
 * glad one; each verse with its part's picture (the tower built again, the toe in cold water, the tears); the outro's
 * „we're a team“, then asking for help („if something is hard, just ask me“, „side by side we'll find a way“), then
 * the love picture to the end.
 */
const CHORUS: readonly SentenceId[] = ["love", "love", "love", "glad"];
const verse = (id: SentenceId): readonly SentenceId[] => [id, id, id, id];
export const LINE_SENTENCES: readonly SentenceId[] = [
  ...CHORUS,
  ...verse("mistakes"),
  ...CHORUS,
  ...verse("courage"),
  ...CHORUS,
  ...verse("cry"),
  ...CHORUS,
  "team",
  "help",
  "love",
  "love",
];

/** A picture on the screen from `from` seconds of the song (fading in over `FADE_SECONDS`) until the next one is in. */
export interface Shown {
  id: SentenceId;
  from: number;
}

/** One language's video: its song's length, where the pictures change and where the video's parts begin. */
export interface EncourageVideo {
  language: SongLanguage;
  /** Length of the song's file in seconds. */
  songSeconds: number;
  /** Where each part's first word is sung (chorus, verse 1, chorus, verse 2, chorus, verse 3, chorus, outro). */
  parts: readonly number[];
  /** The pictures in order, in seconds of the song: the love picture from the song's start. */
  shows: readonly Shown[];
  /** The pin board begins as the song has rung out. */
  outroStart: number;
  /** The whole video, in seconds. */
  videoSeconds: number;
}

/**
 * The pictures along `language`'s song: each line's picture turns in `TURN_LEAD_S` before the line, as the app's page
 * turns before a part; one that would stay less than `MIN_HOLD` is left out, so the one before stays.
 */
export function pictureShows(language: SongLanguage): Shown[] {
  const lines = SUNG_LINES[language];
  const turns: Shown[] = [{ id: "love", from: 0 }];
  lines.forEach((line, i) => {
    const id = LINE_SENTENCES[i]!;
    if (id !== turns.at(-1)!.id) turns.push({ id, from: Math.max(0, line.from - TURN_LEAD_S) });
  });
  const kept: Shown[] = [];
  turns.forEach((show, i) => {
    const until = turns[i + 1]?.from ?? Number.POSITIVE_INFINITY;
    if (i > 0 && until - show.from < MIN_HOLD) return;
    if (kept.at(-1)?.id === show.id) return;
    kept.push(show);
  });
  return kept;
}

const made = new Map<SongLanguage, EncourageVideo>();

/** The video in `language`; it throws where that language's song or its length is missing. */
export function encourageVideo(language: SongLanguage): EncourageVideo {
  const known = made.get(language);
  if (known) return known;
  const songSeconds = SONG_SECONDS[language];
  if (!songSeconds || !SONG_LANGUAGES.includes(language)) throw new Error(`The Mutmach-Lied in „${language}“ is missing.`);
  const outroStart = SONG_START + songSeconds;
  const video = { language, songSeconds, parts: SONG_PARTS[language]!, shows: pictureShows(language), outroStart, videoSeconds: outroStart + PINBOARD_SECONDS };
  made.set(language, video);
  return video;
}

/** The video's name: on the intro's cover (`INTRO_VIDEOS`), for the tool and in the files' names. */
export const VIDEO_NAME = "mutmachlied";

/** Where the video is at second `t`: its part and the second within it. */
export type VideoPart = { part: "intro"; t: number } | { part: "song"; t: number } | { part: "outro"; t: number };

/** The part shown at second `t` of `video`. */
export function partAt(video: EncourageVideo, t: number): VideoPart {
  if (t < SONG_START) return { part: "intro", t };
  if (t < video.outroStart) return { part: "song", t: t - SONG_START };
  return { part: "outro", t: Math.min(t - video.outroStart, PINBOARD_SECONDS) };
}

/**
 * How much of the paper lies over the picture at second `t` (0–1): only over the pin board's seam, so the song's last
 * picture fades through the book's paper into it. Between the intro and the song there is none: the book's first page
 * already is the first picture.
 */
export function paperAt(video: EncourageVideo, t: number): number {
  const d = Math.abs(t - video.outroStart);
  return d < SEAM_SECONDS ? 1 - d / SEAM_SECONDS : 0;
}

/** A picture on the screen at a second of the song: how much of it shows (0–1) and how far it has grown. */
export interface PictureNow {
  id: SentenceId;
  opacity: number;
  scale: number;
}

/**
 * The pictures at second `t` of the song (or of the Short, `short.ts`), the lowest first: the one shown and, while the
 * next fades in over it, that one too. Each grows slowly from the moment it begins to show.
 */
export function picturesAt(video: { shows: readonly Shown[] }, t: number): PictureNow[] {
  const shows = video.shows;
  let i = 0;
  while (i + 1 < shows.length && shows[i + 1]!.from <= t) i++;
  const now = (show: Shown, opacity: number): PictureNow => ({
    id: show.id,
    opacity,
    scale: 1 + Math.min(Math.max(t - show.from, 0) * ZOOM_PER_SECOND, MAX_ZOOM),
  });
  const shown = shows[i]!;
  const fading = i > 0 ? Math.min((t - shown.from) / FADE_SECONDS, 1) : 1;
  return fading < 1 ? [now(shows[i - 1]!, 1), now(shown, fading)] : [now(shown, 1)];
}

/** A second of the song as a second of the video. */
export const songToVideo = (songSecond: number) => SONG_START + songSecond;

/** The chapters' words in each language: the start with the chorus, each verse, the outro. */
const CHAPTER_WORDS: Record<SongLanguage, { start: string; verses: [string, string, string]; outro: string; heading: string }> = {
  en: {
    start: "I love you as you are – sing along",
    verses: ["The tower falls – mistakes are okay", "Cold water – courage can be small", "Tears – it's okay to cry"],
    outro: "You and me – we're a team",
    heading: "Chapters",
  },
  de: {
    start: "Ich hab dich lieb, so wie du bist – zum Mitsingen",
    verses: ["Der Turm fällt um – Fehler sind okay", "Kaltes Wasser – Mut darf klein sein", "Tränen – Weinen ist okay"],
    outro: "Du und ich – wir zwei zusammen",
    heading: "Kapitel",
  },
  zh: {
    start: "我爱你，就是你 – 一起唱",
    verses: ["小塔倒了 – 犯错没关系", "冷冷的水 – 勇气小小也可以", "眼泪 – 想哭就哭没关系"],
    outro: "你和我 – 是一队",
    heading: "章节",
  },
  hi: {
    start: "मुझे प्यार है तुमसे – साथ में गाएँ",
    verses: ["मीनार गिरी – ग़लती ठीक है", "ठंडा पानी – हिम्मत छोटी भी हो सकती है", "आँसू – रोना ठीक है"],
    outro: "तुम और मैं – साथ-साथ",
    heading: "अध्याय",
  },
  es: {
    start: "Te quiero tal como eres – para cantar juntos",
    verses: ["La torre se cae – equivocarse está bien", "Agua fría – el valor puede ser pequeño", "Lágrimas – está bien llorar"],
    outro: "Tú y yo – un equipo",
    heading: "Capítulos",
  },
  ar: {
    start: "أحبّك كما أنت – غنّوا معنا",
    verses: ["سقط البرج – الأخطاء لا بأس بها", "ماء بارد – الشجاعة تبدأ صغيرة", "دموع – البكاء لا بأس به"],
    outro: "أنا وأنت – فريق",
    heading: "الفصول",
  },
  ru: {
    start: "Я люблю тебя всегда – поём вместе",
    verses: ["Башенка упала – ошибаться можно", "Холодная вода – смелость может быть малой", "Слёзы – плакать можно"],
    outro: "Ты и я – одна команда",
    heading: "Главы",
  },
};

/** The word over the chapter marks in the description, in the video's language. */
export const chaptersHeading = (language: SongLanguage) => CHAPTER_WORDS[language].heading;

/**
 * The video's chapters (YouTube's description): the start with the chorus to sing along, each verse by its little
 * story and what it says, the outro and the pin board – names a parent looks for, each at least ten seconds long, in
 * the video's language.
 */
export function chapters(video: EncourageVideo): Chapter[] {
  const words = CHAPTER_WORDS[video.language];
  const [, verse1, , verse2, , verse3, , outro] = video.parts;
  return [
    { at: 0, title: words.start },
    { at: songToVideo(verse1!), title: words.verses[0] },
    { at: songToVideo(verse2!), title: words.verses[1] },
    { at: songToVideo(verse3!), title: words.verses[2] },
    { at: songToVideo(outro!), title: words.outro },
    { at: video.outroStart, title: "Little Steps to Grow" },
  ];
}
