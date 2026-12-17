// The video of „Die Schatzinsel“, Bewegungsabenteuer's treasure island in its long version (Y-43, user request,
// 16 December 2026): the intro's book, then the whole story as the game plays it – nothing to tap, no controls, only the
// picture with the child figure beside Tapsi –, then the pin board. The story keeps its own clock; this says where it
// lies in the video, and names its chapters for parents.

import type { SaidLine, Chapter } from "../captions";
import { BOOK_INTRO_SECONDS } from "../intro/bookIntro";
import { PINBOARD_SECONDS } from "../outro/pinboard";

/** A language the video is made in: every app language, since the story is told in each. */
export type VideoLanguage = "de" | "en" | "zh" | "hi" | "es" | "ar" | "ru";

/** Every language there is a video in, in the app's order. */
export const VIDEO_LANGUAGES: readonly VideoLanguage[] = ["de", "en", "zh", "hi", "es", "ar", "ru"];

/** The video's name: on the intro's cover (`INTRO_VIDEOS`), for the tool, in YouTube's texts and the files' names. */
export const VIDEO_NAME = "schatzinsel";

/** The story begins as the intro's book lies open, its first page the story's first picture. */
export const STORY_START = BOOK_INTRO_SECONDS;

/** After Tapsi's last word the picture stays this long before the paper fades into the pin board. */
export const LAST_AFTER = 1.5;

/** How long the paper takes to fade into the pin board and out of it. */
export const SEAM_SECONDS = 0.5;

/** The book's paper, which the pin board starts from. */
export const PAPER = "#fffaf0";

/** The thumbnail's second of the story: Tapsi waving to Kiki, the moment its card and the pin board show too. */
export const THUMBNAIL_AT = 13.55;

/** One language's video: where the story ends in it, and what is said when. */
export interface IslandVideo {
  language: VideoLanguage;
  /** Tapsi's lines in seconds of the video. */
  said: readonly SaidLine[];
  /** The story's steps begin here, in seconds of the story. */
  starts: readonly number[];
  /** The pin board begins once the story and its last line are over. */
  outroStart: number;
  /** The whole video, in seconds. */
  videoSeconds: number;
}

/** The video in `language`: a story `total` seconds long whose steps begin at `starts`, with its lines `said` (story seconds). */
export function islandVideo(language: VideoLanguage, { starts, total }: { starts: readonly number[]; total: number }, said: readonly SaidLine[]): IslandVideo {
  const spoken = Math.max(0, ...said.map((line) => line.at + line.seconds));
  const outroStart = STORY_START + Math.max(total, spoken + LAST_AFTER);
  return {
    language,
    said: said.map((line) => ({ ...line, at: line.at + STORY_START })),
    starts,
    outroStart,
    videoSeconds: outroStart + PINBOARD_SECONDS,
  };
}

/** Where the video is at second `t`: its part and the second within it. */
export type VideoPart = { part: "intro"; t: number } | { part: "story"; t: number } | { part: "outro"; t: number };

/** The part shown at second `t` of `video`. */
export function partAt(video: IslandVideo, t: number): VideoPart {
  if (t < STORY_START) return { part: "intro", t };
  if (t < video.outroStart) return { part: "story", t: t - STORY_START };
  return { part: "outro", t: Math.min(t - video.outroStart, PINBOARD_SECONDS) };
}

/** How much of the paper lies over the picture at second `t` (0–1): only over the pin board's seam. */
export function paperAt(video: IslandVideo, t: number): number {
  const d = Math.abs(t - video.outroStart);
  return d < SEAM_SECONDS ? 1 - d / SEAM_SECONDS : 0;
}

/** Whether Tapsi speaks at second `t` of the story, so its mouth moves with the voice. */
export function speakingAt(video: IslandVideo, t: number) {
  const at = t + STORY_START;
  return video.said.some((line) => at >= line.at && at < line.at + line.seconds);
}

/** The word over the chapter marks in the description, in each language. */
const CHAPTERS_HEADING: Record<VideoLanguage, string> = {
  de: "Kapitel",
  en: "Chapters",
  zh: "章节",
  hi: "अध्याय",
  es: "Capítulos",
  ar: "الفصول",
  ru: "Главы",
};

/** The word over the chapter marks in the description, in the video's language. */
export const chaptersHeading = (language: VideoLanguage) => CHAPTERS_HEADING[language];

/** A chapter of the story: the step it begins with (its index in the long version) and its name for parents. */
interface StoryChapter {
  step: number;
  title: Record<VideoLanguage, string>;
}

/** The story's chapters: what the child does there, small steps that belong together under one name. */
export const STORY_CHAPTERS: readonly StoryChapter[] = [
  {
    step: 0,
    title: { de: "Kiki winken", en: "Wave to Kiki", zh: "向琪琪挥手", hi: "कीकी को हाथ हिलाना", es: "Saludar a Kiki", ar: "التلويح لكيكي", ru: "Машем Кики" },
  },
  { step: 1, title: { de: "Angeln", en: "Go fishing", zh: "钓鱼", hi: "मछली पकड़ना", es: "Pescar", ar: "صيد السمك", ru: "Рыбалка" } },
  {
    step: 2,
    title: {
      de: "Zur Insel paddeln",
      en: "Paddle to the island",
      zh: "划水去小岛",
      hi: "द्वीप तक पानी चलाना",
      es: "Remar hasta la isla",
      ar: "التجديف إلى الجزيرة",
      ru: "Плывём к острову",
    },
  },
  {
    step: 4,
    title: {
      de: "Aufstehen und stampfen",
      en: "Stand up and stomp",
      zh: "站起来跺脚",
      hi: "उठना और पैर पटकना",
      es: "Levantarse y pisar fuerte",
      ar: "الوقوف والدبدبة",
      ru: "Встаём и топаем",
    },
  },
  {
    step: 6,
    title: {
      de: "Über die Brücke hüpfen",
      en: "Hop over the bridge",
      zh: "跳过小桥",
      hi: "पुल पर कूदना",
      es: "Saltar por el puente",
      ar: "القفز فوق الجسر",
      ru: "Прыгаем по мостику",
    },
  },
  {
    step: 7,
    title: {
      de: "Unter dem Baumstamm ducken",
      en: "Duck under the log",
      zh: "在树干下弯腰",
      hi: "लट्ठे के नीचे झुकना",
      es: "Agacharse bajo el tronco",
      ar: "الانحناء تحت الجذع",
      ru: "Пригибаемся под бревном",
    },
  },
  { step: 8, title: { de: "Trommeln", en: "Play the drums", zh: "打鼓", hi: "ढोल बजाना", es: "Tocar el tambor", ar: "قرع الطبل", ru: "Барабаним" } },
  {
    step: 9,
    title: {
      de: "An der Kurbel drehen",
      en: "Turn the crank",
      zh: "摇把手",
      hi: "हैंडल घुमाना",
      es: "Girar la manivela",
      ar: "تدوير المِقبض",
      ru: "Крутим ручку",
    },
  },
  {
    step: 10,
    title: {
      de: "Den Kokosnüssen ausweichen",
      en: "Dodge the coconuts",
      zh: "躲椰子",
      hi: "नारियलों से बचना",
      es: "Esquivar los cocos",
      ar: "تفادي جوز الهند",
      ru: "Уклоняемся от кокосов",
    },
  },
  {
    step: 14,
    title: { de: "Äpfel pflücken", en: "Pick apples", zh: "摘苹果", hi: "सेब तोड़ना", es: "Recoger manzanas", ar: "قطف التفاح", ru: "Собираем яблоки" },
  },
  {
    step: 15,
    title: {
      de: "Das Bilderrätsel",
      en: "The picture riddle",
      zh: "图画谜题",
      hi: "तस्वीरों वाली पहेली",
      es: "La adivinanza con dibujos",
      ar: "لغز الصور",
      ru: "Загадка с картинками",
    },
  },
  {
    step: 16,
    title: {
      de: "Spinnweben wegwischen",
      en: "Wave away the cobwebs",
      zh: "拨开蜘蛛网",
      hi: "जाले हटाना",
      es: "Apartar las telarañas",
      ar: "إزاحة خيوط العنكبوت",
      ru: "Смахиваем паутину",
    },
  },
  {
    step: 17,
    title: {
      de: "Die Schatztruhe holen",
      en: "Pull in the treasure chest",
      zh: "拉来宝箱",
      hi: "ख़ज़ाने का संदूक खींचना",
      es: "Traer el cofre del tesoro",
      ar: "سحب صندوق الكنز",
      ru: "Тянем сундук с сокровищами",
    },
  },
  {
    step: 19,
    title: {
      de: "Goldregen und Hurra",
      en: "Toss the gold – hooray!",
      zh: "抛金币，好耶！",
      hi: "सोना उछालना – हुर्रे!",
      es: "Lluvia de oro, ¡hurra!",
      ar: "رمي الذهب – مرحى!",
      ru: "Золотой дождь – ура!",
    },
  },
  {
    step: 21,
    title: {
      de: "Hinausrudern und Tschüss",
      en: "Row out and wave goodbye",
      zh: "划船离开，挥手再见",
      hi: "चप्पू चलाना और अलविदा",
      es: "Remar y decir adiós",
      ar: "التجديف والوداع",
      ru: "Гребём веслом и прощаемся",
    },
  },
];

/** The video's chapters (YouTube's description): the story's, the first from the video's start, and the pin board. */
export function chapters(video: IslandVideo): Chapter[] {
  const marks = STORY_CHAPTERS.map(({ step, title }) => ({ at: step === 0 ? 0 : STORY_START + video.starts[step]!, title: title[video.language] }));
  return [...marks, { at: video.outroStart, title: "Little Steps to Grow" }];
}
