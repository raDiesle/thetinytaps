import type { EnglishFirst } from "@/lib/language";

// The story's name, also its name in the book's choice of stories (`BedStoryGame.tsx` in src/games/bedstory), kept here
// rather than in `games.ts`: the story's own row in the language table answers for them (`inlineTexts.test.ts`).

/** The story's name, in the browser tab and under its name in the book's choice of stories. */
export const LAST_LIGHT_TITLE: EnglishFirst = {
  en: "The Last Light in the Forest",
  de: "Das letzte Licht im Wald",
  zh: "森林里的最后一盏灯",
  hi: "जंगल की आख़िरी बत्ती",
  es: "La última luz del bosque",
  ar: "آخر ضوء في الغابة",
  ru: "Последний огонёк в лесу",
};
