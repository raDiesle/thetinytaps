import type { EnglishFirst } from "@/lib/language";

// „Du wählst“'s name, its line for grown-ups and its first card's name, kept here rather than in `games.ts`: the game's
// own row in the language table answers for them (`inlineTexts.test.ts`). English first, in all seven app languages.

/** The menu's name, in the browser tab and in the book „Gefühle“: the child picks the answer (user request, 8 December 2026: „vom Sinn: Das Kind wählt“). */
export const CHOOSE_TITLE: EnglishFirst = {
  en: "You Choose",
  de: "Du wählst",
  zh: "你来选",
  hi: "तुम चुनो",
  es: "Tú eliges",
  // „Let's choose“: an Arabic imperative would say whether the child is a boy or a girl.
  ar: "هيّا نختار",
  ru: "Ты выбираешь",
};

/** Its line for grown-ups. */
export const CHOOSE_BLURB: EnglishFirst = {
  en: "What to do, what happened, how they feel",
  de: "Was tun? Was ist passiert? Wie geht's?",
  zh: "怎么做、发生了什么、心情怎么样",
  hi: "क्या करें, क्या हुआ, कैसा लग रहा है",
  es: "Qué hacer, qué pasó, cómo se sienten",
  ar: "ماذا نفعل، ماذا حدث، وكيف نشعر",
  ru: "Как поступить, что случилось, как дела",
};

/** The first card's name, opening „Alltagssituationen“: what the little bear can do with a feeling (user's words: „Wie verhalten?“). */
export const BEHAVE_TITLE: EnglishFirst = {
  en: "What to Do?",
  de: "Wie verhalten?",
  zh: "怎么做？",
  hi: "क्या करें?",
  es: "¿Qué hacer?",
  ar: "ماذا نفعل؟",
  ru: "Как поступить?",
};
