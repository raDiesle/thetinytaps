// The Tidy-Up Song videos (Y-36, user requests, 30 November and 3 December 2026: first in German, then one in every app
// language): the intro, then the Timer's Tidy-Up Song room tidied along the five-minute song in the video's language,
// then the pin board. Every part is placed here in seconds of the video, so the frame at any second and the sound under
// it come from the same numbers.

import { measuredTimeline, type SongTimeline } from "@/games/timer/tidySong";
import { songFile, type TidySong, tidySong } from "@/games/timer/tidySongFiles";
import type { TargetLanguageId } from "@/content/targetLanguages";
import type { Chapter } from "../captions";
import { BOOK_INTRO_SECONDS } from "../intro/bookIntro";
import { PINBOARD_SECONDS } from "../outro/pinboard";

/** A language a Tidy-Up Song video is made in: every app language has its own five-minute song. */
export type VideoLanguage = Extract<TargetLanguageId, "de" | "en" | "zh" | "hi" | "es" | "ar" | "ru">;

/** The languages there is a video for, in the app's order. */
export const VIDEO_LANGUAGES: readonly VideoLanguage[] = ["de", "en", "zh", "hi", "es", "ar", "ru"];

/**
 * Length of each song's file in seconds (ffprobe, 3 December 2026): it rings out this long after its start. A new take
 * of a song brings its new length here (`timeline.test.ts` fails while „Geschafft!“ lies past it).
 */
export const SONG_SECONDS: Record<VideoLanguage, number> = {
  de: 331.56,
  en: 316.0,
  zh: 314.4,
  hi: 305.16,
  es: 288.36,
  ar: 300.0,
  ru: 309.48,
};

/** The room begins as the intro's book lies open, its first page filling the picture, and the song with it. */
export const ROOM_START = BOOK_INTRO_SECONDS;

/** How long the paper takes to fade into the pin board and out of it. */
export const SEAM_SECONDS = 0.5;

/** The book's paper, which the pin board starts from. */
export const PAPER = "#fffaf0";

/** One language's video: its song, where the song's parts lie and where the video's parts begin. */
export interface TidyVideo {
  language: VideoLanguage;
  /** The song the room follows: the five minutes in the video's language, never another language's. */
  song: TidySong;
  /** Where the song's parts lie, in ms of the song. */
  timeline: SongTimeline;
  /** Length of the song's file in seconds. */
  songSeconds: number;
  /** The pin board begins as the song has rung out. */
  outroStart: number;
  /** The whole video, in seconds. */
  videoSeconds: number;
}

const made = new Map<VideoLanguage, TidyVideo>();

/** The video in `language`; it throws where that language's song is missing, so no video plays another language's song. */
export function tidyVideo(language: VideoLanguage): TidyVideo {
  const known = made.get(language);
  if (known) return known;
  const song = tidySong(5, language);
  if (!song || song.file !== songFile(5, language)) throw new Error(`The five-minute Tidy-Up Song in „${language}“ is missing.`);
  const songSeconds = SONG_SECONDS[language];
  const outroStart = ROOM_START + songSeconds;
  const video = { language, song, timeline: measuredTimeline(song.measured), songSeconds, outroStart, videoSeconds: outroStart + PINBOARD_SECONDS };
  made.set(language, video);
  return video;
}

/** Where the video is at second `t`: its part and the second within it. */
export type VideoPart = { part: "intro"; t: number } | { part: "room"; t: number } | { part: "outro"; t: number };

/** The part shown at second `t` of `video`. */
export function partAt(video: TidyVideo, t: number): VideoPart {
  if (t < ROOM_START) return { part: "intro", t };
  if (t < video.outroStart) return { part: "room", t: t - ROOM_START };
  return { part: "outro", t: Math.min(t - video.outroStart, PINBOARD_SECONDS) };
}

/**
 * How much of the paper lies over the picture at second `t` (0–1): rising into the pin board's seam and falling out of
 * it, so the room fades through the book's paper into it instead of cutting. Between the intro and the room there is
 * none: the book's first page already is the room's first frame, and the song starts as it opens (user request,
 * 1 December 2026: no screen between the book and the video).
 */
export function paperAt(video: TidyVideo, t: number): number {
  const d = Math.abs(t - video.outroStart);
  return d < SEAM_SECONDS ? 1 - d / SEAM_SECONDS : 0;
}

/** A second of the song as a second of the video. */
export const songToVideo = (songSecond: number) => ROOM_START + songSecond;

/** The chapters' words in each language: the start, the five places the song tidies, the minutes left, the count. */
const CHAPTER_WORDS: Record<VideoLanguage, { start: string; places: string[]; left: string[]; count: string; heading: string }> = {
  de: {
    start: "Aufräumzeit! – los geht's",
    places: ["Spielzeugkiste", "Ballkorb", "Puppenbett", "Spielzeuggarage", "Bücherregal"],
    left: ["noch 5 Minuten", "noch 4 Minuten", "noch 3 Minuten", "noch 2 Minuten", "noch 1 Minute"],
    count: "5, 4, 3, 2, 1 – geschafft!",
    heading: "Kapitel",
  },
  en: {
    start: "Tidy-up time! – let's go",
    places: ["Toy box", "Ball basket", "Doll's bed", "Toy garage", "Bookshelf"],
    left: ["5 minutes left", "4 minutes left", "3 minutes left", "2 minutes left", "1 minute left"],
    count: "5, 4, 3, 2, 1 – done!",
    heading: "Chapters",
  },
  zh: {
    start: "收拾时间到！– 开始",
    places: ["玩具箱", "球筐", "娃娃床", "玩具车库", "书架"],
    left: ["还有5分钟", "还有4分钟", "还有3分钟", "还有2分钟", "还有1分钟"],
    count: "5、4、3、2、1 – 完成了！",
    heading: "章节",
  },
  hi: {
    start: "सफ़ाई का समय! – चलो शुरू करें",
    places: ["खिलौनों का डिब्बा", "गेंदों की टोकरी", "गुड़िया का पलंग", "खिलौनों का गैराज", "किताबों की अलमारी"],
    left: ["5 मिनट बाकी", "4 मिनट बाकी", "3 मिनट बाकी", "2 मिनट बाकी", "1 मिनट बाकी"],
    count: "5, 4, 3, 2, 1 – हो गया!",
    heading: "अध्याय",
  },
  es: {
    start: "¡A recoger! – empezamos",
    places: ["Baúl de juguetes", "Cesta de pelotas", "Cama de muñecas", "Garaje de juguete", "Estantería"],
    left: ["quedan 5 minutos", "quedan 4 minutos", "quedan 3 minutos", "quedan 2 minutos", "queda 1 minuto"],
    count: "5, 4, 3, 2, 1 – ¡listo!",
    heading: "Capítulos",
  },
  ar: {
    start: "وقت الترتيب! – هيّا نبدأ",
    places: ["صندوق الألعاب", "سلة الكرات", "سرير الدمية", "مرآب الألعاب", "رف الكتب"],
    left: ["بقيت 5 دقائق", "بقيت 4 دقائق", "بقيت 3 دقائق", "بقيت دقيقتان", "بقيت دقيقة واحدة"],
    count: "5، 4، 3، 2، 1 – انتهينا!",
    heading: "الفصول",
  },
  ru: {
    start: "Время уборки! – начинаем",
    places: ["Ящик для игрушек", "Корзина для мячей", "Кукольная кроватка", "Гараж для машинок", "Книжная полка"],
    left: ["осталось 5 минут", "осталось 4 минуты", "осталось 3 минуты", "осталось 2 минуты", "осталась 1 минута"],
    count: "5, 4, 3, 2, 1 – готово!",
    heading: "Главы",
  },
};

/** The word over the chapter marks in the description, in the video's language. */
export const chaptersHeading = (language: VideoLanguage) => CHAPTER_WORDS[language].heading;

/**
 * The video's chapters (YouTube's description): the start, each place the song tidies with the minutes it sings, the
 * count and its end, and the pin board – names a parent looks for, each at least ten seconds long, in the video's
 * language.
 */
export function chapters(video: TidyVideo): Chapter[] {
  const words = CHAPTER_WORDS[video.language];
  return [
    { at: 0, title: words.start },
    ...video.song.measured.blocks.map((block, i) => ({ at: songToVideo(block.chorus), title: `${words.places[i]} – ${words.left[i]}` })),
    { at: songToVideo(video.song.measured.countdown), title: words.count },
    { at: video.outroStart, title: "Little Steps to Grow" },
  ];
}
