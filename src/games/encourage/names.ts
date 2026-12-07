import type { EnglishFirst } from "@/lib/language";

// The game's name and its line for grown-ups, kept here rather than in `games.ts`: the game's own row in the language
// table answers for them (`inlineTexts.test.ts`). English first, in all seven app languages. The name is our own and
// plain: never „You are enough“, „Ich bin genug“ or a book's title (research „mutmach-saetze“); the user checks it in the
// trade mark registers before it is published (P-06).

/** The game's name, in the browser tab and in the book „Gefühle“. */
export const ENCOURAGE_TITLE: EnglishFirst = {
  en: "Encouraging Words",
  de: "Mutmach-Sätze",
  zh: "鼓励的话",
  hi: "हिम्मत देने वाली बातें",
  es: "Palabras que dan ánimo",
  ar: "كلمات تشجيع",
  ru: "Слова поддержки",
};

/** Its line for grown-ups. */
export const ENCOURAGE_BLURB: EnglishFirst = {
  en: "Kind words as a poster to print",
  de: "Stärkende Sätze als Poster zum Drucken",
  zh: "可以打印张贴的暖心海报",
  hi: "हिम्मत भरी बातों का पोस्टर, छापने के लिए",
  es: "Frases de ánimo en un póster para imprimir",
  ar: "ملصق بعبارات مشجّعة للطباعة والتعليق",
  ru: "Добрые слова: плакат для печати",
};
