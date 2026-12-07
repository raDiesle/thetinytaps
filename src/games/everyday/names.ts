import type { EnglishFirst } from "@/lib/language";
import type { StorySort } from "./stories";

// The game's and its stories' names, kept here rather than in `games.ts`, so the game's row in the language table
// answers for them (`inlineTexts.test.ts`). English first (root CLAUDE.md), in every app language.

/** The game's name in the book „Feelings“. */
export const EVERYDAY_TITLE: EnglishFirst = {
  en: "Everyday Stories",
  de: "Geschichten aus dem Alltag",
  zh: "日常小故事",
  hi: "रोज़ की कहानियाँ",
  es: "Cuentos del día a día",
  ar: "حكايات من كل يوم",
  ru: "Истории на каждый день",
};

/** Its line for grown-ups. */
export const EVERYDAY_BLURB: EnglishFirst = {
  en: "Short stories for everyday troubles",
  de: "Kurze Geschichten für Alltagsnöte",
  zh: "陪孩子面对日常小难题的短故事",
  hi: "रोज़ की छोटी मुश्किलों की कहानियाँ",
  es: "Cuentos cortos para los apuros diarios",
  ar: "قصص قصيرة لصعوبات كل يوم",
  ru: "Короткие истории о трудностях дня",
};

/** Each sort's name over its cards; the order is the cards' order. */
export const SORTS: Record<StorySort, EnglishFirst> = {
  arzt: {
    en: "Doctor and feeling ill",
    de: "Beim Arzt und krank",
    zh: "看医生和生病",
    hi: "डॉक्टर और बीमारी",
    es: "Médico y enfermedad",
    ar: "عند الطبيب وفي المرض",
    ru: "У врача и когда болеешь",
  },
  abschied: {
    en: "Goodbyes and waiting",
    de: "Abschied und Warten",
    zh: "分别和等待",
    hi: "अलविदा और इंतज़ार",
    es: "Despedidas y esperas",
    ar: "الوداع والانتظار",
    ru: "Прощание и ожидание",
  },
  angst: { en: "Fear", de: "Angst", zh: "害怕", hi: "डर", es: "Miedo", ar: "الخوف", ru: "Страх" },
  wut: {
    en: "Anger and quarrels",
    de: "Wut und Streit",
    zh: "生气和吵架",
    hi: "गुस्सा और झगड़ा",
    es: "Enojo y peleas",
    ar: "الغضب والخلاف",
    ru: "Злость и ссоры",
  },
  unterwegs: { en: "On the go", de: "Unterwegs", zh: "出门在外", hi: "रास्ते में", es: "De camino", ar: "في الطريق", ru: "В дороге" },
  alltag: { en: "Every day", de: "Jeden Tag", zh: "每一天", hi: "हर दिन", es: "Cada día", ar: "كل يوم", ru: "Каждый день" },
};

/** Each story's title by its id, on its card and in the browser tab. */
export const STORY_TITLES: Record<string, EnglishFirst> = {
  krank: {
    en: "Tapsi Feels Ill",
    de: "Tapsi ist krank",
    zh: "塔普西生病了",
    hi: "टैप्सी बीमार है",
    es: "Tapsi se siente mal",
    ar: "تابسي مريض",
    ru: "Тапси заболел",
  },
  pieks: {
    en: "The Little Prick",
    de: "Der kleine Pieks",
    zh: "小小的一针",
    hi: "छोटी-सी सुई",
    es: "El pinchacito",
    ar: "وخزة صغيرة",
    ru: "Маленький укольчик",
  },
  wiederkommen: {
    en: "Mama Comes Back",
    de: "Mama kommt wieder",
    zh: "妈妈会回来",
    hi: "मम्मी वापस आती हैं",
    es: "Mamá vuelve",
    ar: "ماما ترجع",
    ru: "Мама вернётся",
  },
  schatten: {
    en: "Who Lives in the Shadow?",
    de: "Wer wohnt im Schatten?",
    zh: "影子里住着谁？",
    hi: "परछाईं में कौन रहता है?",
    es: "¿Quién vive en la sombra?",
    ar: "من يسكن في الظل؟",
    ru: "Кто живёт в тени?",
  },
  wut: {
    en: "When Anger Comes",
    de: "Wenn die Wut kommt",
    zh: "生气来了",
    hi: "जब गुस्सा आता है",
    es: "Cuando llega el enojo",
    ar: "عندما يأتي الغضب",
    ru: "Когда приходит злость",
  },
  anschnallen: {
    en: "Click! Buckle Up",
    de: "Klick! Anschnallen",
    zh: "咔嗒！系好安全带",
    hi: "क्लिक! बेल्ट लगाओ",
    es: "¡Clic! Abróchate",
    ar: "كليك! نربط الحزام",
    ru: "Щёлк! Пристегнись",
  },
};
