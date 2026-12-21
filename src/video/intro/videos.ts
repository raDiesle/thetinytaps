import type { EnglishFirst } from "@/lib/language";
import tidyRoom from "../../games/timer/bilder/aufraeumlied/*.webp?glob";

// What the intro's cover names under the address: the video that follows it (user request, 1 December 2026), so the
// intro is made once per video and language. Written English first and translated into every app language.

/** A video the intro can lead into: its name on the cover and, where it begins on a painted picture, that picture. */
export interface IntroVideoInfo {
  id: string;
  /** What the video shows, under the address on the cover („Tidy-Up Song – 5 Minutes“). */
  title: EnglishFirst;
  /**
   * The picture the video begins on (16 : 9), lying on the book's first page: the camera goes into it as the book
   * opens, so the video seems to start out of the book. Without it the page is plain paper.
   */
  picture?: string;
}

/** The videos there are an intro for, in the order the intro's page offers them. */
export const INTRO_VIDEOS: readonly IntroVideoInfo[] = [
  {
    id: "aufraeumlied-5",
    title: {
      en: "Tidy-Up Song – 5 Minutes",
      de: "Aufräumlied – 5 Minuten",
      zh: "收拾歌 – 5分钟",
      hi: "सफ़ाई का गाना – 5 मिनट",
      es: "Canción de recoger – 5 minutos",
      ar: "أغنية الترتيب – 5 دقائق",
      ru: "Песенка уборки – 5 минут",
    },
    picture: tidyRoom["zimmer.webp"],
  },
  {
    id: "aufraeumlied-10",
    title: {
      en: "Tidy-Up Song – 10 Minutes",
      de: "Aufräumlied – 10 Minuten",
      zh: "收拾歌 – 10分钟",
      hi: "सफ़ाई का गाना – 10 मिनट",
      es: "Canción de recoger – 10 minutos",
      ar: "أغنية الترتيب – 10 دقائق",
      ru: "Песенка уборки – 10 минут",
    },
    picture: tidyRoom["zimmer.webp"],
  },
  {
    id: "zaehne",
    title: {
      en: "Brush Your Teeth Song",
      de: "Zahnputzlied",
      zh: "刷牙歌",
      hi: "दाँत साफ़ करने का गाना",
      es: "Canción para lavarse los dientes",
      ar: "أغنية تنظيف الأسنان",
      ru: "Песенка про чистку зубов",
    },
  },
  {
    id: "toepfchen",
    title: {
      en: "Potty Song",
      de: "Töpfchenlied",
      zh: "便盆歌",
      hi: "पॉटी का गाना",
      es: "Canción del orinal",
      ar: "أغنية النونيّة",
      ru: "Песенка про горшок",
    },
  },
  {
    id: "haende",
    title: {
      en: "Hand Washing Song",
      de: "Händewaschlied",
      zh: "洗手歌",
      hi: "हाथ धोने का गाना",
      es: "Canción para lavarse las manos",
      ar: "أغنية غسل اليدين",
      ru: "Песенка про мытьё рук",
    },
  },
  {
    id: "mutmachlied",
    title: {
      en: "Hug, Hug, Hold You Near – Encouraging Song",
      de: "Komm in den Arm – Mutmach-Lied",
      zh: "抱一抱 – 鼓励歌",
      hi: "गले लगा लूँ – हिम्मत का गीत",
      es: "Abrazo, abrazo – Canción de ánimo",
      ar: "ضمّة ضمّة – أغنية تشجيع",
      ru: "Обниму тебя – песенка поддержки",
    },
  },
  {
    id: "schnullerfee",
    title: {
      en: "Tapsi and the Pacifier Fairy – Read-Aloud Story",
      de: "Tapsi und die Schnullerfee – Vorlesegeschichte",
      zh: "塔普西和奶嘴仙子 – 听故事",
      hi: "टैप्सी और चुसनी परी – सुनो कहानी",
      es: "Tapsi y el hada del chupete – Cuento leído",
      ar: "تابسي وجنية اللهاية – قصة مسموعة",
      ru: "Тапси и фея пустышек – читаем вслух",
    },
  },
  {
    id: "kita",
    title: {
      en: "Tapsi Starts Daycare – Read-Aloud Story",
      de: "Tapsi geht in die Kita – Vorlesegeschichte",
      zh: "塔普西上托儿所 – 听故事",
      hi: "टैप्सी और डेकेयर – सुनो कहानी",
      es: "Tapsi va a la guardería – Cuento leído",
      ar: "تابسي يذهب إلى الحضانة – قصة مسموعة",
      ru: "Тапси идёт в садик – читаем вслух",
    },
  },
  {
    id: "schatzinsel",
    title: {
      en: "Treasure Island – Move Along!",
      de: "Die Schatzinsel – Beweg dich mit!",
      zh: "金银岛 – 一起动起来！",
      hi: "ख़ज़ाने का द्वीप – साथ में हिलो-डुलो!",
      es: "La isla del tesoro – ¡A moverse!",
      ar: "جزيرة الكنز – هيّا نتحرّك!",
      ru: "Остров сокровищ – двигаемся вместе!",
    },
  },
];

/** The video named `id`, or the first one. */
export const introVideo = (id: string | null | undefined) => INTRO_VIDEOS.find((video) => video.id === id) ?? INTRO_VIDEOS[0]!;
