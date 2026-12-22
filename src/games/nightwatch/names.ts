import type { EnglishFirst } from "@/lib/language";

// The story's name and line, also its name in the book's choice of stories (`BedStoryGame.tsx` in src/games/bedstory),
// kept here rather than in `games.ts`: the story's own row in the language table answers for them (`inlineTexts.test.ts`).

/** The story's name, in the browser tab and in the book's choice of stories. */
export const NIGHT_WATCH_TITLE: EnglishFirst = {
  en: "Who Is Awake at Night?",
  de: "Wer ist wach in der Nacht?",
  zh: "夜里谁醒着？",
  hi: "रात में कौन जाग रहा है?",
  es: "¿Quién está despierto de noche?",
  ar: "مَن مستيقظٌ في الليل؟",
  ru: "Кто не спит ночью?",
};

/** One short line for grown-ups about the story, where the choice has room for it. */
export const NIGHT_WATCH_LINE: EnglishFirst = {
  en: "Bruno looks out at the town: behind the bright windows, friendly people look after the night.",
  de: "Bruno schaut hinaus auf die Stadt: Hinter den hellen Fenstern geben freundliche Leute auf die Nacht acht.",
  zh: "布鲁诺望着窗外的小城：亮着灯的窗户后面，友善的人们在守护夜晚。",
  hi: "ब्रूनो खिड़की से शहर देखता है: रोशन खिड़कियों के पीछे दयालु लोग रात की देखभाल करते हैं।",
  es: "Bruno mira la ciudad: detrás de las ventanas encendidas, gente amable cuida de la noche.",
  ar: "ينظر برونو إلى المدينة: خلف النوافذ المضيئة أناسٌ لطفاء يرعون الليل.",
  ru: "Бруно смотрит на город: за светлыми окнами добрые люди берегут ночь.",
};
