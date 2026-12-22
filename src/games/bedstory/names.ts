import type { EnglishFirst } from "@/lib/language";

// The story's name and its line for grown-ups, kept here rather than in `games.ts`: the story's own row in the language
// table answers for them, not the home page's (`inlineTexts.test.ts`). English first (root CLAUDE.md, user decision,
// 11 November 2026), translated on request (22 November 2026).

/** The story's name, in the browser tab and over its table of contents. */
export const BED_STORY_TITLE: EnglishFirst = {
  en: "Tapsi's Big Bed",
  de: "Tapsis großes Bett",
  zh: "塔普西的大床",
  hi: "टैप्सी का बड़ा बिस्तर",
  es: "La cama grande de Tapsi",
  ar: "سرير تابسي الكبير",
  ru: "Большая кровать Тапси",
};

/**
 * The name of its book on the shelf, among the Alltagshelfer beside „Hair Washing“: what parents look for. „Big Bed“
 * until its second story, „Tapsi's Own Bed“ out of the parents' bed, made it a book about beds (user request, 24 November 2026), then „Bed“
 * until it became the book of sleeping – night, nap and quiet time to come (H-138, H-153, H-154) – under a warmer name
 * (user request, 26 November 2026: „treffender und schöner“).
 */
export const BED_STORY_BOOK: EnglishFirst = {
  en: "Sleep Tight",
  de: "Schlaf gut",
  zh: "睡个好觉",
  hi: "मीठी नींद",
  es: "Dulces sueños",
  ar: "نومًا هنيئًا",
  ru: "Сладких снов",
};

/** What the story is about, on its line in the book's choice beside „Tapsi's Own Bed“. */
export const BED_STORY_KIND: EnglishFirst = {
  en: "From the crib",
  de: "Aus dem Gitterbett",
  zh: "从小床搬出来",
  hi: "पालने से",
  es: "De la cuna",
  ar: "من السرير الصغير",
  ru: "Из кроватки",
};

/** Its line for grown-ups. */
export const BED_STORY_BLURB: EnglishFirst = {
  en: "Own bed – and a flap book for bedtime",
  de: "Ins eigene Bett – und ein Klappbuch abends",
  zh: "搬到自己的床，还有一本睡前翻翻书",
  hi: "अपने बिस्तर तक, और शाम की फ़्लैप किताब",
  es: "A su propia cama, y un libro con solapas",
  ar: "إلى سريره الخاص، وكتاب بطيّات للمساء",
  ru: "В свою кровать – и книжка с окошками",
};

/** The sort of the two stories that prepare a child for a bed of its own, in the book's choice (`BookSort`). */
export const OWN_BED_SORT: EnglishFirst = {
  en: "A bed of their own",
  de: "Ins eigene Bett",
  zh: "睡自己的小床",
  hi: "अपना अलग बिस्तर",
  es: "A su propia cama",
  ar: "النوم في سرير مستقل",
  ru: "В свою кроватку",
};

/** The sort of the good-night stories, flap books to wind down with (user request, 22 December 2026; „Gute Nacht Geschichte“ is what parents search for). */
export const GOOD_NIGHT_SORT: EnglishFirst = {
  en: "Good-night stories",
  de: "Gute-Nacht-Geschichten",
  zh: "晚安故事",
  hi: "सोने से पहले की कहानियाँ",
  es: "Cuentos de buenas noches",
  ar: "حكايات قبل النوم",
  ru: "Сказки на ночь",
};
