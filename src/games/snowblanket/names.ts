import type { EnglishFirst } from "@/lib/language";

// The story's name, also its name in the book's choice of stories (`BedStoryGame.tsx` in src/games/bedstory), kept here
// rather than in `games.ts`: the story's own row in the language table answers for them (`inlineTexts.test.ts`).

/** The story's name, in the browser tab and under its name in the book's choice of stories. */
export const SNOW_BLANKET_TITLE: EnglishFirst = {
  en: "The Snow Tucks Everyone In",
  de: "Der Schnee deckt alle zu",
  zh: "雪花给大家盖被子",
  hi: "बर्फ़ सबको ओढ़ाती है",
  es: "La nieve arropa a todos",
  ar: "الثلجُ يُغطّي الجميعَ",
  ru: "Снег всех укрывает",
};
