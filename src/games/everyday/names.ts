import type { TargetLanguageId } from "@/content/targetLanguages";
import type { EnglishFirst } from "@/lib/language";
import type { StorySort } from "./stories";

// The game's and its stories' names, kept here rather than in `games.ts`, so the game's row in the language table
// answers for them (`inlineTexts.test.ts`). English first (root CLAUDE.md), in every app language.

/** The game's name, on its book on the shelf and over its cards. */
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

/**
 * How many pages a story has, on its card („10 pages“, `GameMode.tag`; user request, 8 December 2026), by the language's
 * plural forms (`Intl.PluralRules`: Russian 2–4 „страницы“, 5–20 „страниц“, Arabic 3–10 „صفحات“, 11–99 „صفحة“).
 */
const PAGE_FORMS: Partial<Record<TargetLanguageId, Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }>> & { en: { other: string } } = {
  en: { one: "{n} page", other: "{n} pages" },
  de: { one: "{n} Seite", other: "{n} Seiten" },
  zh: { other: "{n}页" },
  hi: { other: "{n} पेज" },
  es: { one: "{n} página", other: "{n} páginas" },
  ar: { one: "صفحة واحدة", two: "صفحتان", few: "{n} صفحات", other: "{n} صفحة" },
  ru: { one: "{n} страница", few: "{n} страницы", other: "{n} страниц" },
};

/** A story's number of pages in the language given, for its card. */
export function pagesLabel(count: number, language: TargetLanguageId): string {
  const forms = PAGE_FORMS[language] ?? PAGE_FORMS.en;
  return (forms[new Intl.PluralRules(language).select(count)] ?? forms.other).replace("{n}", String(count));
}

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

/**
 * Each sort's short name, on its book lying in the stack „More Stories“ on the shelf (`ShelfStack`, user request, 8
 * December 2026): one or two plain words, so it stands in one line on the narrow book, where the sort's full name over its
 * cards would be too small to read.
 */
export const SORT_SPINES: Record<StorySort, EnglishFirst> = {
  arzt: { en: "Doctor", de: "Arzt", zh: "看医生", hi: "डॉक्टर", es: "Médico", ar: "الطبيب", ru: "Врач" },
  abschied: { en: "Goodbye", de: "Abschied", zh: "分别", hi: "अलविदा", es: "Adiós", ar: "الوداع", ru: "Прощание" },
  angst: { en: "Fear", de: "Angst", zh: "害怕", hi: "डर", es: "Miedo", ar: "الخوف", ru: "Страх" },
  wut: { en: "Anger", de: "Wut", zh: "生气", hi: "गुस्सा", es: "Enojo", ar: "الغضب", ru: "Злость" },
  unterwegs: { en: "On the go", de: "Unterwegs", zh: "出门", hi: "रास्ते में", es: "De camino", ar: "في الطريق", ru: "В дороге" },
  alltag: { en: "Every day", de: "Alltag", zh: "每一天", hi: "हर दिन", es: "Cada día", ar: "كل يوم", ru: "Будни" },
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
  umzug: {
    en: "We're Moving",
    de: "Wir ziehen um",
    zh: "我们搬家啦",
    hi: "हम नए घर जा रहे हैं",
    es: "Nos mudamos",
    ar: "ننتقل إلى بيت جديد",
    ru: "Мы переезжаем",
  },
  krankenhaus: {
    en: "Bruno Goes to Hospital",
    de: "Bruno im Krankenhaus",
    zh: "布鲁诺去医院",
    hi: "ब्रूनो अस्पताल में",
    es: "Bruno va al hospital",
    ar: "برونو في المستشفى",
    ru: "Бруно в больнице",
  },
  anziehen: { en: "I Get Dressed!", de: "Ich zieh mich an!", zh: "我自己穿衣服！", hi: "चलो, कपड़े पहनें!", es: "¡Me visto!", ar: "هيّا نلبس!", ru: "Я одеваюсь!" },
  hauen: {
    en: "Stop, Not Hit",
    de: "Stopp statt hauen",
    zh: "说“停”，不打人",
    hi: "मारो नहीं, “रुको!” कहो",
    es: "¡Alto!, sin pegar",
    ar: "«توقّف!» بدل الضرب",
    ru: "«Стоп!» вместо удара",
  },
  abwechseln: {
    en: "First You, Then Me",
    de: "Erst du, dann ich",
    zh: "你先，然后轮到我",
    hi: "पहले तुम, फिर मैं",
    es: "Primero tú, luego yo",
    ar: "أنت أولًا، ثم أنا",
    ru: "Сначала ты, потом я",
  },
  probieren: {
    en: "The Tasting Plate",
    de: "Der Probier-Teller",
    zh: "试一试小盘子",
    hi: "चखने की छोटी प्लेट",
    es: "El platito de probar",
    ar: "صحن التذوّق",
    ru: "Тарелочка для пробы",
  },
  gewitter: {
    en: "Boom Goes the Sky",
    de: "Bumm macht der Himmel",
    zh: "天空轰隆隆",
    hi: "आसमान करे धड़ाम",
    es: "¡Bum!, hace el cielo",
    ar: "السماء تقول: بوم!",
    ru: "Бум! — говорит небо",
  },
  fliegen: {
    en: "We're Flying!",
    de: "Wir fliegen!",
    zh: "我们坐飞机啦！",
    hi: "हम हवाई जहाज़ में!",
    es: "¡Vamos en avión!",
    ar: "نطير بالطائرة!",
    ru: "Мы летим!",
  },
  schwimmbad: {
    en: "Splash! At the Pool",
    de: "Platsch! Im Schwimmbad",
    zh: "扑通！去游泳池",
    hi: "छपाक! स्विमिंग पूल में",
    es: "¡Chap! En la piscina",
    ar: "طشّ! في المسبح",
    ru: "Плюх! В бассейне",
  },
  krallen: {
    en: "Little Claws",
    de: "Kleine Krallen",
    zh: "小爪子",
    hi: "छोटे-छोटे नाखून",
    es: "Garritas",
    ar: "مخالب صغيرة",
    ru: "Маленькие коготки",
  },
  verreisen: {
    en: "Papa Goes Away",
    de: "Papa verreist",
    zh: "爸爸出差了",
    hi: "पापा सफ़र पर",
    es: "Papá se va de viaje",
    ar: "بابا مسافر",
    ru: "Папа уезжает",
  },
  silvester: {
    en: "Bang Goes the Sky",
    de: "Peng macht der Himmel",
    zh: "天空砰砰响",
    hi: "आसमान करे पटाख़ा",
    es: "¡Pum!, hace el cielo",
    ar: "السماء تقول: طاخ!",
    ru: "Бах! — говорит небо",
  },
  wiedergut: {
    en: "Friends Again",
    de: "Wieder gut",
    zh: "又和好啦",
    hi: "फिर से दोस्त",
    es: "Amigos otra vez",
    ar: "أصدقاء من جديد",
    ru: "Снова друзья",
  },
  troesten: {
    en: "Bruno Comforts",
    de: "Bruno tröstet",
    zh: "布鲁诺来安慰",
    hi: "ब्रूनो दिलासा देता है",
    es: "Bruno consuela",
    ar: "برونو يواسي",
    ru: "Бруно утешает",
  },
  hund: {
    en: "The Big Dog",
    de: "Der große Hund",
    zh: "大狗来了",
    hi: "बड़ा कुत्ता",
    es: "El perro grande",
    ar: "الكلب الكبير",
    ru: "Большая собака",
  },
  besuch: {
    en: "Uncle Bear Visits",
    de: "Onkel Bär kommt zu Besuch",
    zh: "熊叔叔来做客",
    hi: "भालू चाचा आए",
    es: "Viene el tío Oso",
    ar: "العمّ الدبّ في زيارة",
    ru: "Дядя Медведь в гостях",
  },
  allein: {
    en: "All By Myself – Almost!",
    de: "Ich kann das allein – fast!",
    zh: "我自己来——差一点！",
    hi: "सब ख़ुद से – लगभग!",
    es: "¡Lo hago yo… casi!",
    ar: "أستطيع وحدي… تقريبًا!",
    ru: "Я сам… почти!",
  },
  nachhause: {
    en: "One More Slide",
    de: "Noch einmal rutschen",
    zh: "再滑一次",
    hi: "एक बार और फिसलना",
    es: "Una vez más por el tobogán",
    ar: "مرّة أخرى على الزحليقة",
    ru: "Ещё разок с горки",
  },
  hase: {
    en: "Where Is Bunny?",
    de: "Wo ist Hase?",
    zh: "小兔子去哪儿了？",
    hi: "खरगोश कहाँ है?",
    es: "¿Dónde está el conejito?",
    ar: "أين الأرنب؟",
    ru: "Где зайка?",
  },
  traum: {
    en: "A Bad Dream",
    de: "Ein böser Traum",
    zh: "做了一个噩梦",
    hi: "एक बुरा सपना",
    es: "Un mal sueño",
    ar: "حلم مزعج",
    ru: "Страшный сон",
  },
  knie: {
    en: "Ouch, My Knee!",
    de: "Aua, mein Knie!",
    zh: "哎哟，我的膝盖！",
    hi: "आह, मेरा घुटना!",
    es: "¡Ay, mi rodilla!",
    ar: "آه، ركبتي!",
    ru: "Ой, коленка!",
  },
  aufwachen: {
    en: "Waking Up Takes Time",
    de: "Aufwachen dauert",
    zh: "醒来要慢慢来",
    hi: "जागने में समय लगता है",
    es: "Despertar lleva su tiempo",
    ar: "الاستيقاظ يحتاج وقتًا",
    ru: "Просыпаться не спеша",
  },
  stopp: {
    en: "Stop Means Stop",
    de: "Stopp heißt Stopp",
    zh: "停就是停",
    hi: "रुको मतलब रुको",
    es: "Para es para",
    ar: "توقّف يعني توقّف",
    ru: "Стоп значит стоп",
  },
  zuschauen: {
    en: "Just Watching First",
    de: "Erst mal zuschauen",
    zh: "先看一看",
    hi: "पहले बस देखना",
    es: "Primero, solo mirar",
    ar: "أتفرّج أوّلًا",
    ru: "Сначала посмотрю",
  },
  fest: {
    en: "So Many People!",
    de: "So viele Leute!",
    zh: "好多人呀！",
    hi: "कितने सारे लोग!",
    es: "¡Cuánta gente!",
    ar: "ناس كثيرون!",
    ru: "Сколько народу!",
  },
  geschenk: {
    en: "The Present Is for Lina",
    de: "Das Geschenk ist für Lina",
    zh: "礼物是给丽娜的",
    hi: "तोहफ़ा लीना के लिए है",
    es: "El regalo es para Lina",
    ar: "الهدية لِلينة",
    ru: "Подарок для Лины",
  },
  verschieden: {
    en: "Everyone Is Different",
    de: "Alle sind verschieden",
    zh: "每个人都不一样",
    hi: "सब अलग-अलग हैं",
    es: "Todos somos distintos",
    ar: "كلّنا مختلفون",
    ru: "Все разные",
  },
};
