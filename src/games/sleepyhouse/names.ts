import type { EnglishFirst } from "@/lib/language";

// The story's name and its line, also its name in the book's choice of stories (`BedStoryGame.tsx` in src/games/bedstory),
// kept here rather than in `games.ts`: the story's own row in the language table answers for them (`inlineTexts.test.ts`).

/** The story's name, in the browser tab and under its name in the book's choice of stories. */
export const SLEEPY_HOUSE_TITLE: EnglishFirst = {
  en: "The House That Couldn't Sleep",
  de: "Das Haus, das nicht schlafen konnte",
  zh: "睡不着的小房子",
  hi: "वह घर जिसे नींद नहीं आ रही थी",
  es: "La casa que no podía dormir",
  ar: "البيت الذي لم يستطع النوم",
  ru: "Домик, который не мог уснуть",
};

/** One short line for grown-ups: what the story is, beside its title in the choice. */
export const SLEEPY_HOUSE_LINE: EnglishFirst = {
  en: "Putting the house to bed, room by room",
  de: "Das Haus ins Bett bringen, Zimmer für Zimmer",
  zh: "一间一间，哄小房子睡觉",
  hi: "कमरा-दर-कमरा घर को सुलाना",
  es: "Acostar la casa, habitación por habitación",
  ar: "ننيّم البيت غرفةً بعد غرفة",
  ru: "Укладываем домик спать, комнату за комнатой",
};
