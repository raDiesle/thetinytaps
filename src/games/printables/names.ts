import type { EnglishFirst } from "@/lib/language";

// The game's name and its line for grown-ups, kept here rather than in `games.ts`: the game's own row in the language
// table answers for them (`inlineTexts.test.ts`). English first, in all seven app languages, plain words of our own (P-06:
// the user checks names in the trade mark registers before they are published).

/** The game's name, in the browser tab and in the book „Gefühle“ (user request, 8 December 2026: „Zum Ausdrucken“ said
 * only what one does with it, the sayings are what it is about). */
export const PRINTABLES_TITLE: EnglishFirst = {
  en: "Sayings & Cards",
  de: "Sprüche & Karten",
  zh: "暖心话与小卡片",
  hi: "प्यारी बातें और कार्ड",
  es: "Frases y tarjetas",
  ar: "عبارات وبطاقات",
  ru: "Добрые слова и карточки",
};

/** Its line for grown-ups. */
export const PRINTABLES_BLURB: EnglishFirst = {
  en: "Sayings, cards and posters to print",
  de: "Sprüche, Karten und Poster zum Drucken",
  zh: "可打印的暖心话、情绪卡片和海报",
  hi: "छापने के लिए प्यारी बातें, कार्ड और पोस्टर",
  es: "Frases, tarjetas y pósteres para imprimir",
  ar: "عبارات وبطاقات وملصقات عن المشاعر للطباعة",
  ru: "Добрые слова, карточки и плакаты",
};
