import type { EnglishFirst, Localized, Texts } from "@/lib/language";
import { RITUALS } from "./rituals";

// What grown-ups pick from when they make a board: tasks, rewards, the mark that
// goes into a field, colours and ready-made boards. Each has an emoji, and a picture
// made from its prompt in bilder/prompts.ts that shows in its place (pictures.tsx,
// checked in rewards.test.ts).

/** A game whose own end puts a star on the board by itself. */
export type LinkedGame = "teeth" | "potty";

/** What a grown-up makes on the page: a reward chart (stars) or a picture schedule (the steps of a day). */
export type ChartType = "board" | "plan";

/** The two kinds of chart, the first choice of the wizard. */
export const CHART_TYPES: { id: ChartType; emoji: string; label: Localized }[] = [
  {
    id: "board",
    emoji: "🌟",
    label: { de: "Belohnungstafel", en: "Reward Chart", zh: "奖励表", hi: "इनाम चार्ट", es: "Tabla de premios", ar: "لوحة المكافآت", ru: "Таблица наград" },
  },
  {
    id: "plan",
    emoji: "🗓️",
    label: { de: "Zeitplan", en: "Schedule", zh: "时间表", hi: "समय-सारणी", es: "Horario", ar: "الجدول الزمني", ru: "Расписание" },
  },
];

/** A time of day a task can have its own field for: brushing teeth in the morning and in the evening. */
export type Slot = "morning" | "noon" | "evening";

/** The times of day in the order of the day, with the picture that marks their field. */
export const SLOTS: { id: Slot; emoji: string; label: Localized }[] = [
  { id: "morning", emoji: "☀️", label: { de: "Morgens", en: "Morning", zh: "早上", hi: "सुबह", es: "Por la mañana", ar: "صباحًا", ru: "Утром" } },
  { id: "noon", emoji: "🌤️", label: { de: "Mittags", en: "Midday", zh: "中午", hi: "दोपहर", es: "Al mediodía", ar: "ظهرًا", ru: "Днём" } },
  { id: "evening", emoji: "🌙", label: { de: "Abends", en: "Evening", zh: "晚上", hi: "शाम", es: "Por la noche", ar: "مساءً", ru: "Вечером" } },
];

export const SLOT_BY_ID = new Map(SLOTS.map((s) => [s.id, s]));

/**
 * Short weekday names, Monday first, for the editors' chips and a week's columns: each language's own short form
 * (Arabic has none, so its full names).
 */
export const DAY_NAMES: Localized<string[]> = {
  de: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
  en: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
  zh: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
  hi: ["सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि", "रवि"],
  es: ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"],
  ar: ["الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"],
  ru: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
};

/** The weekdays' full names, Monday first: a week's sheet shows them where grown-ups chose so (`Plan.dayNames`). */
export const DAY_NAMES_LONG: Localized<string[]> = {
  de: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
  en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  zh: ["星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期日"],
  hi: ["सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार", "रविवार"],
  es: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"],
  ar: ["الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"],
  ru: ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"],
};

/**
 * How a week's sheet names its days (user request, 2 December 2026): their first letters („Mo“, the default) or the
 * whole word („Montag“), chosen right under the week while it is made.
 */
export type DayNames = "short" | "long";

/** The names of the weekdays in that way, Monday first. */
export const dayNamesIn = (way: DayNames | undefined): Localized<string[]> => (way === "long" ? DAY_NAMES_LONG : DAY_NAMES);

/** Saturday and Sunday (`weekday`: Monday 0), set apart on a week's sheet as the weekend (user request, 2 December 2026). */
export const isWeekend = (weekdayIndex: number): boolean => weekdayIndex >= 5;

/** A habit a board can ask for. */
export interface CatalogTask {
  id: string;
  emoji: string;
  label: Localized;
  /** The game that gives this task its star by itself (Zähne putzen, Aufs Töpfchen). */
  linked?: LinkedGame;
}

/** Tasks for two- and three-year-olds, the most asked for first. */
export const TASKS: CatalogTask[] = [
  {
    id: "zaehne",
    emoji: "🪥",
    label: { de: "Zähne putzen", en: "Brush teeth", zh: "刷牙", hi: "दाँत साफ़ करना", es: "Lavarse los dientes", ar: "تنظيف الأسنان", ru: "Чистить зубы" },
    linked: "teeth",
  },
  {
    id: "toepfchen",
    emoji: "🚽",
    label: { de: "Aufs Töpfchen", en: "Potty", zh: "坐便盆", hi: "पॉटी पर जाना", es: "Al orinal", ar: "إلى النونية", ru: "На горшок" },
    linked: "potty",
  },
  {
    id: "anziehen",
    emoji: "👕",
    label: { de: "Anziehen", en: "Get dressed", zh: "穿衣服", hi: "कपड़े पहनना", es: "Vestirse", ar: "ارتداء الملابس", ru: "Одеваться" },
  },
  {
    id: "bett",
    emoji: "🛏️",
    label: {
      de: "Im eigenen Bett schlafen",
      en: "Sleep in my own bed",
      zh: "睡自己的床",
      hi: "अपने बिस्तर पर सोना",
      es: "Dormir en mi cama",
      ar: "النوم في سريري",
      ru: "Спать в своей кровати",
    },
  },
  {
    id: "haende",
    emoji: "🧼",
    label: { de: "Hände waschen", en: "Wash hands", zh: "洗手", hi: "हाथ धोना", es: "Lavarse las manos", ar: "غسل اليدين", ru: "Мыть руки" },
  },
  {
    id: "aufraeumen",
    emoji: "🧸",
    label: { de: "Aufräumen", en: "Tidy up", zh: "收拾玩具", hi: "सामान समेटना", es: "Recoger", ar: "ترتيب الألعاب", ru: "Убирать игрушки" },
  },
  {
    id: "schuhe",
    emoji: "👟",
    label: { de: "Schuhe anziehen", en: "Put on shoes", zh: "穿鞋", hi: "जूते पहनना", es: "Ponerse los zapatos", ar: "لبس الحذاء", ru: "Надевать обувь" },
  },
  {
    id: "jacke",
    emoji: "🧥",
    label: { de: "Jacke anziehen", en: "Put on a jacket", zh: "穿外套", hi: "जैकेट पहनना", es: "Ponerse la chaqueta", ar: "لبس السترة", ru: "Надевать куртку" },
  },
  {
    id: "probieren",
    emoji: "🥦",
    label: {
      de: "Etwas Neues probieren",
      en: "Try something new",
      zh: "尝尝新东西",
      hi: "कुछ नया चखना",
      es: "Probar algo nuevo",
      ar: "تذوّق شيء جديد",
      ru: "Пробовать новое",
    },
  },
  {
    id: "essen",
    emoji: "🥄",
    label: {
      de: "Allein essen",
      en: "Eat by myself",
      zh: "自己吃饭",
      hi: "खुद खाना खाना",
      es: "Comer sin ayuda",
      ar: "الأكل دون مساعدة",
      ru: "Есть самостоятельно",
    },
  },
  {
    id: "tisch",
    emoji: "🍽️",
    label: {
      de: "Tisch decken helfen",
      en: "Help set the table",
      zh: "帮忙摆餐桌",
      hi: "मेज़ लगाने में मदद",
      es: "Ayudar a poner la mesa",
      ar: "المساعدة في تجهيز المائدة",
      ru: "Помогать накрывать на стол",
    },
  },
  { id: "baden", emoji: "🛁", label: { de: "Baden", en: "Bath", zh: "洗澡", hi: "नहाना", es: "Bañarse", ar: "الاستحمام", ru: "Купаться" } },
  {
    id: "haare",
    emoji: "🚿",
    label: { de: "Haare waschen", en: "Wash hair", zh: "洗头", hi: "बाल धोना", es: "Lavarse el pelo", ar: "غسل الشعر", ru: "Мыть голову" },
  },
  {
    id: "nase",
    emoji: "🤧",
    label: { de: "Nase putzen", en: "Blow nose", zh: "擤鼻涕", hi: "नाक साफ़ करना", es: "Sonarse la nariz", ar: "تنظيف الأنف", ru: "Сморкаться" },
  },
  {
    id: "eincremen",
    emoji: "🧴",
    label: { de: "Eincremen", en: "Put on lotion", zh: "擦润肤霜", hi: "क्रीम लगाना", es: "Ponerse crema", ar: "وضع الكريم", ru: "Мазаться кремом" },
  },
  {
    id: "anschnallen",
    emoji: "🚗",
    label: { de: "Anschnallen", en: "Buckle up", zh: "系安全带", hi: "बेल्ट लगाना", es: "Abrocharse el cinturón", ar: "ربط حزام الأمان", ru: "Пристёгиваться" },
  },
  {
    id: "hand",
    emoji: "✋",
    label: { de: "An der Hand gehen", en: "Hold hands", zh: "牵着手走", hi: "हाथ पकड़कर चलना", es: "Ir de la mano", ar: "المشي يدًا بيد", ru: "Идти за руку" },
  },
  {
    id: "abschied",
    emoji: "👋",
    label: {
      de: "Tschüss sagen in der Kita",
      en: "Say bye at daycare",
      zh: "在幼儿园说再见",
      hi: "प्ले स्कूल में बाय-बाय कहना",
      es: "Decir adiós en la guardería",
      ar: "قول وداعًا في الحضانة",
      ru: "Прощаться в садике",
    },
  },
  { id: "helfen", emoji: "🤝", label: { de: "Helfen", en: "Help out", zh: "帮忙", hi: "मदद करना", es: "Ayudar", ar: "المساعدة", ru: "Помогать" } },
  // More of a toddler's day, and the undressing to each dressing (user request, 17 December 2026: „auch Bilder für
  // ausziehen usw., nicht nur anziehen“); the first four had pictures since October 2026 waiting for their entry.
  {
    id: "schnuller",
    emoji: "🎀",
    label: {
      de: "Schnuller abgeben",
      en: "Give away the pacifier",
      zh: "送走安抚奶嘴",
      hi: "चुसनी दे देना",
      es: "Dar el chupete",
      ar: "التخلّي عن اللهّاية",
      ru: "Отдать соску",
    },
  },
  {
    id: "schlafanzug",
    emoji: "🌙",
    label: {
      de: "Schlafanzug anziehen",
      en: "Put on pajamas",
      zh: "穿睡衣",
      hi: "रात के कपड़े पहनना",
      es: "Ponerse el pijama",
      ar: "ارتداء البيجامة",
      ru: "Надевать пижаму",
    },
  },
  {
    id: "ausziehen",
    emoji: "👚",
    label: { de: "Ausziehen", en: "Get undressed", zh: "脱衣服", hi: "कपड़े उतारना", es: "Desvestirse", ar: "خلع الملابس", ru: "Раздеваться" },
  },
  {
    id: "schuhe-aus",
    emoji: "🥿",
    label: { de: "Schuhe ausziehen", en: "Take off shoes", zh: "脱鞋", hi: "जूते उतारना", es: "Quitarse los zapatos", ar: "خلع الحذاء", ru: "Снимать обувь" },
  },
  {
    id: "jacke-aus",
    emoji: "🪝",
    label: { de: "Jacke ausziehen", en: "Take off jacket", zh: "脱外套", hi: "जैकेट उतारना", es: "Quitarse la chaqueta", ar: "خلع السترة", ru: "Снимать куртку" },
  },
  {
    id: "hausschuhe",
    emoji: "🩴",
    label: {
      de: "Hausschuhe anziehen",
      en: "Put on slippers",
      zh: "穿拖鞋",
      hi: "घर की चप्पल पहनना",
      es: "Ponerse las pantuflas",
      ar: "لبس خفّ البيت",
      ru: "Надевать тапочки",
    },
  },
  {
    id: "muetze",
    emoji: "🧤",
    label: {
      de: "Mütze und Handschuhe",
      en: "Hat and mittens",
      zh: "戴帽子和手套",
      hi: "टोपी और दस्ताने पहनना",
      es: "Gorro y guantes",
      ar: "القبعة والقفازان",
      ru: "Шапка и варежки",
    },
  },
  {
    id: "gummistiefel",
    emoji: "🌂",
    label: {
      de: "Gummistiefel anziehen",
      en: "Put on rain boots",
      zh: "穿雨靴",
      hi: "बरसाती जूते पहनना",
      es: "Ponerse las botas de agua",
      ar: "لبس حذاء المطر",
      ru: "Надевать резиновые сапоги",
    },
  },
  {
    id: "kaemmen",
    emoji: "💇",
    label: { de: "Haare kämmen", en: "Comb hair", zh: "梳头", hi: "बाल सँवारना", es: "Peinarse", ar: "تمشيط الشعر", ru: "Причёсываться" },
  },
  {
    id: "gesicht",
    emoji: "💦",
    label: { de: "Gesicht waschen", en: "Wash face", zh: "洗脸", hi: "मुँह धोना", es: "Lavarse la cara", ar: "غسل الوجه", ru: "Умываться" },
  },
  {
    id: "trinken",
    emoji: "🥤",
    label: { de: "Wasser trinken", en: "Drink water", zh: "喝水", hi: "पानी पीना", es: "Beber agua", ar: "شرب الماء", ru: "Пить воду" },
  },
  {
    id: "windel",
    emoji: "👶",
    label: { de: "Wickeln", en: "Diaper change", zh: "换尿布", hi: "डायपर बदलना", es: "Cambiar el pañal", ar: "تغيير الحفاض", ru: "Менять подгузник" },
  },
  {
    id: "toilette",
    emoji: "🧻",
    label: { de: "Auf die Toilette", en: "Use the toilet", zh: "上厕所", hi: "टॉयलेट जाना", es: "Ir al baño", ar: "الذهاب إلى المرحاض", ru: "Ходить в туалет" },
  },
  {
    id: "waesche",
    emoji: "🧦",
    label: {
      de: "Wäsche in den Korb",
      en: "Laundry in the basket",
      zh: "脏衣服放进篮子",
      hi: "कपड़े टोकरी में डालना",
      es: "Ropa sucia al cesto",
      ar: "الملابس في السلة",
      ru: "Бельё в корзину",
    },
  },
  {
    id: "abraeumen",
    emoji: "🍴",
    label: {
      de: "Geschirr abräumen",
      en: "Clear the dishes",
      zh: "收拾碗盘",
      hi: "बर्तन उठाकर रखना",
      es: "Recoger los platos",
      ar: "رفع الأطباق",
      ru: "Убирать посуду",
    },
  },
];

/** Something to look forward to: time together first, as parents' guides advise, sweets last. */
export interface CatalogReward {
  id: string;
  emoji: string;
  label: Localized;
}

export const REWARDS: CatalogReward[] = [
  {
    id: "spielplatz",
    emoji: "🛝",
    label: { de: "Spielplatz", en: "Playground", zh: "游乐场", hi: "पार्क", es: "Parque", ar: "حديقة الألعاب", ru: "Детская площадка" },
  },
  {
    id: "buch",
    emoji: "📖",
    label: {
      de: "Lieblingsbuch lesen",
      en: "Read a favorite book",
      zh: "读最爱的书",
      hi: "पसंदीदा किताब पढ़ना",
      es: "Leer el cuento favorito",
      ar: "قراءة الكتاب المفضّل",
      ru: "Читать любимую книжку",
    },
  },
  {
    id: "backen",
    emoji: "🧁",
    label: { de: "Zusammen backen", en: "Bake together", zh: "一起烤点心", hi: "साथ में केक बनाना", es: "Hornear en familia", ar: "الخَبز معًا", ru: "Печь вместе" },
  },
  {
    id: "kuscheln",
    emoji: "🤗",
    label: { de: "Extra kuscheln", en: "Extra cuddles", zh: "多抱抱", hi: "ढेर सारी झप्पी", es: "Mimos extra", ar: "أحضان إضافية", ru: "Обнимашки" },
  },
  {
    id: "hoehle",
    emoji: "🏕️",
    label: { de: "Höhle bauen", en: "Build a den", zh: "搭小帐篷", hi: "तकियों का घर बनाना", es: "Hacer una cabaña", ar: "بناء خيمة", ru: "Строить шалаш" },
  },
  {
    id: "seifenblasen",
    emoji: "🫧",
    label: { de: "Seifenblasen", en: "Soap bubbles", zh: "吹泡泡", hi: "बुलबुले उड़ाना", es: "Pompas de jabón", ar: "فقاعات الصابون", ru: "Мыльные пузыри" },
  },
  {
    id: "tanzen",
    emoji: "💃",
    label: { de: "Tanzparty", en: "Dance party", zh: "跳舞派对", hi: "डांस पार्टी", es: "Fiesta de baile", ar: "حفلة رقص", ru: "Танцы" },
  },
  {
    id: "malen",
    emoji: "🎨",
    label: {
      de: "Zusammen malen",
      en: "Draw together",
      zh: "一起画画",
      hi: "साथ में चित्र बनाना",
      es: "Pintar en familia",
      ar: "الرسم معًا",
      ru: "Рисовать вместе",
    },
  },
  { id: "picknick", emoji: "🧺", label: { de: "Picknick", en: "Picnic", zh: "野餐", hi: "पिकनिक", es: "Pícnic", ar: "نزهة", ru: "Пикник" } },
  {
    id: "laufrad",
    emoji: "🚲",
    label: {
      de: "Laufrad fahren",
      en: "Balance bike ride",
      zh: "骑平衡车",
      hi: "साइकिल चलाना",
      es: "Paseo en bici",
      ar: "ركوب الدراجة",
      ru: "Кататься на беговеле",
    },
  },
  {
    id: "freunde",
    emoji: "👫",
    label: {
      de: "Freunde treffen",
      en: "Meet friends",
      zh: "和朋友玩",
      hi: "दोस्तों से मिलना",
      es: "Ver a los amigos",
      ar: "لقاء الأصدقاء",
      ru: "Встреча с друзьями",
    },
  },
  {
    id: "zoo",
    emoji: "🦒",
    label: { de: "In den Zoo", en: "Trip to the zoo", zh: "去动物园", hi: "चिड़ियाघर जाना", es: "Ir al zoo", ar: "زيارة حديقة الحيوانات", ru: "В зоопарк" },
  },
  {
    id: "schwimmen",
    emoji: "🏊",
    label: { de: "Schwimmbad", en: "Swimming pool", zh: "去游泳池", hi: "स्विमिंग पूल", es: "Piscina", ar: "المسبح", ru: "Бассейн" },
  },
  {
    id: "eis",
    emoji: "🍦",
    label: { de: "Ein Eis", en: "An ice cream", zh: "一个冰淇淋", hi: "एक आइसक्रीम", es: "Un helado", ar: "آيس كريم", ru: "Мороженое" },
  },
];

/** The reward a new Belohnungstafel starts with, chosen and printed (user request, 2 December 2026: „ein Eis“). */
export const DEFAULT_REWARD = "eis";

/** What fills a field: an emoji on screen and on colour prints, an outline to colour in where there is one. */
export interface CatalogMark {
  id: string;
  emoji: string;
  label: Localized;
  /** An outline in a 100×100 box, printed to colour in; without one the emoji is printed pale instead. */
  outline?: string;
}

export const MARKS: CatalogMark[] = [
  {
    id: "stern",
    emoji: "⭐",
    label: { de: "Stern", en: "Star", zh: "星星", hi: "सितारा", es: "Estrella", ar: "نجمة", ru: "Звезда" },
    outline: "M50 5 L61 38 L96 38 L68 59 L79 93 L50 72 L21 93 L32 59 L4 38 L39 38 Z",
  },
  {
    id: "herz",
    emoji: "❤️",
    label: { de: "Herz", en: "Heart", zh: "爱心", hi: "दिल", es: "Corazón", ar: "قلب", ru: "Сердце" },
    outline: "M50 88 C20 65 5 48 5 30 C5 15 17 5 30 5 C40 5 47 11 50 18 C53 11 60 5 70 5 C83 5 95 15 95 30 C95 48 80 65 50 88 Z",
  },
  {
    id: "blume",
    emoji: "🌸",
    label: { de: "Blume", en: "Flower", zh: "花朵", hi: "फूल", es: "Flor", ar: "زهرة", ru: "Цветок" },
    outline:
      "M50 38 A12 12 0 1 1 50 62 A12 12 0 1 1 50 38 Z M50 36 C38 10 62 10 50 36 Z M64 46 C90 34 90 58 64 54 Z M58 64 C70 90 46 94 46 66 Z M42 64 C30 90 6 76 34 58 Z M36 46 C10 34 18 10 44 38 Z",
  },
  {
    id: "sonne",
    emoji: "☀️",
    label: { de: "Sonne", en: "Sun", zh: "太阳", hi: "सूरज", es: "Sol", ar: "شمس", ru: "Солнце" },
    outline:
      "M50 28 A22 22 0 1 1 50 72 A22 22 0 1 1 50 28 Z M50 4 L50 18 M50 82 L50 96 M4 50 L18 50 M82 50 L96 50 M17 17 L27 27 M73 73 L83 83 M17 83 L27 73 M73 27 L83 17",
  },
  { id: "kaefer", emoji: "🐞", label: { de: "Marienkäfer", en: "Ladybug", zh: "瓢虫", hi: "लेडीबर्ड", es: "Mariquita", ar: "دعسوقة", ru: "Божья коровка" } },
  { id: "schmetterling", emoji: "🦋", label: { de: "Schmetterling", en: "Butterfly", zh: "蝴蝶", hi: "तितली", es: "Mariposa", ar: "فراشة", ru: "Бабочка" } },
  { id: "pfote", emoji: "🐾", label: { de: "Pfote", en: "Paw", zh: "爪印", hi: "पंजा", es: "Huella", ar: "أثر قدم", ru: "Лапка" } },
  { id: "smiley", emoji: "😊", label: { de: "Lachgesicht", en: "Smiley face", zh: "笑脸", hi: "मुस्कान", es: "Carita feliz", ar: "وجه ضاحك", ru: "Улыбка" } },
];

/** The motif printed on the gift's wrapping paper, one per colour scheme (`.rw-motif-<id>` in rewards.css). */
export type GiftMotif = "dots" | "waves" | "flowers" | "hearts" | "stars";

/**
 * A colour scheme of a chart, on screen and in colour prints (user request, 4 December 2026: „die Wahl eines Themes soll
 * nicht konsequent die Farbe vorgeben … Farbschemas, die gut aufeinander abgestimmte Farben anbieten“): never one colour
 * for everything, but a few that go together – the sheet's paper, the cards' colour, the tints of the day's parts and of
 * the weekend, and the reward in a colour set off against the cards (the gift red on a sunny chart), its ribbon and its
 * wrapping paper's motif. `themeVars` hands them to the sheet as CSS variables.
 */
export interface Theme {
  id: string;
  label: Localized;
  /** The page behind the board. */
  paper: string;
  /** Fields, headings, the cards' frames. */
  main: string;
  /** Lines and text on `main`. */
  ink: string;
  /** The reward's box (the gift's wrapping, the rosette, the rays): a colour of its own, set apart from `main`. */
  prize: string;
  /** The gift's ribbon and bow, going with `prize`. */
  ribbon: string;
  /** The small motif on the gift's paper, a lighter or contrasting shade of `prize`. */
  motif: string;
  /** Outlines on `prize` and `ribbon`. */
  prizeInk: string;
  /** What the wrapping paper shows. */
  pattern: GiftMotif;
  /** The day's parts behind their lines and fields: morning, day, evening. */
  tints: { morning: string; day: string; evening: string };
  /** Saturday and Sunday: their wash and the ink of their names. */
  weekend: string;
  weekendInk: string;
}

export const THEMES: Theme[] = [
  {
    id: "sonne",
    label: { de: "☀️ Sonne", en: "☀️ Sun", zh: "☀️ 太阳", hi: "☀️ सूरज", es: "☀️ Sol", ar: "☀️ شمس", ru: "☀️ Солнце" },
    paper: "#fff8e1",
    main: "#ffd23f",
    ink: "#7a4b00",
    prize: "#e5484d",
    ribbon: "#ffd23f",
    motif: "#f57f82",
    prizeInk: "#7f1d1d",
    pattern: "dots",
    tints: { morning: "#ffe0c2", day: "#dcf1e3", evening: "#d9e3fb" },
    weekend: "#ffe0cc",
    weekendInk: "#b4472a",
  },
  {
    id: "meer",
    label: { de: "🌊 Meer", en: "🌊 Sea", zh: "🌊 大海", hi: "🌊 समुद्र", es: "🌊 Mar", ar: "🌊 بحر", ru: "🌊 Море" },
    paper: "#eef8ff",
    main: "#7cc8f2",
    ink: "#0f4c81",
    prize: "#ff7f50",
    ribbon: "#2f80c0",
    motif: "#ffb08f",
    prizeInk: "#7a2a12",
    pattern: "waves",
    tints: { morning: "#fdecc8", day: "#d3f1f0", evening: "#d6dcf5" },
    weekend: "#ffe0d6",
    weekendInk: "#c0472b",
  },
  {
    id: "wiese",
    label: { de: "🌿 Wiese", en: "🌿 Meadow", zh: "🌿 草地", hi: "🌿 घास का मैदान", es: "🌿 Prado", ar: "🌿 مرج", ru: "🌿 Луг" },
    paper: "#f3fbe9",
    main: "#9bd77a",
    ink: "#2f6b1f",
    prize: "#e8524a",
    ribbon: "#ffd84d",
    motif: "#ffffff",
    prizeInk: "#7a1f17",
    pattern: "flowers",
    tints: { morning: "#fff2bf", day: "#e0f3d2", evening: "#dfe5f6" },
    weekend: "#ffe3cc",
    weekendInk: "#b0532a",
  },
  {
    id: "beere",
    label: { de: "🍓 Beere", en: "🍓 Berry", zh: "🍓 莓果", hi: "🍓 स्ट्रॉबेरी", es: "🍓 Frutos rojos", ar: "🍓 توت", ru: "🍓 Ягода" },
    paper: "#fff3f8",
    main: "#ffa8cc",
    ink: "#8c1b4f",
    prize: "#c8245e",
    ribbon: "#7fd1a0",
    motif: "#e8679a",
    prizeInk: "#5c0b2c",
    pattern: "hearts",
    tints: { morning: "#ffe9d6", day: "#e3f6ea", evening: "#efe0f7" },
    weekend: "#fde2cf",
    weekendInk: "#a8342a",
  },
  {
    id: "nacht",
    label: { de: "🌙 Nacht", en: "🌙 Night", zh: "🌙 夜晚", hi: "🌙 रात", es: "🌙 Noche", ar: "🌙 ليل", ru: "🌙 Ночь" },
    paper: "#f1efff",
    main: "#b3a8ff",
    ink: "#3d2f8f",
    prize: "#4b3ba8",
    ribbon: "#ffc933",
    motif: "#ffd966",
    prizeInk: "#1f1650",
    pattern: "stars",
    tints: { morning: "#ffe8c4", day: "#dbeaff", evening: "#d8d1f6" },
    weekend: "#ffe3cf",
    weekendInk: "#a3452a",
  },
];

/**
 * The colours every new chart starts with, whatever its kind (user requests, 4 and 6 December 2026: „nicht jeder Typ
 * hat andere Defaults von Stil“): ☀️ Sonne, warm, neither a boy's nor a girl's colour, the app's own yellow.
 */
export const DEFAULT_THEME = "sonne";

/**
 * A scheme's colours as the CSS variables of a sheet (`--rw-paper`, `--rw-main`, `--rw-ink`, the reward's
 * `--rw-prize`, `--rw-ribbon`, `--rw-motif`, `--rw-prize-ink`, the parts' `--rw-tint-*` and the weekend's), set inline on
 * the sheet or page, so they win over the defaults in rewards.css – never on a grey print, whose `.rw-grey` sets greys.
 */
export function themeVars(theme: Theme): Record<string, string> {
  return {
    "--rw-paper": theme.paper,
    "--rw-main": theme.main,
    "--rw-ink": theme.ink,
    "--rw-prize": theme.prize,
    "--rw-ribbon": theme.ribbon,
    "--rw-motif": theme.motif,
    "--rw-prize-ink": theme.prizeInk,
    "--rw-tint-morning": theme.tints.morning,
    "--rw-tint-day": theme.tints.day,
    "--rw-tint-evening": theme.tints.evening,
    "--rw-weekend": theme.weekend,
    "--rw-weekend-ink": theme.weekendInk,
  };
}

/** The class naming a scheme's gift motif on a sheet (` rw-motif-<pattern>`), nothing on a grey print. */
export const motifClass = (theme: Theme, grey: boolean): string => (grey ? "" : ` rw-motif-${theme.pattern}`);

/**
 * The sheet's frame, the second choice of the editor's „Stil“ beside the colours (user request, 1 December 2026): the
 * line round the whole sheet and, as much, the frames of its cards and of their action tabs (user request, 2 December
 * 2026), on screen and on every print alike (`rw-frame-*` in rewards.css). Missing: `"line"`.
 */
export type SheetFrame = "line" | "double" | "dashed" | "dots" | "wide" | "taped" | "none";

/**
 * The frame a new chart starts with, whatever its kind (user request, 6 December 2026: „default Rahmen … ist
 * Aufgeklebt“, after „Breit in Farbe“ from 4 December): white cards held by tape, set a little askew, so the chart looks
 * made by hand. A chart without a frame of its own keeps the plain line, so charts made before stay as they were.
 */
export const DEFAULT_SHEET_FRAME: SheetFrame = "taped";

/**
 * The frames in the order „Stil“ offers them (user request, 6 December 2026): the default first, then „Ohne Rahmen“,
 * then „Linie“ – what a chart without a frame of its own has, saved as none –, then the rest.
 */
export const SHEET_FRAMES: { id: SheetFrame; label: Localized }[] = [
  {
    id: "taped",
    label: { en: "Taped on", de: "Aufgeklebt", zh: "贴上去的", hi: "चिपकाए हुए", es: "Pegadas", ar: "ملصقة", ru: "Наклеенные" },
  },
  { id: "none", label: { en: "No frame", de: "Ohne Rahmen", zh: "无边框", hi: "बिना फ़्रेम", es: "Sin marco", ar: "بلا إطار", ru: "Без рамки" } },
  { id: "line", label: { en: "Line", de: "Linie", zh: "细线", hi: "रेखा", es: "Línea", ar: "خط", ru: "Линия" } },
  { id: "double", label: { en: "Double", de: "Doppelt", zh: "双线", hi: "दोहरी", es: "Doble", ar: "مزدوج", ru: "Двойная" } },
  { id: "dashed", label: { en: "Dashed", de: "Gestrichelt", zh: "虚线", hi: "डैश वाली", es: "Discontinua", ar: "متقطّع", ru: "Пунктир" } },
  { id: "dots", label: { en: "Dotted", de: "Gepunktet", zh: "点线", hi: "बिंदुदार", es: "De puntos", ar: "منقّط", ru: "Точки" } },
  {
    id: "wide",
    label: { en: "Wide, in color", de: "Breit in Farbe", zh: "宽彩色边", hi: "चौड़ी रंगीन", es: "Ancha, de color", ar: "عريض ملوّن", ru: "Широкая цветная" },
  },
];

/**
 * The sheet's painted ground, the third choice of „Stil“ (user request, 2 December 2026: „mit mehr Liebe“, so a chart
 * is more than its cards): a picture-book border of motifs round the sheet's edges, the middle light where the cards
 * lie (`SheetGround.tsx`, pictures `bilder/grund-<id>.webp` and `-hoch`). Missing: `"none"`. `"sunny"`, the sky with the
 * sun, once a strip along every colour print's top and then along the top of its own ground (5 December 2026), is
 * painted round the whole sheet like the others since 6 December 2026 (user feedback: it covered only the top).
 */
export type SheetGround = "none" | "sunny" | "meadow" | "sea" | "sky" | "forest" | "garden" | "stars" | ThemeGround | DrawnGround;

/**
 * The painted grounds of a child's favourite theme (user request, 17 December 2026: „viel mehr Hintergründe … auch
 * Themes, was Kinder mögen, wie Pferde, Feuerwehr“): a world a child loves round the sheet's edges, so the plan becomes
 * the child's own. Painted like the others (`SHEET_GROUND_QUEUE`), offered once both shapes are made.
 */
export type ThemeGround =
  | "horses"
  | "fire"
  | "dinos"
  | "digger"
  | "trains"
  | "space"
  | "farm"
  | "undersea"
  | "unicorns"
  | "pirates"
  | "jungle"
  | "pets"
  | "cars"
  | "planes"
  | "football"
  | "penguins";

/**
 * The grounds drawn in code rather than painted (`drawnGround.tsx`): the photo poster's former „Schmuck“ (T-33, T-40),
 * moved into „Hintergrund“ (user request, 3 December 2026), so they lie on screen, A4 and poster alike.
 */
export type DrawnGround = "vines" | "pennants" | "clouds" | "easter" | "birthday" | "autumn" | "advent";

/**
 * The ground a new chart starts with, whatever its kind (user request, 6 December 2026: „default Hintergrund ist
 * Blumenwiese“, after „Schlicht“ from 4 December). A chart without one keeps „Schlicht“, so charts made before stay as
 * they were; where its pictures aren't made yet (the built site) the sheet stays plain.
 */
export const DEFAULT_SHEET_GROUND: SheetGround = "meadow";

/** The grounds in the order „Stil“ offers them, each with its emoji (the dev server's stand-in until its picture is made). */
export const SHEET_GROUNDS: { id: SheetGround; emoji: string; label: EnglishFirst; drawn?: true }[] = [
  { id: "none", emoji: "⬜", label: { en: "Plain", de: "Schlicht", zh: "素色", hi: "सादा", es: "Liso", ar: "سادة", ru: "Без фона" } },
  {
    id: "sunny",
    emoji: "☀️",
    label: { en: "Sunny sky", de: "Sonnenhimmel", zh: "晴朗天空", hi: "धूप वाला आसमान", es: "Cielo soleado", ar: "سماء مشمسة", ru: "Солнечное небо" },
  },
  { id: "meadow", emoji: "🌼", label: { en: "Meadow", de: "Blumenwiese", zh: "花草地", hi: "फूलों का मैदान", es: "Prado", ar: "مرج", ru: "Луг" } },
  { id: "sea", emoji: "🐚", label: { en: "Seaside", de: "Am Meer", zh: "海边", hi: "समुद्र किनारा", es: "Playa", ar: "البحر", ru: "Море" } },
  { id: "sky", emoji: "🎈", label: { en: "Balloons", de: "Ballons", zh: "气球", hi: "गुब्बारे", es: "Globos", ar: "بالونات", ru: "Шарики" } },
  { id: "forest", emoji: "🍄", label: { en: "Forest", de: "Wald", zh: "森林", hi: "जंगल", es: "Bosque", ar: "غابة", ru: "Лес" } },
  { id: "garden", emoji: "🍓", label: { en: "Berry garden", de: "Beerengarten", zh: "浆果园", hi: "बेरी बाग़", es: "Huerto", ar: "حديقة توت", ru: "Ягоды" } },
  {
    id: "stars",
    emoji: "⭐",
    label: { en: "Starry night", de: "Sternennacht", zh: "星空", hi: "तारों भरी रात", es: "Estrellas", ar: "ليلة النجوم", ru: "Звёзды" },
  },
  { id: "horses", emoji: "🐴", label: { en: "Horses", de: "Pferde", zh: "小马", hi: "घोड़े", es: "Caballos", ar: "خيول", ru: "Лошадки" } },
  {
    id: "fire",
    emoji: "🚒",
    label: { en: "Fire trucks", de: "Feuerwehr", zh: "消防车", hi: "दमकल गाड़ी", es: "Bomberos", ar: "سيارات الإطفاء", ru: "Пожарные машины" },
  },
  {
    id: "dinos",
    emoji: "🦕",
    label: { en: "Dinosaurs", de: "Dinosaurier", zh: "恐龙", hi: "डायनासोर", es: "Dinosaurios", ar: "ديناصورات", ru: "Динозавры" },
  },
  {
    id: "digger",
    emoji: "🏗️",
    label: { en: "Building site", de: "Baustelle", zh: "工地", hi: "निर्माण स्थल", es: "Obras", ar: "موقع بناء", ru: "Стройка" },
  },
  { id: "trains", emoji: "🚂", label: { en: "Trains", de: "Eisenbahn", zh: "火车", hi: "रेलगाड़ी", es: "Trenes", ar: "قطارات", ru: "Поезда" } },
  { id: "space", emoji: "🚀", label: { en: "Space", de: "Weltraum", zh: "太空", hi: "अंतरिक्ष", es: "Espacio", ar: "الفضاء", ru: "Космос" } },
  { id: "farm", emoji: "🐄", label: { en: "Farm", de: "Bauernhof", zh: "农场", hi: "खेत", es: "Granja", ar: "مزرعة", ru: "Ферма" } },
  {
    id: "undersea",
    emoji: "🐠",
    label: { en: "Under the sea", de: "Unterwasser", zh: "海底", hi: "समुद्र के नीचे", es: "Fondo del mar", ar: "تحت البحر", ru: "Под водой" },
  },
  {
    id: "unicorns",
    emoji: "🦄",
    label: { en: "Unicorns", de: "Einhörner", zh: "独角兽", hi: "यूनिकॉर्न", es: "Unicornios", ar: "يونيكورن", ru: "Единороги" },
  },
  { id: "pirates", emoji: "🦜", label: { en: "Pirates", de: "Piraten", zh: "海盗", hi: "समुद्री डाकू", es: "Piratas", ar: "قراصنة", ru: "Пираты" } },
  {
    id: "jungle",
    emoji: "🐒",
    label: { en: "Jungle", de: "Dschungel", zh: "丛林", hi: "घना जंगल", es: "Selva", ar: "أدغال", ru: "Джунгли" },
  },
  {
    id: "pets",
    emoji: "🐶",
    label: { en: "Cats & dogs", de: "Hund & Katze", zh: "猫和狗", hi: "कुत्ते-बिल्ली", es: "Perros y gatos", ar: "قطط وكلاب", ru: "Кошки и собаки" },
  },
  { id: "cars", emoji: "🚗", label: { en: "Cars", de: "Autos", zh: "汽车", hi: "गाड़ियाँ", es: "Coches", ar: "سيارات", ru: "Машинки" } },
  {
    id: "planes",
    emoji: "✈️",
    label: { en: "Airplanes", de: "Flugzeuge", zh: "飞机", hi: "हवाई जहाज़", es: "Aviones", ar: "طائرات", ru: "Самолёты" },
  },
  { id: "football", emoji: "⚽", label: { en: "Football", de: "Fußball", zh: "足球", hi: "फ़ुटबॉल", es: "Fútbol", ar: "كرة القدم", ru: "Футбол" } },
  {
    id: "penguins",
    emoji: "🐧",
    label: { en: "Penguins", de: "Pinguine", zh: "企鹅", hi: "पेंगुइन", es: "Pingüinos", ar: "بطاريق", ru: "Пингвины" },
  },
  { id: "vines", emoji: "🌿", drawn: true, label: { en: "Vines", de: "Ranken", zh: "藤蔓", hi: "बेलें", es: "Enredaderas", ar: "أغصان", ru: "Вьюнок" } },
  { id: "pennants", emoji: "🎏", drawn: true, label: { en: "Pennants", de: "Wimpel", zh: "彩旗", hi: "झंडियाँ", es: "Banderines", ar: "رايات", ru: "Флажки" } },
  { id: "clouds", emoji: "☁️", drawn: true, label: { en: "Clouds", de: "Wolken", zh: "云朵", hi: "बादल", es: "Nubes", ar: "غيوم", ru: "Облака" } },
  { id: "easter", emoji: "🥚", drawn: true, label: { en: "Easter", de: "Ostern", zh: "复活节", hi: "ईस्टर", es: "Pascua", ar: "عيد الفصح", ru: "Пасха" } },
  {
    id: "birthday",
    emoji: "🎂",
    drawn: true,
    label: { en: "Birthday", de: "Geburtstag", zh: "生日", hi: "जन्मदिन", es: "Cumpleaños", ar: "عيد ميلاد", ru: "День рождения" },
  },
  { id: "autumn", emoji: "🍂", drawn: true, label: { en: "Autumn", de: "Herbst", zh: "秋天", hi: "पतझड़", es: "Otoño", ar: "الخريف", ru: "Осень" } },
  { id: "advent", emoji: "🎄", drawn: true, label: { en: "Advent", de: "Advent", zh: "圣诞季", hi: "क्रिसमस", es: "Adviento", ar: "الميلاد", ru: "Рождество" } },
];

/**
 * How the reward's field is set apart from the cards (user request, 4 December 2026: it should be plain which field is
 * the reward and which are the tasks for it): a gift with a bow, a gold frame with stars, a rosette or rays round its
 * picture, or the cards' own look. A choice of „Stil“ beside the sheet's frame, drawn alike on screen, A4 and poster
 * (`prizeClass`, `.rw-prize-<id>`). The first is the default, saved as none.
 */
export type RewardFrame = "gift" | "gold" | "rosette" | "rays" | "card";

/** The reward's looks in the order „Stil“ offers them. */
export const REWARD_FRAMES: { id: RewardFrame; label: EnglishFirst }[] = [
  {
    id: "gift",
    label: {
      en: "Gift with a bow",
      de: "Geschenk mit Schleife",
      zh: "带蝴蝶结的礼物",
      hi: "रिबन वाला तोहफ़ा",
      es: "Regalo con lazo",
      ar: "هدية بشريطة",
      ru: "Подарок с бантом",
    },
  },
  { id: "gold", label: { en: "Gold frame", de: "Goldrahmen", zh: "金色边框", hi: "सुनहरा फ़्रेम", es: "Marco dorado", ar: "إطار ذهبي", ru: "Золотая рамка" } },
  { id: "rosette", label: { en: "Rosette", de: "Rosette", zh: "奖章花结", hi: "रोज़ेट", es: "Escarapela", ar: "وسام", ru: "Розетка" } },
  { id: "rays", label: { en: "Sun rays", de: "Strahlen", zh: "光芒", hi: "किरणें", es: "Rayos", ar: "أشعة", ru: "Лучи" } },
  {
    id: "card",
    label: { en: "Like the cards", de: "Wie die Karten", zh: "和卡片一样", hi: "कार्डों जैसा", es: "Como las tarjetas", ar: "مثل البطاقات", ru: "Как карточки" },
  },
];

/** The class of the reward's look on the sheet: ` rw-prize rw-prize-<id>`, the gift where none is saved. */
export const prizeClass = (frame: RewardFrame | undefined): string => ` rw-prize rw-prize-${frame ?? REWARD_FRAMES[0].id}`;

/** The class of a sheet's frame: nothing for the default line, so older charts and prints stay as they were. */
export const frameClass = (frame: SheetFrame | undefined): string => (frame && frame !== "line" ? ` rw-frame-${frame}` : "");

/** The kinds of board, which are also the views of one board: day, week and month share its stars. */
export type BoardKind = "day" | "week" | "month" | "collect";

/** A kind of board with what it is for, in one line for grown-ups. */
export interface KindInfo {
  id: BoardKind;
  emoji: string;
  label: Localized;
  hint: Localized;
}

/**
 * In the order of the switch above the board: day, week and month are the main views (the same stars, seen
 * for a shorter or longer time), collecting comes last and apart – it counts stars, not days.
 */
export const KINDS: KindInfo[] = [
  {
    id: "day",
    emoji: "☀️",
    label: { de: "Tag", en: "Day", zh: "日", hi: "दिन", es: "Día", ar: "يوم", ru: "День" },
    hint: {
      de: "Heute: die Aufgaben als große Bilder",
      en: "Today: the tasks as big pictures",
      zh: "今天：任务以大图显示",
      hi: "आज: काम बड़ी तस्वीरों में",
      es: "Hoy: las tareas en imágenes grandes",
      ar: "اليوم: المهام بصور كبيرة",
      ru: "Сегодня: задания крупными картинками",
    },
  },
  {
    id: "week",
    emoji: "📅",
    label: { de: "Woche", en: "Week", zh: "周", hi: "हफ़्ता", es: "Semana", ar: "أسبوع", ru: "Неделя" },
    hint: {
      de: "Aufgaben und Wochentage, Montag bis Sonntag",
      en: "Tasks and weekdays, Monday to Sunday",
      zh: "任务和星期，周一到周日",
      hi: "काम और हफ़्ते के दिन, सोमवार से रविवार",
      es: "Tareas y días de la semana, de lunes a domingo",
      ar: "المهام وأيام الأسبوع، من الاثنين إلى الأحد",
      ru: "Задания и дни недели, с понедельника по воскресенье",
    },
  },
  {
    id: "month",
    emoji: "🗓️",
    label: { de: "Monat", en: "Month", zh: "月", hi: "महीना", es: "Mes", ar: "شهر", ru: "Месяц" },
    hint: {
      de: "Ein Kalender für den ganzen Monat",
      en: "A calendar for the whole month",
      zh: "整个月的日历",
      hi: "पूरे महीने का कैलेंडर",
      es: "Un calendario para todo el mes",
      ar: "تقويم للشهر كله",
      ru: "Календарь на весь месяц",
    },
  },
  {
    id: "collect",
    emoji: "🐾",
    label: { de: "Sammeln", en: "Collect", zh: "收集", hi: "जमा करना", es: "Juntar", ar: "جمع النجوم", ru: "Копилка" },
    hint: {
      de: "Ein Weg mit 3 bis 30 Sternen bis zur Belohnung",
      en: "A path of 3 to 30 stars to the reward",
      zh: "通往奖励的路，3到30颗星星",
      hi: "इनाम तक 3 से 30 सितारों का रास्ता",
      es: "Un camino de 3 a 30 estrellas hasta el premio",
      ar: "طريق من 3 إلى 30 نجمة حتى المكافأة",
      ru: "Дорожка из 3–30 звёзд до награды",
    },
  },
];

/** A ready-made board to start from; the grown-up changes what they like afterwards. */
export interface Template {
  id: string;
  emoji: string;
  label: Localized;
  kind: BoardKind;
  /** Catalogue task ids. */
  tasks: string[];
  /** Stars until the reward (fields of a collecting board). */
  goal: number;
  reward: string | null;
  mark: string;
  title?: Localized;
  /** Times of day of a task (Zähne-Woche brushes morning and evening); without: once a day, the board's default. */
  slots?: Record<string, Slot[]>;
  /** One line for grown-ups about what it is for. */
  hint: Localized;
}

/** The ready-made boards in the order of KINDS: the first of a kind is where the wizard's Zeitraum starts that kind (`draftInSpan`). */
export const TEMPLATES: Template[] = [
  {
    id: "zaehne-woche",
    emoji: "🪥",
    label: { de: "Zähne-Woche", en: "Teeth week", zh: "刷牙周", hi: "दाँतों का हफ़्ता", es: "Semana de dientes", ar: "أسبوع الأسنان", ru: "Неделя зубов" },
    kind: "week",
    tasks: ["zaehne"],
    slots: { zaehne: ["morning", "evening"] },
    goal: 10,
    reward: "buch",
    mark: "stern",
    hint: {
      de: "Morgens und abends ein Stern – nach „Zähne putzen“ kommt er von selbst",
      en: "A star morning and evening – after “Brushing Teeth” it comes by itself",
      zh: "早晚各一颗星——玩完“刷牙”会自动出现",
      hi: "सुबह और शाम एक सितारा – “दाँत साफ़ करना” के बाद अपने-आप आता है",
      es: "Una estrella por la mañana y otra por la noche: después de «Lavarse los dientes» llega sola",
      ar: "نجمة صباحًا ومساءً – بعد «تنظيف الأسنان» تأتي وحدها",
      ru: "Звезда утром и вечером – после «Чистим зубы» она появляется сама",
    },
  },
  {
    // Morning and evening on one board: nobody wants the one without the other (user feedback, October 2026).
    id: "mein-tag",
    emoji: "🌞",
    label: { de: "Mein Tag", en: "My day", zh: "我的一天", hi: "मेरा दिन", es: "Mi día", ar: "يومي", ru: "Мой день" },
    kind: "day",
    tasks: ["anziehen", "zaehne", "baden"],
    slots: { anziehen: ["morning"], zaehne: ["morning", "evening"], baden: ["evening"] },
    goal: 3,
    reward: null,
    mark: "sonne",
    title: { de: "Mein Tag", en: "My day", zh: "我的一天", hi: "मेरा दिन", es: "Mi día", ar: "يومي", ru: "Мой день" },
    hint: {
      de: "Morgens anziehen, abends baden, Zähne putzen bei beidem – auf einer Seite",
      en: "Get dressed in the morning, bath in the evening, brush teeth both times – on one page",
      zh: "早上穿衣，晚上洗澡，早晚都刷牙——都在一页上",
      hi: "सुबह कपड़े पहनना, शाम को नहाना, दोनों बार दाँत साफ़ करना – एक ही पेज पर",
      es: "Vestirse por la mañana, bañarse por la noche y lavarse los dientes en ambos momentos, en una sola página",
      ar: "ارتداء الملابس صباحًا، والاستحمام مساءً، وتنظيف الأسنان في الوقتين – في صفحة واحدة",
      ru: "Утром одеться, вечером искупаться, зубы чистить и утром, и вечером – на одной странице",
    },
  },
  {
    id: "toepfchen",
    emoji: "🚽",
    label: { de: "Töpfchen-Woche", en: "Potty week", zh: "便盆周", hi: "पॉटी का हफ़्ता", es: "Semana del orinal", ar: "أسبوع النونية", ru: "Неделя горшка" },
    kind: "week",
    tasks: ["toepfchen"],
    goal: 5,
    reward: "seifenblasen",
    mark: "stern",
    hint: {
      de: "Ein Stern an jedem Tag mit Töpfchen",
      en: "A star for every day with the potty",
      zh: "每天用便盆就得一颗星",
      hi: "पॉटी वाले हर दिन एक सितारा",
      es: "Una estrella cada día con orinal",
      ar: "نجمة في كل يوم مع النونية",
      ru: "Звезда за каждый день с горшком",
    },
  },
  {
    id: "woche",
    emoji: "📅",
    label: {
      de: "Woche mit drei Aufgaben",
      en: "Week with three tasks",
      zh: "三项任务的一周",
      hi: "तीन कामों वाला हफ़्ता",
      es: "Semana con tres tareas",
      ar: "أسبوع بثلاث مهام",
      ru: "Неделя с тремя заданиями",
    },
    kind: "week",
    tasks: ["zaehne", "anziehen", "aufraeumen"],
    goal: 15,
    reward: "zoo",
    mark: "stern",
    hint: {
      de: "Zähne morgens und abends, Anziehen, Aufräumen",
      en: "Teeth morning and evening, getting dressed, tidying up",
      zh: "早晚刷牙、穿衣、收拾",
      hi: "सुबह-शाम दाँत, कपड़े पहनना, सामान समेटना",
      es: "Dientes mañana y noche, vestirse, recoger",
      ar: "الأسنان صباحًا ومساءً، ارتداء الملابس، الترتيب",
      ru: "Зубы утром и вечером, одеваться, убирать игрушки",
    },
  },
  {
    id: "zaehne-monat",
    emoji: "🗓️",
    label: { de: "Zähne-Monat", en: "Teeth month", zh: "刷牙月", hi: "दाँतों का महीना", es: "Mes de dientes", ar: "شهر الأسنان", ru: "Месяц зубов" },
    kind: "month",
    tasks: ["zaehne"],
    goal: 40,
    reward: "zoo",
    mark: "stern",
    hint: {
      de: "Ein ganzer Monat Zähneputzen, morgens und abends",
      en: "A whole month of brushing, morning and evening",
      zh: "整整一个月，早晚刷牙",
      hi: "पूरे महीने दाँत साफ़ करना, सुबह और शाम",
      es: "Un mes entero de cepillado, mañana y noche",
      ar: "شهر كامل من تنظيف الأسنان، صباحًا ومساءً",
      ru: "Целый месяц чистки зубов, утром и вечером",
    },
  },
  {
    id: "monat",
    emoji: "📆",
    label: {
      de: "Monat mit zwei Aufgaben",
      en: "Month with two tasks",
      zh: "两项任务的一个月",
      hi: "दो कामों वाला महीना",
      es: "Mes con dos tareas",
      ar: "شهر بمهمتين",
      ru: "Месяц с двумя заданиями",
    },
    kind: "month",
    tasks: ["toepfchen", "bett"],
    goal: 30,
    reward: "schwimmen",
    mark: "herz",
    hint: {
      de: "Töpfchen und eigenes Bett, für größere Ziele",
      en: "Potty and sleeping in their own bed, for bigger goals",
      zh: "便盆和自己睡，适合更大的目标",
      hi: "पॉटी और अपना बिस्तर, बड़े लक्ष्यों के लिए",
      es: "Orinal y cama propia, para metas más grandes",
      ar: "النونية والسرير الخاص، لأهداف أكبر",
      ru: "Горшок и своя кровать – для целей побольше",
    },
  },
  {
    id: "fuenf",
    emoji: "⭐",
    label: {
      de: "5 Sterne bis zum Spielplatz",
      en: "5 stars to the playground",
      zh: "5颗星去游乐场",
      hi: "पार्क तक 5 सितारे",
      es: "5 estrellas hasta el parque",
      ar: "5 نجوم حتى حديقة الألعاب",
      ru: "5 звёзд до площадки",
    },
    kind: "collect",
    tasks: ["anziehen"],
    goal: 5,
    reward: "spielplatz",
    mark: "stern",
    hint: {
      de: "Kurz und bald: für die Kleinsten",
      en: "Short and quick: for the littlest ones",
      zh: "短而快：给最小的孩子",
      hi: "छोटा और जल्दी: सबसे छोटों के लिए",
      es: "Corto y pronto: para los más peques",
      ar: "قصير وقريب: للأصغر سنًّا",
      ru: "Коротко и скоро: для самых маленьких",
    },
  },
  {
    id: "bett",
    emoji: "🛏️",
    label: {
      de: "7 Nächte im eigenen Bett",
      en: "7 nights in my own bed",
      zh: "在自己床上睡7晚",
      hi: "अपने बिस्तर में 7 रातें",
      es: "7 noches en la cama propia",
      ar: "7 ليالٍ في السرير الخاص",
      ru: "7 ночей в своей кровати",
    },
    kind: "collect",
    tasks: ["bett"],
    goal: 7,
    reward: "backen",
    mark: "herz",
    hint: {
      de: "Jede Nacht im eigenen Bett ein Herz",
      en: "A heart for every night in their own bed",
      zh: "每在自己床上睡一晚，就得一颗爱心",
      hi: "अपने बिस्तर में हर रात एक दिल",
      es: "Un corazón por cada noche en la cama propia",
      ar: "قلب عن كل ليلة في السرير الخاص",
      ru: "Сердечко за каждую ночь в своей кровати",
    },
  },
];

/**
 * What a day is made of, for the Tagesplan: meals, Kita, sleep, outings. Not habits to reward but steps of a day; a
 * plan takes these and the tasks above (Zähne putzen, Anziehen …). Ids differ from the tasks' (one map holds both).
 */
export const ACTIVITIES: CatalogTask[] = [
  { id: "aufstehen", emoji: "🌅", label: { de: "Aufstehen", en: "Get up", zh: "起床", hi: "उठना", es: "Levantarse", ar: "الاستيقاظ", ru: "Подъём" } },
  { id: "fruehstueck", emoji: "🥣", label: { de: "Frühstück", en: "Breakfast", zh: "早餐", hi: "नाश्ता", es: "Desayuno", ar: "الفطور", ru: "Завтрак" } },
  { id: "kita", emoji: "🏫", label: { de: "Kita", en: "Daycare", zh: "幼儿园", hi: "प्ले स्कूल", es: "Guardería", ar: "الحضانة", ru: "Садик" } },
  { id: "mittagessen", emoji: "🍲", label: { de: "Mittagessen", en: "Lunch", zh: "午饭", hi: "दोपहर का खाना", es: "Comida", ar: "الغداء", ru: "Обед" } },
  {
    id: "mittagsschlaf",
    emoji: "💤",
    label: { de: "Mittagsschlaf", en: "Nap", zh: "午睡", hi: "दोपहर की झपकी", es: "Siesta", ar: "القيلولة", ru: "Тихий час" },
  },
  {
    id: "draussen",
    emoji: "🌳",
    label: { de: "Draußen spielen", en: "Play outside", zh: "在外面玩", hi: "बाहर खेलना", es: "Jugar fuera", ar: "اللعب في الخارج", ru: "Гулять" },
  },
  {
    id: "spielplatz",
    emoji: "🛝",
    label: { de: "Spielplatz", en: "Playground", zh: "游乐场", hi: "पार्क", es: "Parque", ar: "حديقة الألعاب", ru: "Детская площадка" },
  },
  { id: "spielen", emoji: "🧱", label: { de: "Spielen", en: "Play", zh: "玩耍", hi: "खेलना", es: "Jugar", ar: "اللعب", ru: "Играть" } },
  { id: "malen", emoji: "🎨", label: { de: "Malen", en: "Drawing", zh: "画画", hi: "चित्र बनाना", es: "Pintar", ar: "الرسم", ru: "Рисовать" } },
  { id: "abendessen", emoji: "🍝", label: { de: "Abendessen", en: "Dinner", zh: "晚饭", hi: "रात का खाना", es: "Cena", ar: "العشاء", ru: "Ужин" } },
  {
    id: "vorlesen",
    emoji: "📖",
    label: { de: "Buch lesen", en: "Read a book", zh: "看书", hi: "किताब पढ़ना", es: "Leer un cuento", ar: "قراءة كتاب", ru: "Читать книжку" },
  },
  { id: "schlafen", emoji: "😴", label: { de: "Schlafen", en: "Sleep", zh: "睡觉", hi: "सोना", es: "Dormir", ar: "النوم", ru: "Спать" } },
  {
    id: "oma",
    emoji: "👵",
    label: { de: "Oma und Opa", en: "Grandma and Grandpa", zh: "爷爷奶奶", hi: "दादा-दादी", es: "Los abuelos", ar: "الجدّة والجدّ", ru: "Бабушка и дедушка" },
  },
  { id: "freunde", emoji: "👫", label: { de: "Freunde", en: "Friends", zh: "朋友", hi: "दोस्त", es: "Amigos", ar: "الأصدقاء", ru: "Друзья" } },
  { id: "einkaufen", emoji: "🛒", label: { de: "Einkaufen", en: "Shopping", zh: "买东西", hi: "खरीदारी", es: "Ir de compras", ar: "التسوّق", ru: "Магазин" } },
  { id: "ausflug", emoji: "🎒", label: { de: "Ausflug", en: "Day trip", zh: "出游", hi: "सैर", es: "Excursión", ar: "رحلة", ru: "Поездка" } },
  { id: "schwimmen", emoji: "🏊", label: { de: "Schwimmen", en: "Swimming", zh: "游泳", hi: "तैरना", es: "Nadar", ar: "السباحة", ru: "Плавать" } },
  { id: "turnen", emoji: "🤸", label: { de: "Turnen", en: "Gymnastics", zh: "体操", hi: "कसरत", es: "Gimnasia", ar: "الجمباز", ru: "Гимнастика" } },
  { id: "musik", emoji: "🎵", label: { de: "Musik", en: "Music", zh: "音乐", hi: "संगीत", es: "Música", ar: "الموسيقى", ru: "Музыка" } },
  { id: "arzt", emoji: "🩺", label: { de: "Zum Arzt", en: "Doctor", zh: "看医生", hi: "डॉक्टर के पास", es: "Al médico", ar: "إلى الطبيب", ru: "К врачу" } },
  // The big days a Countdown waits for (H-41); Oma and Opa's visit is the card above.
  {
    id: "geburtstag",
    emoji: "🎂",
    label: { de: "Geburtstag", en: "Birthday", zh: "生日", hi: "जन्मदिन", es: "Cumpleaños", ar: "عيد الميلاد", ru: "День рождения" },
  },
  { id: "urlaub", emoji: "🏖️", label: { de: "Urlaub", en: "Vacation", zh: "度假", hi: "छुट्टियाँ", es: "Vacaciones", ar: "العطلة", ru: "Отпуск" } },
  // Cards from other families' visual schedules and a Kita's day (user request, 17 December 2026: many more action
  // pictures for the Tagesplan; research „tagesplan-karten“): its stations, the ways there, play, outings and errands.
  { id: "snack", emoji: "🍎", label: { de: "Snack", en: "Snack", zh: "加餐", hi: "स्नैक", es: "Merienda", ar: "وجبة خفيفة", ru: "Перекус" } },
  {
    id: "morgenkreis",
    emoji: "⭕",
    label: { de: "Morgenkreis", en: "Circle time", zh: "晨圈", hi: "सर्कल टाइम", es: "Asamblea", ar: "حلقة الصباح", ru: "Утренний круг" },
  },
  {
    id: "abholen",
    emoji: "🤗",
    label: { de: "Abholen", en: "Pick-up time", zh: "接回家", hi: "लेने आना", es: "Hora de recoger", ar: "وقت العودة إلى البيت", ru: "Забирают домой" },
  },
  {
    id: "tagesmutter",
    emoji: "🏡",
    label: { de: "Zur Tagesmutter", en: "Childminder", zh: "去保育阿姨家", hi: "होम डेकेयर", es: "A casa de la cuidadora", ar: "إلى المربّية", ru: "К няне" },
  },
  {
    id: "autofahren",
    emoji: "🚙",
    label: { de: "Auto fahren", en: "Car ride", zh: "坐汽车", hi: "गाड़ी में जाना", es: "En coche", ar: "ركوب السيارة", ru: "Ехать на машине" },
  },
  {
    id: "bus",
    emoji: "🚌",
    label: { de: "Bus fahren", en: "Bus ride", zh: "坐公交车", hi: "बस में जाना", es: "En autobús", ar: "ركوب الحافلة", ru: "Ехать на автобусе" },
  },
  {
    id: "spazieren",
    emoji: "🍂",
    label: { de: "Spazieren gehen", en: "Go for a walk", zh: "去散步", hi: "टहलने जाना", es: "Ir de paseo", ar: "نزهة على الأقدام", ru: "Гулять в парке" },
  },
  {
    id: "laufrad",
    emoji: "🚲",
    label: {
      de: "Laufrad fahren",
      en: "Balance bike",
      zh: "骑平衡车",
      hi: "बैलेंस साइकिल चलाना",
      es: "Bici sin pedales",
      ar: "ركوب درّاجة التوازن",
      ru: "Кататься на беговеле",
    },
  },
  {
    id: "sandkasten",
    emoji: "🪣",
    label: { de: "Sandkasten", en: "Sandbox", zh: "玩沙子", hi: "रेत में खेलना", es: "Arenero", ar: "اللعب بالرمل", ru: "Песочница" },
  },
  {
    id: "garten",
    emoji: "🌻",
    label: { de: "Im Garten", en: "In the garden", zh: "在花园里", hi: "बगीचे में", es: "En el jardín", ar: "في الحديقة", ru: "В саду" },
  },
  {
    id: "pfuetzen",
    emoji: "☔",
    label: {
      de: "Pfützen springen",
      en: "Puddle jumping",
      zh: "踩水坑",
      hi: "पानी के गड्ढों में कूदना",
      es: "Saltar en los charcos",
      ar: "القفز في البرك",
      ru: "Прыгать по лужам",
    },
  },
  {
    id: "schnee",
    emoji: "⛄",
    label: { de: "Schlitten fahren", en: "Sledding", zh: "坐雪橇", hi: "स्लेज पर फिसलना", es: "Ir en trineo", ar: "التزلّج بالمزلجة", ru: "Кататься на санках" },
  },
  {
    id: "puzzle",
    emoji: "🧩",
    label: { de: "Puzzeln", en: "Puzzle", zh: "拼图", hi: "पज़ल जोड़ना", es: "Hacer un puzle", ar: "تركيب الأحجية", ru: "Собирать пазл" },
  },
  { id: "kneten", emoji: "🟣", label: { de: "Kneten", en: "Play dough", zh: "玩彩泥", hi: "क्ले से खेलना", es: "Plastilina", ar: "اللعب بالصلصال", ru: "Лепить" } },
  {
    id: "basteln",
    emoji: "✂️",
    label: { de: "Basteln", en: "Crafts", zh: "做手工", hi: "चिपकाकर कुछ बनाना", es: "Manualidades", ar: "الأشغال اليدوية", ru: "Мастерить" },
  },
  { id: "singen", emoji: "🎤", label: { de: "Singen", en: "Singing", zh: "唱歌", hi: "गाना गाना", es: "Cantar", ar: "الغناء", ru: "Петь" } },
  { id: "tanzen", emoji: "💃", label: { de: "Tanzen", en: "Dancing", zh: "跳舞", hi: "नाचना", es: "Bailar", ar: "الرقص", ru: "Танцевать" } },
  {
    id: "kochen",
    emoji: "🍳",
    label: {
      de: "Kochen helfen",
      en: "Help cook",
      zh: "帮忙做饭",
      hi: "खाना बनाने में मदद करना",
      es: "Ayudar a cocinar",
      ar: "المساعدة في الطبخ",
      ru: "Помогать готовить",
    },
  },
  {
    id: "tiere",
    emoji: "🐱",
    label: {
      de: "Haustier füttern",
      en: "Feed the pet",
      zh: "喂宠物",
      hi: "पालतू को खाना देना",
      es: "Dar de comer a la mascota",
      ar: "إطعام الحيوان الأليف",
      ru: "Кормить питомца",
    },
  },
  { id: "ruhe", emoji: "🛋️", label: { de: "Ausruhen", en: "Quiet time", zh: "安静休息", hi: "आराम करना", es: "Descansar", ar: "وقت الهدوء", ru: "Отдыхать" } },
  { id: "kuscheln", emoji: "🫂", label: { de: "Kuscheln", en: "Cuddle time", zh: "抱抱", hi: "गले लगना", es: "Mimos", ar: "وقت العناق", ru: "Обниматься" } },
  {
    id: "zoo",
    emoji: "🐘",
    label: { de: "In den Zoo", en: "Zoo", zh: "去动物园", hi: "चिड़ियाघर जाना", es: "Al zoo", ar: "إلى حديقة الحيوان", ru: "В зоопарк" },
  },
  {
    id: "bibliothek",
    emoji: "📚",
    label: { de: "Bücherei", en: "Library", zh: "去图书馆", hi: "पुस्तकालय जाना", es: "A la biblioteca", ar: "إلى المكتبة", ru: "В библиотеку" },
  },
  {
    id: "zahnarzt",
    emoji: "🦷",
    label: { de: "Zum Zahnarzt", en: "Dentist", zh: "看牙医", hi: "दाँतों के डॉक्टर के पास", es: "Al dentista", ar: "إلى طبيب الأسنان", ru: "К стоматологу" },
  },
  {
    id: "friseur",
    emoji: "💈",
    label: { de: "Zum Friseur", en: "Haircut", zh: "去理发", hi: "बाल कटवाना", es: "A la peluquería", ar: "قصّ الشعر", ru: "В парикмахерскую" },
  },
];

/**
 * The views of a plan, each its own way of showing the same cards: Jetzt – Dann (the day's steps in their order on one
 * sheet, a marker on the one to do now – or, as a variant, that card in a „Jetzt“ field of its own), Erst – Dann
 * (pairs of two, up to four on a page), the week, and the Countdown (a moon for every night until a big day, H-41).
 */
export type PlanView = "day" | "first-then" | "week" | "countdown";

/** A view of a plan with what it shows, in one line for grown-ups. */
export interface PlanViewInfo {
  id: PlanView;
  emoji: string;
  label: Localized;
  hint: Localized;
}

export const PLAN_VIEWS: PlanViewInfo[] = [
  {
    id: "day",
    emoji: "👉",
    label: { de: "Jetzt – Dann", en: "Now – Next", zh: "现在 – 然后", hi: "अभी – फिर", es: "Ahora – Después", ar: "الآن – ثم", ru: "Сейчас – потом" },
    hint: {
      de: "Alle Schritte des Tages der Reihe nach auf einem Blatt – ein Pfeil zeigt, was jetzt dran ist",
      en: "All the day’s steps in order on one sheet – an arrow shows what’s next",
      zh: "一天的所有步骤按顺序排在一张纸上——箭头指出现在该做什么",
      hi: "दिन के सारे कदम क्रम से एक ही पन्ने पर – एक तीर दिखाता है कि अभी क्या करना है",
      es: "Todos los pasos del día en orden en una hoja: una flecha muestra lo que toca ahora",
      ar: "كل خطوات اليوم بالترتيب على ورقة واحدة – سهم يُظهر ما حان دوره الآن",
      ru: "Все шаги дня по порядку на одном листе – стрелка показывает, что сейчас",
    },
  },
  {
    id: "first-then",
    emoji: "➡️",
    label: { de: "Erst – Dann", en: "First – Then", zh: "先 – 然后", hi: "पहले – फिर", es: "Primero – Después", ar: "أولًا – ثم", ru: "Сначала – потом" },
    hint: {
      de: "Paare aus zwei Karten: erst das eine, dann das Schöne – bis zu vier auf einer Seite",
      en: "Pairs of two cards: first one thing, then the nice one – up to four on a page",
      zh: "两张卡片一组：先做一件事，再做喜欢的事——一页最多四组",
      hi: "दो कार्ड की जोड़ियाँ: पहले एक काम, फिर मज़े वाला – एक पेज पर चार तक",
      es: "Parejas de dos tarjetas: primero una cosa y luego la bonita, hasta cuatro por página",
      ar: "أزواج من بطاقتين: أولًا شيء، ثم الشيء الممتع – حتى أربعة في الصفحة",
      ru: "Пары из двух карточек: сначала одно, потом приятное – до четырёх на странице",
    },
  },
  {
    id: "week",
    emoji: "📅",
    label: { de: "Woche", en: "Week", zh: "周", hi: "हफ़्ता", es: "Semana", ar: "أسبوع", ru: "Неделя" },
    hint: {
      de: "Was an welchem Tag ist – und wie oft noch schlafen",
      en: "What happens on which day – and how many sleeps to go",
      zh: "哪天做什么——还要睡几觉",
      hi: "किस दिन क्या है – और कितनी बार सोना बाकी है",
      es: "Qué hay cada día y cuántas noches faltan",
      ar: "ماذا في كل يوم – وكم نومة باقية",
      ru: "Что в какой день – и сколько раз ещё спать",
    },
  },
  {
    id: "countdown",
    emoji: "🌙",
    label: { de: "Countdown", en: "Countdown", zh: "倒数", hi: "उलटी गिनती", es: "Cuenta atrás", ar: "العدّ التنازلي", ru: "Обратный отсчёт" },
    hint: {
      de: "Wie oft noch schlafen bis zum großen Tag – ein Feld für jede Nacht",
      en: "How many more sleeps until the big day – a field for every night",
      zh: "离大日子还要睡几觉——每个晚上一格",
      hi: "बड़े दिन तक कितनी बार सोना है – हर रात के लिए एक खाना",
      es: "Cuántas noches faltan para el gran día: una casilla por noche",
      ar: "كم نومة باقية حتى اليوم الكبير – خانة لكل ليلة",
      ru: "Сколько ещё спать до большого дня – по клеточке на каждую ночь",
    },
  },
];

/**
 * What a Countdown's night looks like (`Plan.night`, user feedback, November 2026: the moon over a little bed looked too
 * plain): a fox or bear child asleep in its bed, both together, or the sleepy moon – a picture of `bilder/`
 * (`nacht-<id>`, the fox boy's the Tagesplan's `schritt-schlafen`), its emoji until it is made. Chosen by a tap on a
 * night's ⚙️ while the Countdown is made; where none is chosen the child in bed follows „Junge / Mädchen“
 * (`nightLookOf`), like every figure that stands for the child.
 */
export interface NightLook {
  id: string;
  emoji: string;
  label: Localized;
}

export const NIGHT_LOOKS: NightLook[] = [
  {
    id: "fuechsin",
    emoji: "🦊",
    label: {
      de: "Fuchsmädchen im Bett",
      en: "Fox girl in bed",
      zh: "床上的小狐狸女孩",
      hi: "बिस्तर में लोमड़ी की बच्ची",
      es: "Zorrita en la cama",
      ar: "ثعلبة صغيرة في السرير",
      ru: "Лисичка в кроватке",
    },
  },
  {
    id: "baer",
    emoji: "🐻",
    label: {
      de: "Bärenjunge im Bett",
      en: "Bear boy in bed",
      zh: "床上的小熊男孩",
      hi: "बिस्तर में भालू का बच्चा",
      es: "Osito en la cama",
      ar: "دب صغير في السرير",
      ru: "Медвежонок в кроватке",
    },
  },
  {
    id: "fuchs",
    emoji: "🦊",
    label: {
      de: "Fuchsjunge im Bett",
      en: "Fox boy in bed",
      zh: "床上的小狐狸男孩",
      hi: "बिस्तर में लोमड़ी का बच्चा",
      es: "Zorrito en la cama",
      ar: "ثعلب صغير في السرير",
      ru: "Лисёнок в кроватке",
    },
  },
  {
    id: "zusammen",
    emoji: "🛏️",
    label: {
      de: "Fuchs und Bär im Bett",
      en: "Fox and bear in bed",
      zh: "床上的狐狸和小熊",
      hi: "बिस्तर में लोमड़ी और भालू",
      es: "Zorro y oso en la cama",
      ar: "ثعلب ودب في السرير",
      ru: "Лиса и медведь в кроватке",
    },
  },
  {
    id: "mond",
    emoji: "🌙",
    label: { de: "Schlafender Mond", en: "Sleeping moon", zh: "睡着的月亮", hi: "सोता हुआ चाँद", es: "Luna dormida", ar: "قمر نائم", ru: "Спящая луна" },
  },
];

/** A Countdown's night look by id; where none is chosen (or it is gone) the shelf's figure: the fox girl or the bear boy. */
export const nightLookOf = (id: string | undefined, figure: "boy" | "girl"): NightLook =>
  NIGHT_LOOKS.find((look) => look.id === id) ?? NIGHT_LOOKS[figure === "girl" ? 0 : 1];

/**
 * What shows the card that is up on a Jetzt – Dann plan (`Plan.nowField`): an arrow (or a clothes peg) moving over cards
 * that stay, or the card itself moving into a „Jetzt“ field. Chosen in the print wizard's step „Fest oder austauschbar?“
 * (user request, 3 December 2026: swappable cards are a choice of their own, the arrow goes with both ways).
 */
export interface NowWay {
  /** The card to do moves into a „Jetzt“ field, rather than a marker moving over cards that stay. */
  field: boolean;
  emoji: string;
  label: Texts;
  /** What it means at home, in a line for grown-ups under its button. */
  note: Texts;
}

/** The arrow first: it works with cards fixed on the sheet and with cards to swap alike. */
export const NOW_WAYS: NowWay[] = [
  {
    field: false,
    emoji: "⬆️",
    label: {
      en: "An arrow shows the current card",
      de: "Ein Pfeil zeigt, was dran ist",
      zh: "箭头指出现在做什么",
      hi: "तीर बताता है कि अभी क्या है",
      es: "Una flecha señala lo que toca",
      ar: "سهم يُظهر ما حان دوره",
      ru: "Стрелка показывает, что сейчас",
    },
    note: {
      en: "The cards stay in their place. A paper arrow (printed to cut out, held by a strip of tape) or a clothes peg points at the card that’s up – your child moves it along.",
      de: "Die Karten bleiben an ihrem Platz. Ein Papierpfeil (wird zum Ausschneiden mitgedruckt, mit einem Streifen Klebefilm gehalten) oder eine Wäscheklammer zeigt auf die Karte, die dran ist – Ihr Kind schiebt ihn weiter.",
      zh: "卡片留在原位。一个纸箭头（会一起打印出来供剪下，用一小条胶带固定）或一个晾衣夹指着现在要做的卡片——孩子自己把它往前移。",
      hi: "कार्ड अपनी जगह पर रहते हैं। कागज़ का तीर (काटने के लिए साथ में छपता है, टेप की एक पट्टी से टिका) या कपड़े की चिमटी उस कार्ड को दिखाती है जिसकी बारी है – बच्चा उसे आगे खिसकाता है।",
      es: "Las tarjetas se quedan en su sitio. Una flecha de papel (se imprime para recortar y se sujeta con una tira de cinta adhesiva) o una pinza de la ropa señala la tarjeta que toca, y su peque la va moviendo.",
      ar: "تبقى البطاقات في مكانها. سهم من الورق (يُطبع معها للقص ويُثبَّت بشريط لاصق) أو ملقط غسيل يشير إلى البطاقة التي حان دورها – ويحرّكه طفلكم إلى الأمام.",
      ru: "Карточки остаются на месте. Бумажная стрелка (печатается для вырезания, держится на полоске скотча) или прищепка показывает текущую карточку – ребёнок передвигает её дальше.",
    },
  },
  {
    field: true,
    emoji: "🃏",
    label: {
      en: "The card goes into a “Now” field",
      de: "Die Karte kommt ins Jetzt-Feld",
      zh: "卡片放进“现在”格",
      hi: "कार्ड “अभी” वाले खाने में जाता है",
      es: "La tarjeta va al recuadro «Ahora»",
      ar: "توضع البطاقة في خانة «الآن»",
      ru: "Карточка идёт в поле «Сейчас»",
    },
    note: {
      en: "The sheet has empty frames. The card that’s up goes into the big Now field, finished ones into a pocket – your child holds every card in their own hands.",
      de: "Das Blatt hat leere Felder. Die Karte, die dran ist, kommt ins große Jetzt-Feld, fertige in eine Tasche – Ihr Kind hat jede Karte selbst in der Hand.",
      zh: "纸上是空格子。现在要做的卡片放进大的“现在”格，做完的放进袋子里——每张卡片孩子都能亲手拿着。",
      hi: "पन्ने पर खाली खाने होते हैं। जिस कार्ड की बारी है वह बड़े “अभी” वाले खाने में जाता है, पूरे हुए एक जेब में – हर कार्ड बच्चे के अपने हाथ में होता है।",
      es: "La hoja tiene recuadros vacíos. La tarjeta que toca va al recuadro grande «Ahora», y las hechas, a una bolsita: su peque tiene cada tarjeta en la mano.",
      ar: "في الورقة خانات فارغة. البطاقة التي حان دورها توضع في خانة «الآن» الكبيرة، والمنجزة في جيب – فيمسك طفلكم كل بطاقة بيده.",
      ru: "На листе пустые поля. Текущая карточка идёт в большое поле «Сейчас», выполненные – в кармашек: ребёнок держит каждую карточку в руках сам.",
    },
  },
];

/** A part of a plan's day, with its own row on the page: Mein Morgen and Mein Abend on one sheet. */
export interface PlanTemplatePart {
  /** The time of day of the part: its heading, and the brushing that ticks its teeth card. */
  slot: Slot;
  /** Catalogue ids in their order. */
  steps: string[];
}

/** A ready-made plan: catalogue ids per weekday (Monday first), one list for every day, or the parts of a day. */
export interface PlanTemplate {
  id: string;
  emoji: string;
  label: Localized;
  view: PlanView;
  /** One list for every day, or seven (Monday first); left out where the day comes in `parts`. */
  days?: string[] | string[][];
  /** The day in parts, the same every day: Morgen, Mittag and Abend on one page, as nobody wants the one without the others. */
  parts?: PlanTemplatePart[];
  /** The time of day a linked step belongs to: a morning routine's brushing is the morning one. */
  slots?: Record<string, Slot>;
  title?: Localized;
  /** One line for grown-ups under its picture. */
  hint: Localized;
}

/**
 * The parts of the day that belong together on one page: the morning routine, lunch and the nap, and the evening
 * routine (user request, 6 December 2026: a new chart shows all three times of day, so midday has its own cards).
 */
const MY_DAY: PlanTemplatePart[] = [
  { slot: "morning", steps: ["anziehen", "fruehstueck", "zaehne"] },
  { slot: "noon", steps: ["mittagessen", "mittagsschlaf"] },
  { slot: "evening", steps: ["zaehne", "vorlesen", "schlafen"] },
];

/** The ready-made plans in the order of their views: the first of a view is where the wizard's Zeitraum starts it (`draftInSpan`). */
export const PLAN_TEMPLATES: PlanTemplate[] = [
  {
    id: "mein-tag",
    emoji: "🌅",
    label: { de: "Mein Tag", en: "My day", zh: "我的一天", hi: "मेरा दिन", es: "Mi día", ar: "يومي", ru: "Мой день" },
    view: "day",
    parts: MY_DAY,
    title: { de: "Mein Tag", en: "My day", zh: "我的一天", hi: "मेरा दिन", es: "Mi día", ar: "يومي", ru: "Мой день" },
    hint: {
      de: "Mein Morgen, mein Mittag und mein Abend auf einer Seite",
      en: "My morning, my midday and my evening on one page",
      zh: "我的早上、中午和晚上在一页上",
      hi: "मेरी सुबह, मेरी दोपहर और मेरी शाम एक ही पेज पर",
      es: "Mi mañana, mi mediodía y mi noche en una página",
      ar: "صباحي وظهري ومسائي في صفحة واحدة",
      ru: "Моё утро, мой день и мой вечер на одной странице",
    },
  },
  {
    // H-58: the same day with its rituals – brave sentences in the morning, telling about the day after Kita or school,
    // good-night sentences in bed, „Wie geht's dir?“ in the morning and the evening (C-33); each card opens its words
    // for the grown-up, or its game (rituals.ts).
    id: "rituale",
    emoji: "💛",
    label: {
      de: "Mein Tag mit Ritualen",
      en: "My day with rituals",
      zh: "带仪式的一天",
      hi: "रस्मों के साथ मेरा दिन",
      es: "Mi día con rituales",
      ar: "يومي مع الطقوس",
      ru: "Мой день с ритуалами",
    },
    view: "day",
    parts: [
      // At most MAX_STEPS in all: the rituals take the places of breakfast, the book and the bed (Gute-Nacht-Sätze are said in it).
      { slot: "morning", steps: ["anziehen", "zaehne", "wiegehts", "mutmachen"] },
      { slot: "evening", steps: ["erzaehlen", "zaehne", "wiegehts", "gutenacht"] },
    ],
    title: { de: "Mein Tag", en: "My day", zh: "我的一天", hi: "मेरा दिन", es: "Mi día", ar: "يومي", ru: "Мой день" },
    hint: {
      de: "Mit Mutmach-Sätzen, „Wie geht's dir?“, Erzählen nach der Kita und Gute-Nacht-Sätzen – die Worte stehen auf der Karte",
      en: "With brave words, “How are you?”, sharing the day after daycare and good-night words – the words are on the card",
      zh: "有鼓励的话、“心情怎么样？”、从幼儿园回来后聊聊今天和晚安的话——要说的话都写在卡片上",
      hi: "हिम्मत वाले वाक्य, “कैसा लग रहा है?”, प्ले स्कूल के बाद दिन की बातें और शुभ रात्रि वाक्य – कहने की बातें कार्ड पर लिखी हैं",
      es: "Con frases de ánimo, «¿Cómo estás?», contar el día después de la guardería y frases de buenas noches: las palabras están en la tarjeta",
      ar: "مع عبارات التشجيع و«كيف حالك؟» والحكي عن اليوم بعد الحضانة وعبارات قبل النوم – الكلمات مكتوبة على البطاقة",
      ru: "Со словами поддержки, «Как дела?», рассказом о дне после садика и словами на ночь – слова написаны на карточке",
    },
  },
  {
    id: "erst-dann",
    emoji: "➡️",
    label: { de: "Erst – Dann", en: "First – Then", zh: "先 – 然后", hi: "पहले – फिर", es: "Primero – Después", ar: "أولًا – ثم", ru: "Сначала – потом" },
    view: "first-then",
    days: ["schuhe", "spielplatz", "zaehne", "vorlesen", "anziehen", "draussen", "aufraeumen", "spielen"],
    title: { de: "Erst – Dann", en: "First – Then", zh: "先 – 然后", hi: "पहले – फिर", es: "Primero – Después", ar: "أولًا – ثم", ru: "Сначала – потом" },
    hint: {
      de: "Vier Paare auf einer Seite: erst das eine, dann das Schöne",
      en: "Four pairs on one page: first one thing, then the nice one",
      zh: "一页四组：先做一件事，再做喜欢的事",
      hi: "एक पेज पर चार जोड़ियाँ: पहले एक काम, फिर मज़े वाला",
      es: "Cuatro parejas en una página: primero una cosa y luego la bonita",
      ar: "أربعة أزواج في صفحة واحدة: أولًا شيء، ثم الشيء الممتع",
      ru: "Четыре пары на одной странице: сначала одно, потом приятное",
    },
  },
  {
    id: "wochenplan",
    emoji: "📅",
    label: { de: "Wochenplan", en: "Weekly plan", zh: "一周计划", hi: "हफ़्ते की योजना", es: "Plan semanal", ar: "خطة الأسبوع", ru: "План на неделю" },
    view: "week",
    days: [
      ["kita", "turnen"],
      ["kita", "oma"],
      ["kita", "schwimmen"],
      ["kita", "musik"],
      ["kita", "freunde"],
      ["einkaufen", "ausflug"],
      ["oma", "spielplatz"],
    ],
    title: { de: "Meine Woche", en: "My week", zh: "我的一周", hi: "मेरा हफ़्ता", es: "Mi semana", ar: "أسبوعي", ru: "Моя неделя" },
    hint: {
      de: "Was ist wann? Kita, Oma, Schwimmen – und wie oft noch schlafen",
      en: "What’s when? Daycare, Grandma, swimming – and how many sleeps to go",
      zh: "什么时候做什么？幼儿园、奶奶、游泳——还要睡几觉",
      hi: "कब क्या है? प्ले स्कूल, दादी, तैराकी – और कितनी बार सोना बाकी",
      es: "¿Qué toca y cuándo? Guardería, abuela, natación… y cuántas noches faltan",
      ar: "ماذا ومتى؟ الحضانة، الجدّة، السباحة – وكم نومة باقية",
      ru: "Что когда? Садик, бабушка, бассейн – и сколько раз ещё спать",
    },
  },
  {
    id: "countdown",
    emoji: "🌙",
    label: {
      de: "Wie oft noch schlafen?",
      en: "How many more sleeps?",
      zh: "还要睡几觉？",
      hi: "और कितनी बार सोना है?",
      es: "¿Cuántas noches faltan?",
      ar: "كم نومة باقية؟",
      ru: "Сколько ещё спать?",
    },
    view: "countdown",
    days: ["geburtstag"],
    title: {
      de: "Wie oft noch schlafen?",
      en: "How many more sleeps?",
      zh: "还要睡几觉？",
      hi: "और कितनी बार सोना है?",
      es: "¿Cuántas noches faltan?",
      ar: "كم نومة باقية؟",
      ru: "Сколько ещё спать?",
    },
    hint: {
      de: "Ein Feld für jede Nacht bis zum Geburtstag, zum Urlaub oder bis Oma kommt",
      en: "A field for every night until the birthday, the vacation or Grandma’s visit",
      zh: "每个晚上一格，直到生日、假期或奶奶来的那天",
      hi: "जन्मदिन, छुट्टी या दादी के आने तक हर रात के लिए एक खाना",
      es: "Una casilla por noche hasta el cumpleaños, las vacaciones o la visita de la abuela",
      ar: "خانة لكل ليلة حتى عيد الميلاد أو العطلة أو قدوم الجدّة",
      ru: "По клеточке на каждую ночь до дня рождения, отпуска или приезда бабушки",
    },
  },
];

export const TASK_BY_ID = new Map(TASKS.map((t) => [t.id, t]));
/** Tasks, activities and rituals: everything a plan's step can come from. */
export const STEP_BY_ID = new Map([...ACTIVITIES, ...RITUALS, ...TASKS].map((t) => [t.id, t]));
export const REWARD_BY_ID = new Map(REWARDS.map((r) => [r.id, r]));
export const MARK_BY_ID = new Map(MARKS.map((m) => [m.id, m]));
export const THEME_BY_ID = new Map(THEMES.map((t) => [t.id, t]));
