import type { EnglishFirst } from "@/lib/language";

// The game's name and its line for grown-ups, kept here rather than in `games.ts`: the game's own row in the language
// table answers for them (`inlineTexts.test.ts`). English first, in all seven app languages, plain words of our own (P-06:
// the user checks names in the trade mark registers before they are published).

/** The game's name, in the browser tab and in the book „Gefühle“. */
export const PRINTABLES_TITLE: EnglishFirst = {
  en: "Things to Print",
  de: "Zum Ausdrucken",
  zh: "打印小卡片",
  hi: "छापने के लिए",
  es: "Para imprimir",
  ar: "للطباعة",
  ru: "Для печати",
};

/** Its line for grown-ups. */
export const PRINTABLES_BLURB: EnglishFirst = {
  en: "Feelings cards, posters, colouring pages",
  de: "Gefühle: Karten, Poster, Ausmalbilder",
  zh: "关于情绪的卡片、海报和涂色页",
  hi: "भावनाओं के कार्ड, पोस्टर और रंगने के चित्र",
  es: "Tarjetas, pósteres y dibujos de emociones",
  ar: "بطاقات وملصقات وصفحات تلوين عن المشاعر",
  ru: "Карточки, плакаты и раскраски о чувствах",
};
