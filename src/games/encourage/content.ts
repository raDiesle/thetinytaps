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
}

/** The sentences' ids, in the poster's order. */
export type SentenceId = "love" | "glad" | "cry" | "angry" | "try" | "mistakes" | "courage" | "body" | "help" | "team";

/** The ten sentences in the poster's order: loved and wanted first, then feelings, trying, courage, body, help, together. */
export const SENTENCES: Sentence[] = [
  {
    id: "love",
    wash: "#fde3df",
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

/**
 * The line over the poster with the child's name, `{name}` standing for it („For Mila“): only typed in the browser,
 * never sent anywhere. Russian puts the name first, since a name can't be bent into its case by code („Для Милы“).
 */
export const FOR_NAME: EnglishFirst = {
  en: "For {name}",
  de: "Für {name}",
  zh: "送给{name}",
  hi: "{name} के लिए",
  es: "Para {name}",
  ar: "إلى {name}",
  ru: "{name}, это тебе",
};

/** The line over the poster without a name: the poster's own title (never „You are enough“ or a book's title, P-06). */
export const POSTER_TITLE: EnglishFirst = {
  en: "Words that help us grow",
  de: "Sätze, die stark machen",
  zh: "陪你长大的话",
  hi: "बढ़ने में साथ देने वाली बातें",
  es: "Palabras que nos ayudan a crecer",
  ar: "كلمات تساعدنا على أن نكبر",
  ru: "Слова, с которыми мы растём",
};

/** ♪'s name, read out (only grown-ups start the song): sing the Mutmach-Lied. */
export const SING_SONG: EnglishFirst = {
  en: "Sing the song",
  de: "Das Lied singen",
  zh: "唱这首歌",
  hi: "गाना चलाएँ",
  es: "Cantar la canción",
  ar: "شغّلوا الأغنية",
  ru: "Включить песню",
};

/** ♪'s name while the song plays. */
export const STOP_SONG: EnglishFirst = {
  en: "Stop the song",
  de: "Das Lied anhalten",
  zh: "停止这首歌",
  hi: "गाना रोकें",
  es: "Parar la canción",
  ar: "أوقفوا الأغنية",
  ru: "Остановить песню",
};

/** The start screen's card that sings the song at once (user request, 8 December 2026). */
export const MODE_SONG: EnglishFirst = { en: "Song", de: "Lied", zh: "歌曲", hi: "गाना", es: "Canción", ar: "أغنية", ru: "Песня" };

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

/** The start screen's card that opens the print view. */
export const MODE_POSTER: EnglishFirst = { en: "Poster", de: "Poster", zh: "海报", hi: "पोस्टर", es: "Póster", ar: "ملصق", ru: "Плакат" };

/** The poster card's line for grown-ups. */
export const MODE_POSTER_NOTE: EnglishFirst = {
  en: "See it as it prints, with your child's name, and print it",
  de: "So ansehen, wie es gedruckt wird, mit dem Namen Ihres Kindes, und drucken",
  zh: "看到打印出来的样子，写上孩子的名字，然后打印",
  hi: "जैसा छपेगा वैसा देखें, बच्चे के नाम के साथ, और छापें",
  es: "Véalo tal como se imprime, con el nombre de su peque, e imprímalo",
  ar: "شاهدوه كما سيُطبع، مع اسم طفلكم، ثم اطبعوه",
  ru: "Посмотрите, как он будет напечатан, с именем ребёнка, и распечатайте",
};

/** The name's field over the print view. */
export const NAME_ON_TOP: EnglishFirst = {
  en: "Your child's name on top",
  de: "Name des Kindes oben",
  zh: "顶部写上孩子的名字",
  hi: "ऊपर बच्चे का नाम",
  es: "Nombre de su peque arriba",
  ar: "اسم الطفل في الأعلى",
  ru: "Имя ребёнка сверху",
};

/** The paper's choice over the print view. */
export const PAPER: EnglishFirst = { en: "Paper", de: "Papier", zh: "纸张", hi: "काग़ज़", es: "Papel", ar: "الورق", ru: "Бумага" };

/** The print button's name, read out and its tooltip. */
export const PRINT: EnglishFirst = { en: "Print", de: "Drucken", zh: "打印", hi: "छापें", es: "Imprimir", ar: "اطبع", ru: "Печать" };

/** How to print it, small beside the print button. The name stays on the device: said here, since it is typed here. */
export const PRINT_NOTE: EnglishFirst = {
  en: "One sheet, upright, in colour. If the printer asks: actual size (100 %), margins “None”. The name stays on this device.",
  de: "Ein Blatt, hochkant, in Farbe. Fragt der Drucker: tatsächliche Größe (100 %), Ränder „Keine“. Der Name bleibt auf diesem Gerät.",
  zh: "一张纸，竖向，彩色。如果打印机询问：选“实际大小（100%）”，边距选“无”。名字只保存在本设备上。",
  hi: "एक पन्ना, खड़ा, रंगीन। प्रिंटर पूछे तो: असली आकार (100 %), मार्जिन “कोई नहीं”। नाम इसी डिवाइस पर रहता है।",
  es: "Una hoja, en vertical, en color. Si la impresora pregunta: tamaño real (100 %), márgenes “Ninguno”. El nombre se queda en este dispositivo.",
  ar: "ورقة واحدة، عمودية، بالألوان. إذا سألت الطابعة: الحجم الفعلي (100 %)، والهوامش «بلا». يبقى الاسم على هذا الجهاز.",
  ru: "Один лист, вертикально, в цвете. Если принтер спросит: реальный размер (100 %), поля «Нет». Имя остаётся на этом устройстве.",
};
