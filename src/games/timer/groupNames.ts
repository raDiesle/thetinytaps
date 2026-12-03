import type { EnglishFirst } from "@/lib/language";

// The sorts of the Timer's start screen (user request, 3 December 2026: „Kategorien wie bei Kleine Abenteuer, z. B.
// klassisch, aufräumen, spiele“), each named once on its coloured area, and the label on the Tidy-Up Song's card.
// Written English first and translated into every app language in the same commit; they stand here on their own, so the
// language table (`languageStatus.ts`) can name them as a part of their own.

/** The sorts of timed pictures, in their order on the start screen; the ways of taking turns follow as a column at the right (`TURNS_GROUP`). */
export const TIMER_GROUPS = {
  /** The Tidy-Up Song and the toy crane: for tidying up, first, since the song is the YouTube video's timer. */
  tidy: { en: "Tidying Up", de: "Aufräumen", zh: "收拾", hi: "सफ़ाई", es: "Recoger", ar: "الترتيب", ru: "Уборка" },
  /** The timers grown-ups know: the red disc, the hourglass, the alarm clock, the pizza, the candles. */
  classic: { en: "Classic", de: "Klassisch", zh: "经典", hi: "क्लासिक", es: "Clásicos", ar: "كلاسيكية", ru: "Классика" },
  /** What grows or passes in nature: the apple tree, the flower, the caterpillar, the sunrise. */
  nature: { en: "Nature", de: "Natur", zh: "大自然", hi: "प्रकृति", es: "Naturaleza", ar: "الطبيعة", ru: "Природа" },
  /** Timers like a game played by itself: the lift, the block house, the treasure tunnel, the marble jar. */
  games: { en: "Games", de: "Spiele", zh: "游戏", hi: "खेल", es: "Juegos", ar: "ألعاب", ru: "Игры" },
} satisfies Record<string, EnglishFirst>;

/** Which sort of timed pictures (`TIMER_GROUPS`). */
export type TimerGroup = keyof typeof TIMER_GROUPS;

/**
 * The label on the Tidy-Up Song's cards: it runs as long as its song, whatever length is set in the row above (user
 * request, 3 December 2026: „ein Label über dem Vorschaubild mit 5 Minuten, weil es immer 5 Minuten abspielt mit Lied“).
 */
export const songLength = (minutes: number): EnglishFirst => ({
  en: `${minutes} minutes`,
  de: `${minutes} Minuten`,
  zh: `${minutes}分钟`,
  hi: `${minutes} मिनट`,
  es: `${minutes} minutos`,
  ar: `${minutes} دقائق`,
  ru: `${minutes} минут`,
});
