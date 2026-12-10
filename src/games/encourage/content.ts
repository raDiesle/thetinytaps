import type { EnglishFirst } from "@/lib/language";

// The ten sentences of the poster „Mutmach-Sätze“ (idea P-01), the ⭐ ones of the research „mutmach-saetze“: what a
// grown-up says to a small child that strengthens it – loved as it is, feelings may be, trying and mistakes, courage
// that may be small, its own body, asking for help, belonging together. Never praise of a fixed trait („so clever“),
// never a comparison, never praise for being a boy or a girl, never love on a condition (the research's rules, src/content/research/).
// English first, in all seven app languages, each written freshly in its language rather than word for word, and in a
// form that never changes for boy or girl – nor for the grown-up saying it (Hindi and Russian bend verbs by the
// speaker too): I-, we- or impersonal sentences, no past tense, no adjective about the child.

/** One sentence of the poster, with its painted picture (`bilder/<id>.webp`, queued in `pictures.ts`). */
export interface Sentence {
  /** Its picture's file name and its step in the address (`?seite=`). */
  id: SentenceId;
  /** What it says, in every app language. */
  text: EnglishFirst;
  /** The colour of its tile, a soft wash behind picture and sentence. */
  wash: string;
  /**
   * What it is about in a word or two (a noun or a verb), beside its picture on the small poster of the card „Als
   * Poster“, where the whole sentence would be too small to read (user request, 8 December 2026: real words there, never
   * grey bars).
   */
  gist: EnglishFirst;
}

/** The sentences' ids, in the poster's order. */
export type SentenceId = "love" | "glad" | "cry" | "angry" | "try" | "mistakes" | "courage" | "body" | "help" | "team";

/** The ten sentences in the poster's order: loved and wanted first, then feelings, trying, courage, body, help, together. */
export const SENTENCES: Sentence[] = [
  {
    id: "love",
    wash: "#fde3df",
    gist: { en: "Being loved", de: "Lieb haben", zh: "被爱", hi: "प्यार", es: "Querer", ar: "الحب", ru: "Любовь" },
    text: {
      en: "I love you just as you are.",
      de: "Ich hab dich lieb – so wie du bist.",
      zh: "无论你是什么样子，我都爱你。",
      hi: "मुझे तुमसे प्यार है – तुम जैसे भी हो।",
      es: "Te quiero tal como eres.",
      ar: "أحبّك كما أنت.",
      ru: "Я люблю тебя просто потому, что ты есть.",
    },
  },
  {
    id: "glad",
    wash: "#fff1c9",
    gist: { en: "Being here", de: "Da sein", zh: "在一起", hi: "साथ होना", es: "Estar aquí", ar: "معًا", ru: "Быть рядом" },
    text: {
      en: "I'm so glad you're here.",
      de: "Schön, dass du da bist.",
      zh: "有你在，真好。",
      hi: "तुम यहाँ हो, यह बहुत अच्छा है।",
      es: "Qué bien que estés aquí.",
      ar: "وجودك معنا جميل.",
      ru: "Как хорошо, что ты с нами.",
    },
  },
  {
    id: "cry",
    wash: "#dcecf8",
    gist: { en: "Crying", de: "Weinen dürfen", zh: "可以哭", hi: "रोना", es: "Llorar", ar: "البكاء", ru: "Плакать" },
    text: {
      en: "It's okay to cry. I'm here with you.",
      de: "Weinen ist okay. Ich bin bei dir.",
      zh: "想哭就哭吧，我陪着你。",
      hi: "रोना ठीक है। मैं तुम्हारे पास हूँ।",
      es: "Está bien llorar. Estoy contigo.",
      ar: "البكاء لا بأس به. أنا معك.",
      ru: "Плакать можно. Я рядом.",
    },
  },
  {
    id: "angry",
    wash: "#fbdccd",
    gist: { en: "Being angry", de: "Wut zeigen", zh: "生气", hi: "गुस्सा", es: "Enojarse", ar: "الغضب", ru: "Злиться" },
    text: {
      en: "Being angry is okay. Hitting is not.",
      de: "Wütend sein ist okay. Hauen nicht.",
      zh: "生气没关系，但不能打人。",
      hi: "गुस्सा आना ठीक है। मारना नहीं।",
      es: "Enojarse está bien. Pegar, no.",
      ar: "الغضب لا بأس به، أمّا الضرب فلا.",
      ru: "Злиться можно. Драться нельзя.",
    },
  },
  {
    id: "try",
    wash: "#e2f2d5",
    gist: { en: "Trying", de: "Probieren", zh: "尝试", hi: "कोशिश", es: "Intentar", ar: "المحاولة", ru: "Пробовать" },
    text: {
      en: "Trying is great.",
      de: "Probieren ist toll.",
      zh: "试一试，真棒。",
      hi: "कोशिश करना बहुत अच्छा है।",
      es: "Intentarlo es genial.",
      ar: "المحاولة رائعة.",
      ru: "Пробовать — здорово.",
    },
  },
  {
    id: "mistakes",
    wash: "#e9e1f5",
    gist: { en: "Making mistakes", de: "Fehler machen", zh: "犯错", hi: "गलतियाँ", es: "Equivocarse", ar: "الأخطاء", ru: "Ошибаться" },
    text: {
      en: "Mistakes are okay. We learn from them.",
      de: "Fehler sind okay. Wir lernen dabei.",
      zh: "犯错没关系，我们从中学习。",
      hi: "ग़लतियाँ ठीक हैं। उनसे हम सीखते हैं।",
      es: "Equivocarse está bien. Así aprendemos.",
      ar: "الأخطاء لا بأس بها، فمنها نتعلّم.",
      ru: "Ошибаться можно. Так мы учимся.",
    },
  },
  {
    id: "courage",
    wash: "#d6eef0",
    gist: { en: "Being brave", de: "Mut haben", zh: "勇气", hi: "हिम्मत", es: "Tener valor", ar: "الشجاعة", ru: "Смелость" },
    text: {
      en: "Courage can be small.",
      de: "Mut darf klein sein.",
      zh: "勇气可以很小。",
      hi: "हिम्मत छोटी भी हो सकती है।",
      es: "El valor puede ser pequeño.",
      ar: "الشجاعة يمكن أن تكون صغيرة.",
      ru: "Смелость может быть маленькой.",
    },
  },
  {
    id: "body",
    wash: "#fde6ee",
    gist: { en: "My body", de: "Mein Körper", zh: "我的身体", hi: "मेरा शरीर", es: "Mi cuerpo", ar: "جسمي", ru: "Моё тело" },
    text: {
      en: "Your body belongs to you.",
      de: "Dein Körper gehört dir.",
      zh: "你的身体属于你自己。",
      hi: "तुम्हारा शरीर तुम्हारा है।",
      es: "Tu cuerpo es tuyo.",
      ar: "جسمك ملكك وحدك.",
      ru: "Твоё тело — только твоё.",
    },
  },
  {
    id: "help",
    wash: "#fdecd2",
    gist: { en: "Asking for help", de: "Hilfe holen", zh: "求助", hi: "मदद माँगना", es: "Pedir ayuda", ar: "طلب المساعدة", ru: "Просить помощи" },
    text: {
      en: "Asking for help is good.",
      de: "Hilfe holen ist gut.",
      zh: "请人帮忙，是好事。",
      hi: "मदद माँगना अच्छा है।",
      es: "Pedir ayuda está bien.",
      ar: "طلب المساعدة شيء جميل.",
      ru: "Просить о помощи — это хорошо.",
    },
  },
  {
    id: "team",
    wash: "#dfe9d0",
    gist: { en: "One team", de: "Ein Team", zh: "一个团队", hi: "एक टीम", es: "Un equipo", ar: "فريق واحد", ru: "Одна команда" },
    text: {
      en: "We're a team.",
      de: "Wir sind ein Team.",
      zh: "我们是一个团队。",
      hi: "हम एक टीम हैं।",
      es: "Somos un equipo.",
      ar: "نحن فريق واحد.",
      ru: "Мы — одна команда.",
    },
  },
];

/** The line over the poster: its own title (never „You are enough“ or a book's title, P-06). */
export const POSTER_TITLE: EnglishFirst = {
  en: "Words that help us grow",
  de: "Sätze, die stark machen",
  zh: "陪你长大的话",
  hi: "बढ़ने में साथ देने वाली बातें",
  es: "Palabras que nos ayudan a crecer",
  ar: "كلمات تساعدنا على أن نكبر",
  ru: "Слова, с которыми мы растём",
};

/** The switch's song half, its name read out: sing the Mutmach-Lied. */
export const SING_SONG: EnglishFirst = {
  en: "Sing the song",
  de: "Das Lied singen",
  zh: "唱这首歌",
  hi: "गाना चलाएँ",
  es: "Cantar la canción",
  ar: "شغّلوا الأغنية",
  ru: "Включить песню",
};

/** The card on „Sprüche & Karten“ that sings the song at once (user request, 8 December 2026: „Als Lied“). */
export const MODE_SONG: EnglishFirst = { en: "As a song", de: "Als Lied", zh: "听歌曲", hi: "गाने के रूप में", es: "Como canción", ar: "كأغنية", ru: "Песней" };

/** The song card's line for grown-ups. */
export const MODE_SONG_NOTE: EnglishFirst = {
  en: "The song plays, and the pictures turn with it",
  de: "Das Lied spielt, die Bilder blättern mit",
  zh: "歌声响起，图片跟着翻页",
  hi: "गाना चलता है और तस्वीरें साथ-साथ बदलती हैं",
  es: "Suena la canción y las imágenes pasan con ella",
  ar: "تُشغَّل الأغنية وتتقلّب الصور معها",
  ru: "Звучит песня, и картинки листаются вместе с ней",
};

/**
 * The read-aloud side of the switch in the bottom right corner and the card „Zum Vorlesen“ (user request, 10 December
 * 2026): one picture after the other, turned by a tap, its sentence read aloud – by Tapsi's voice once recorded, or by
 * the grown-up.
 */
export const MODE_READ: EnglishFirst = {
  en: "Read aloud",
  de: "Zum Vorlesen",
  zh: "朗读",
  hi: "पढ़कर सुनाएँ",
  es: "Para leer",
  ar: "للقراءة بصوت عالٍ",
  ru: "Читать вслух",
};

/** The read-aloud card's line for grown-ups. */
export const MODE_READ_NOTE: EnglishFirst = {
  en: "One picture after another, to read aloud together",
  de: "Bild für Bild, zum gemeinsamen Vorlesen",
  zh: "一张接一张，一起大声读",
  hi: "एक के बाद एक तस्वीर, साथ मिलकर पढ़ें",
  es: "Una imagen tras otra, para leer juntos en voz alta",
  ar: "صورة بعد صورة، لنقرأها معًا بصوت عالٍ",
  ru: "Картинка за картинкой — читайте вместе вслух",
};

/** The switch in the bottom right corner, read out: the song or reading aloud. */
export const SONG_OR_READ: EnglishFirst = {
  en: "Song or read aloud",
  de: "Lied oder Vorlesen",
  zh: "唱歌还是朗读",
  hi: "गाना या पढ़कर सुनाना",
  es: "Canción o lectura",
  ar: "أغنية أم قراءة",
  ru: "Песня или чтение вслух",
};

/** The time pill beside the bar while the song sings, read out. */
export const TIME_LEFT: EnglishFirst = {
  en: "Time left",
  de: "Restzeit",
  zh: "剩余时间",
  hi: "बाकी समय",
  es: "Tiempo restante",
  ar: "الوقت المتبقي",
  ru: "Осталось времени",
};

/** The bar's name, read out: how far the song or the pictures are. */
export const PROGRESS: EnglishFirst = {
  en: "Progress",
  de: "Fortschritt",
  zh: "进度",
  hi: "प्रगति",
  es: "Progreso",
  ar: "التقدّم",
  ru: "Сколько уже позади",
};

/** The count beside the bar while reading aloud, read out: the picture shown of all of them. */
export const PICTURE_OF: EnglishFirst = {
  en: "Picture {1} of {2}",
  de: "Bild {1} von {2}",
  zh: "第 {1} 张，共 {2} 张",
  hi: "{2} में से तस्वीर {1}",
  es: "Imagen {1} de {2}",
  ar: "الصورة {1} من {2}",
  ru: "Картинка {1} из {2}",
};

/** The card on „Sprüche & Karten“ that opens the print view („Als Poster“). */
export const MODE_POSTER: EnglishFirst = {
  en: "As a poster",
  de: "Als Poster",
  zh: "做成海报",
  hi: "पोस्टर के रूप में",
  es: "Como póster",
  ar: "كملصق",
  ru: "Плакатом",
};

/** The poster card's line for grown-ups. */
export const MODE_POSTER_NOTE: EnglishFirst = {
  en: "See it as it prints, and print it",
  de: "So ansehen, wie es gedruckt wird, und drucken",
  zh: "先看打印出来的样子，再打印",
  hi: "जैसा छपेगा वैसा देखें, और छापें",
  es: "Véalo tal como se imprime e imprímalo",
  ar: "شاهدوه كما سيُطبع، ثم اطبعوه",
  ru: "Посмотрите, как он будет напечатан, и распечатайте",
};

/** The paper's choice over the print view. */
export const PAPER: EnglishFirst = { en: "Paper", de: "Papier", zh: "纸张", hi: "काग़ज़", es: "Papel", ar: "الورق", ru: "Бумага" };

/** The print button's name, read out and its tooltip. */
export const PRINT: EnglishFirst = { en: "Print", de: "Drucken", zh: "打印", hi: "छापें", es: "Imprimir", ar: "اطبع", ru: "Печать" };

/** How to print it, small beside the print button. */
export const PRINT_NOTE: EnglishFirst = {
  en: "One sheet, upright, in colour. If the printer asks: actual size (100 %), margins “None”.",
  de: "Ein Blatt, hochkant, in Farbe. Fragt der Drucker: tatsächliche Größe (100 %), Ränder „Keine“.",
  zh: "一张纸，竖向，彩色。如果打印机询问：选“实际大小（100%）”，边距选“无”。",
  hi: "एक पन्ना, खड़ा, रंगीन। प्रिंटर पूछे तो: असली आकार (100 %), मार्जिन “कोई नहीं”।",
  es: "Una hoja, en vertical, en color. Si la impresora pregunta: tamaño real (100 %), márgenes “Ninguno”.",
  ar: "ورقة واحدة، عمودية، بالألوان. إذا سألت الطابعة: الحجم الفعلي (100 %)، والهوامش «بلا».",
  ru: "Один лист, вертикально, в цвете. Если принтер спросит: реальный размер (100 %), поля «Нет».",
};

/**
 * The ways to open the sentences, each an address of its own (`/mutmach-saetze/lied/`, `/mutmach-saetze/vorlesen/`,
 * `/mutmach-saetze/poster/`), opened by the cards „Als Lied“, „Zum Vorlesen“ and „Als Poster“ at the top of „Sprüche &
 * Karten“ (user requests, 8 and 10 December 2026).
 */
export const ENCOURAGE_LEVELS = ["lied", "vorlesen", "poster"] as const;

/** One of `ENCOURAGE_LEVELS`. */
export type EncourageLevel = (typeof ENCOURAGE_LEVELS)[number];
