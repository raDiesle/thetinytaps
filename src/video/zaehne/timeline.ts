// The Brush Your Teeth Song videos (Y-06, user request, 4 December 2026: one in every app language): the intro, then
// Zähne putzen's whole routine as the game plays it – the sugar monsters' story, the sink, roaring like a lion, the seven
// sung steps, spitting and tidying – along the song in the video's language, then the pin board. Every part is placed
// here in seconds of the video, so the frame at any second and the sound under it come from the same numbers.

import type { TargetLanguageId } from "@/content/targetLanguages";
import type { Daytime } from "@/lib/days";
import { type VideoRoutine, videoRoutine } from "@/games/teeth/TeethPlay";
import type { Chapter } from "../captions";
import { BOOK_INTRO_SECONDS } from "../intro/bookIntro";
import { PINBOARD_SECONDS } from "../outro/pinboard";

/** A language a teeth video is made in: every app language has its own sung song. */
export type VideoLanguage = Extract<TargetLanguageId, "de" | "en" | "zh" | "hi" | "es" | "ar" | "ru">;

/** The languages there is a video for, in the app's order. */
export const VIDEO_LANGUAGES: readonly VideoLanguage[] = ["de", "en", "zh", "hi", "es", "ar", "ru"];

/**
 * Length of each song's file in seconds (ffprobe, 4 December 2026): it rings out this long after its start. A new take
 * of a song brings its new length here (`timeline.test.ts` fails while its finale lies past it).
 */
export const SONG_SECONDS: Record<VideoLanguage, number> = {
  de: 141.16,
  en: 158.0,
  zh: 145.6,
  hi: 153.92,
  es: 140.8,
  ar: 155.2,
  ru: 153.2,
};

/** The routine begins as the intro's book lies open, its first page filling the picture: the story's first frame. */
export const ROUTINE_START = BOOK_INTRO_SECONDS;

/** After the brush is put away the picture stays a moment before the pin board … */
const AFTER_TIDY_SECONDS = 3;
/** … and at least this long after the song has rung out. */
const AFTER_SONG_SECONDS = 1;

/** How long the paper takes to fade into the pin board and out of it. */
export const SEAM_SECONDS = 0.5;

/** The book's paper, which the pin board starts from. */
export const PAPER = "#fffaf0";

/** Who brushes in the video: the boy or the girl (`useFigure`), as „Junge / Mädchen“ chooses in the app. */
export type VideoChild = "boy" | "girl";

/** One video: its language, time of day and child, the routine's parts and where the video's parts begin. */
export interface TeethVideo {
  language: VideoLanguage;
  daytime: Daytime;
  child: VideoChild;
  /** When each part of the routine begins, in ms from its first frame. */
  routine: VideoRoutine;
  /** Where the song's brushing time 0 lies in its file, in seconds: the routine's `introMs` plays from here. */
  songStart: number;
  /** The pin board begins a moment after the song has rung out and the brush is put away. */
  outroStart: number;
  /** The whole video, in seconds. */
  videoSeconds: number;
}

/** Where the first verse begins in each song's file (`musik/<file>.json`'s first verse), so the video needs no audio to place its parts. */
const SONG_START: Record<VideoLanguage, number> = { de: 0, en: 1.15, zh: 2.2, hi: 8.4, es: 6.6, ar: 0, ru: 0.65 };

const made = new Map<string, TeethVideo>();

/** The video in `language` at `daytime` with `child`; it throws where that language's song is missing, so no video plays another language's song. */
export function teethVideo(language: VideoLanguage, daytime: Daytime = "morning", child: VideoChild = "boy"): TeethVideo {
  const key = `${language}-${daytime}-${child}`;
  const known = made.get(key);
  if (known) return known;
  const routine = videoRoutine(language);
  if (routine.sung !== language) throw new Error(`The sung Brush Your Teeth Song in „${language}“ is missing.`);
  const songStart = SONG_START[language];
  const songEnd = routine.introMs / 1000 + SONG_SECONDS[language] - songStart;
  const routineSeconds = Math.max(routine.endAt / 1000 + AFTER_TIDY_SECONDS, songEnd + AFTER_SONG_SECONDS);
  const outroStart = ROUTINE_START + routineSeconds;
  const video = { language, daytime, child, routine, songStart, outroStart, videoSeconds: outroStart + PINBOARD_SECONDS };
  made.set(key, video);
  return video;
}

/** Where the video is at second `t`: its part and the second within it. */
export type VideoPart = { part: "intro"; t: number } | { part: "routine"; t: number } | { part: "outro"; t: number };

/** The part shown at second `t` of `video`. */
export function partAt(video: TeethVideo, t: number): VideoPart {
  if (t < ROUTINE_START) return { part: "intro", t };
  if (t < video.outroStart) return { part: "routine", t: t - ROUTINE_START };
  return { part: "outro", t: Math.min(t - video.outroStart, PINBOARD_SECONDS) };
}

/**
 * How much of the paper lies over the picture at second `t` (0–1): rising into the pin board's seam and falling out of
 * it. Between the intro and the routine there is none: the book's first page already is the story's first frame.
 */
export function paperAt(video: TeethVideo, t: number): number {
  const d = Math.abs(t - video.outroStart);
  return d < SEAM_SECONDS ? 1 - d / SEAM_SECONDS : 0;
}

/** A moment of the routine (ms from its first frame) as a second of the video. */
export const routineToVideo = (ms: number) => ROUTINE_START + ms / 1000;

/** The chapters' words in each language: the story, the sink, the lion, the seven sung steps (KAI), the end, the heading. */
const CHAPTER_WORDS: Record<VideoLanguage, { story: string; sink: string; lion: string; steps: string[]; end: string; heading: string }> = {
  de: {
    story: "Warum Zähne putzen? Die Zuckermonster",
    sink: "Zahnbürste und Zahnpasta holen",
    lion: "Mund auf – brüllen wie ein Löwe",
    steps: ["Kauflächen unten", "Kauflächen oben", "Außen links", "Außen vorne", "Außen rechts", "Innen unten", "Innen oben"],
    end: "Blitzeblank! Ausspucken und aufräumen",
    heading: "Kapitel",
  },
  en: {
    story: "Why brush? The sugar monsters",
    sink: "Toothbrush and toothpaste",
    lion: "Open wide – roar like a lion",
    steps: [
      "Chewing surfaces, bottom teeth",
      "Chewing surfaces, top teeth",
      "Outside, left side",
      "Outside, front teeth",
      "Outside, right side",
      "Inside, bottom teeth",
      "Inside, top teeth",
    ],
    end: "Sparkling clean! Spit and tidy up",
    heading: "Chapters",
  },
  zh: {
    story: "为什么要刷牙？糖果小怪兽",
    sink: "拿牙刷，挤牙膏",
    lion: "张大嘴——像狮子一样吼",
    steps: ["下牙咬合面", "上牙咬合面", "外侧左边", "外侧前面", "外侧右边", "下牙内侧", "上牙内侧"],
    end: "亮晶晶！吐掉泡沫，收拾好",
    heading: "章节",
  },
  hi: {
    story: "दाँत क्यों साफ़ करें? मीठे वाले राक्षस",
    sink: "टूथब्रश और टूथपेस्ट",
    lion: "मुँह खोलो – शेर की तरह दहाड़ो",
    steps: ["नीचे के दाँत, चबाने वाली सतह", "ऊपर के दाँत, चबाने वाली सतह", "बाहर, बाईं ओर", "बाहर, आगे के दाँत", "बाहर, दाईं ओर", "अंदर, नीचे के दाँत", "अंदर, ऊपर के दाँत"],
    end: "चमचमाते दाँत! थूको और समेटो",
    heading: "अध्याय",
  },
  es: {
    story: "¿Por qué lavarse los dientes? Los monstruos del azúcar",
    sink: "Cepillo y pasta de dientes",
    lion: "Abre grande – ruge como un león",
    steps: [
      "Muelas de abajo, por encima",
      "Muelas de arriba, por encima",
      "Por fuera, lado izquierdo",
      "Por fuera, dientes de delante",
      "Por fuera, lado derecho",
      "Por dentro, abajo",
      "Por dentro, arriba",
    ],
    end: "¡Relucientes! Escupir y recoger",
    heading: "Capítulos",
  },
  ar: {
    story: "لماذا ننظّف أسناننا؟ وحوش السكّر",
    sink: "فرشاة الأسنان والمعجون",
    lion: "افتح فمك – ازأر مثل الأسد",
    steps: [
      "أسطح المضغ في الأسنان السفلية",
      "أسطح المضغ في الأسنان العلوية",
      "من الخارج، الجهة اليسرى",
      "من الخارج، الأسنان الأمامية",
      "من الخارج، الجهة اليمنى",
      "من الداخل، الأسنان السفلية",
      "من الداخل، الأسنان العلوية",
    ],
    end: "نظيفة ولامعة! نبصق ونرتّب",
    heading: "الفصول",
  },
  ru: {
    story: "Зачем чистить зубы? Сахарные монстрики",
    sink: "Щётка и зубная паста",
    lion: "Рот пошире – рычим как лев",
    steps: [
      "Жевательная сторона, нижние зубы",
      "Жевательная сторона, верхние зубы",
      "Снаружи, слева",
      "Снаружи, передние зубы",
      "Снаружи, справа",
      "Внутри, нижние зубы",
      "Внутри, верхние зубы",
    ],
    end: "Блестят! Сплюнуть и убрать",
    heading: "Главы",
  },
};

/** The word over the chapter marks in the description, in the video's language. */
export const chaptersHeading = (language: VideoLanguage) => CHAPTER_WORDS[language].heading;

/**
 * The video's chapters (YouTube's description): the story, the sink, the lion, each sung step by the teeth it brushes,
 * the end and the pin board – names a parent looks for, in the video's language. `chapterList` joins one shorter than
 * ten seconds to the one before.
 */
export function chapters(video: TeethVideo): Chapter[] {
  const words = CHAPTER_WORDS[video.language];
  const { routine } = video;
  const startOf = (part: string) => routine.prelude.find((p) => p.part === part)?.at ?? 0;
  return [
    { at: 0, title: words.story },
    { at: routineToVideo(startOf("brush")), title: words.sink },
    { at: routineToVideo(startOf("lion")), title: words.lion },
    ...words.steps.map((title, k) => ({ at: routineToVideo(routine.steps[k]), title })),
    { at: routineToVideo(routine.steps[words.steps.length]), title: words.end },
    { at: video.outroStart, title: "Little Steps to Grow" },
  ];
}
