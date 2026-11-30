import type { EnglishFirst } from "@/lib/language";

// The Tidy-Up Song (H-119 with H-135, 30 November 2026): a painted children's room tidied place by place along the
// song „Aufräumzeit“, five minutes quick or ten minutes calm. Written English first and translated into every app
// language in the same commit; its texts stand here on their own, so the language table (`languageStatus.ts`) can name
// them as a part of their own.

/** The group of its two cards at the very front of the start screen (H-119), named on its frame like „Abwechseln“. */
export const TIDY_SONG_GROUP: EnglishFirst = {
  en: "Tidy-Up Song",
  de: "Aufräumlied",
  zh: "收拾歌",
  hi: "सफ़ाई का गाना",
  es: "Canción de recoger",
  ar: "أغنية الترتيب",
  ru: "Песенка уборки",
};

/** The quick five minutes' name, read out and as the card's tooltip. */
export const TIDY_SONG5_NAME: EnglishFirst = {
  en: "Tidy-Up Song, quick (5 minutes)",
  de: "Aufräumlied, schnell (5 Minuten)",
  zh: "收拾歌，快版（5分钟）",
  hi: "सफ़ाई का गाना, तेज़ (5 मिनट)",
  es: "Canción de recoger, rápida (5 minutos)",
  ar: "أغنية الترتيب، سريعة (5 دقائق)",
  ru: "Песенка уборки, быстрая (5 минут)",
};

/** The calm ten minutes' name, read out and as the card's tooltip. */
export const TIDY_SONG10_NAME: EnglishFirst = {
  en: "Tidy-Up Song, calm (10 minutes)",
  de: "Aufräumlied, ruhig (10 Minuten)",
  zh: "收拾歌，慢版（10分钟）",
  hi: "सफ़ाई का गाना, धीमा (10 मिनट)",
  es: "Canción de recoger, tranquila (10 minutos)",
  ar: "أغنية الترتيب، هادئة (10 دقائق)",
  ru: "Песенка уборки, спокойная (10 минут)",
};

/**
 * What it says as it starts and at the end (H-72) – only while its song is not there yet: once the song plays, it sings
 * both itself, and no line is said over it.
 */
export const TIDY_SONG_LINES: { start: EnglishFirst; end: EnglishFirst } = {
  start: {
    en: "Tidy-up time! Everything goes back to its place.",
    de: "Aufräumzeit! Alles kommt an seinen Platz.",
    zh: "收拾时间到！东西都回到自己的家。",
    hi: "सफ़ाई का समय! चलो, हर चीज़ अपनी जगह पर रखें।",
    es: "¡Hora de recoger! Cada cosa vuelve a su sitio.",
    ar: "وقت الترتيب! هيّا نُعيد كلّ شيء إلى مكانه.",
    ru: "Время уборки! Всё на свои места.",
  },
  end: {
    en: "All tidy! Everything is in its place.",
    de: "Alles aufgeräumt! Alles ist an seinem Platz.",
    zh: "收拾好了！东西都回家了。",
    hi: "सब साफ़! हर चीज़ अपनी जगह पर है।",
    es: "¡Todo recogido! Cada cosa está en su sitio.",
    ar: "كلّ شيء مُرتّب! كلّ شيء في مكانه.",
    ru: "Всё убрано! Всё на своих местах.",
  },
};
