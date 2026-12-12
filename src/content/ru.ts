import { cyrillicLetterOf, RUSSIAN_KEYBOARD_ROWS } from "@/lib/cyrillicKeys";
import { de } from "./de";
import { relabel } from "./translate";
import type { Countable, LanguagePack, LetterEntry, ThemeId, WordEntry } from "./types";

const w = (word: string, emoji: string, image?: string): WordEntry => ({ word, emoji, image });
const themed =
  (theme: ThemeId) =>
  (word: string, emoji: string, image?: string): WordEntry => ({ word, emoji, image, theme });
const zhivotnoe = themed("animals");
const transport = themed("vehicles");
const eda = themed("food");
const telo = themed("body");
const odezhda = themed("clothes");
const semya = themed("family");
const muzyka = themed("music");
const priroda = themed("nature");
const prazdnik = themed("holidays");

const letter = (upper: string, spoken: string, words: WordEntry[], inWord?: true): LetterEntry => ({
  upper,
  lower: upper.toLocaleLowerCase("ru-RU"),
  spoken,
  words,
  inWord,
});

// All 33 letters in alphabet order. Words are picked so the first sound matches the letter;
// no word starts with Ъ, Ы or Ь, so theirs have the letter inside ("сыр"), see LetterEntry.inWord.
// A word stands under one letter only, so the words game doesn't bring it twice.
const letters: LetterEntry[] = [
  letter("А", "а", [
    eda("Арбуз", "🍉"),
    transport("Автобус", "🚌"),
    eda("Ананас", "🍍"),
    eda("Апельсин", "🍊"),
    zhivotnoe("Акула", "🦈"),
    prazdnik("Ангел", "👼"),
    muzyka("Аккордеон", "🪗"),
  ]),
  letter("Б", "бэ", [
    eda("Банан", "🍌"),
    zhivotnoe("Бабочка", "🦋"),
    zhivotnoe("Белка", "🐿️"),
    semya("Бабушка", "👵"),
    muzyka("Барабан", "🥁"),
    semya("Брат", "👦"),
    zhivotnoe("Бегемот", "🦛"),
    zhivotnoe("Бык", "🐂"),
    eda("Блины", "🥞"),
    prazdnik("Бантик", "🎀"),
    muzyka("Банджо", "🪕"),
  ]),
  letter("В", "вэ", [
    transport("Вертолёт", "🚁"),
    eda("Виноград", "🍇"),
    zhivotnoe("Волк", "🐺"),
    transport("Велосипед", "🚲"),
    priroda("Вода", "💧"),
    odezhda("Варежки", "🧤"),
    eda("Вишня", "🍒"),
    zhivotnoe("Верблюд", "🐫"),
    priroda("Вулкан", "🌋"),
  ]),
  letter("Г", "гэ", [
    priroda("Гриб", "🍄"),
    zhivotnoe("Гусь", "🪿"),
    eda("Груша", "🍐"),
    muzyka("Гитара", "🎸"),
    zhivotnoe("Горилла", "🦍"),
    telo("Глаз", "👁️"),
    priroda("Гора", "⛰️"),
    priroda("Гроза", "⛈️"),
    zhivotnoe("Гусеница", "🐛"),
    eda("Гамбургер", "🍔"),
    transport("Грузовик", "🚚"),
  ]),
  letter("Д", "дэ", [
    w("Дом", "🏠"),
    zhivotnoe("Дельфин", "🐬"),
    priroda("Дерево", "🌳"),
    priroda("Дождь", "🌧️"),
    zhivotnoe("Динозавр", "🦕"),
    semya("Дедушка", "👴"),
    zhivotnoe("Дракон", "🐉"),
    semya("Девочка", "👧"),
  ]),
  letter("Е", "е", [priroda("Ель", "🌲"), zhivotnoe("Енот", "🦝"), zhivotnoe("Единорог", "🦄")]),
  letter("Ё", "ё", [zhivotnoe("Ёжик", "🦔"), prazdnik("Ёлка", "🎄")]),
  letter("Ж", "жэ", [zhivotnoe("Жираф", "🦒"), zhivotnoe("Жук", "🪲"), w("Жонглёр", "🤹"), odezhda("Жилет", "🦺")]),
  letter("З", "зэ", [
    zhivotnoe("Заяц", "🐰"),
    zhivotnoe("Зебра", "🦓"),
    w("Зонт", "☂️"),
    priroda("Звезда", "⭐"),
    telo("Зуб", "🦷"),
    w("Замок", "🏰"),
    zhivotnoe("Змея", "🐍"),
    priroda("Земля", "🌍"),
  ]),
  letter("И", "и", [zhivotnoe("Индюк", "🦃"), w("Иголка", "🪡")]),
  letter("Й", "и краткое", [eda("Йогурт", "🥣"), w("Йо-йо", "🪀"), w("Йога", "🧘")]),
  letter("К", "ка", [
    zhivotnoe("Кот", "🐱"),
    zhivotnoe("Корова", "🐮"),
    zhivotnoe("Курица", "🐔"),
    zhivotnoe("Кит", "🐳"),
    zhivotnoe("Крокодил", "🐊"),
    zhivotnoe("Кенгуру", "🦘"),
    eda("Конфета", "🍬"),
    eda("Клубника", "🍓"),
    transport("Корабль", "🚢"),
    eda("Кукуруза", "🌽"),
    muzyka("Колокольчик", "🔔"),
    odezhda("Кепка", "🧢"),
    odezhda("Куртка", "🧥"),
    w("Корона", "👑"),
    w("Ключ", "🔑"),
    zhivotnoe("Коза", "🐐"),
    zhivotnoe("Коала", "🐨"),
    w("Клоун", "🤡"),
    priroda("Кактус", "🌵"),
    transport("Кран", "🏗️"),
  ]),
  letter("Л", "эль", [
    zhivotnoe("Лиса", "🦊"),
    zhivotnoe("Лев", "🦁"),
    zhivotnoe("Лошадь", "🐴"),
    zhivotnoe("Лягушка", "🐸"),
    eda("Лимон", "🍋"),
    priroda("Луна", "🌙"),
    transport("Лодка", "🚤"),
    w("Лампа", "💡"),
    priroda("Листик", "🍁"),
    w("Ложка", "🥄"),
    zhivotnoe("Лама", "🦙"),
    zhivotnoe("Лебедь", "🦢"),
    telo("Ладошка", "✋"),
  ]),
  letter("М", "эм", [
    semya("Мама", "👩"),
    w("Мишка", "🧸"),
    zhivotnoe("Мышка", "🐭"),
    transport("Машина", "🚗"),
    w("Мяч", "⚽"),
    eda("Морковка", "🥕"),
    eda("Молоко", "🥛"),
    eda("Мёд", "🍯"),
    eda("Мороженое", "🍦"),
    transport("Мотоцикл", "🏍️"),
    priroda("Море", "🌊"),
    muzyka("Микрофон", "🎤"),
    zhivotnoe("Муравей", "🐜"),
    zhivotnoe("Медуза", "🪼"),
    semya("Малыш", "👶"),
  ]),
  letter("Н", "эн", [
    telo("Нос", "👃"),
    telo("Нога", "🦵"),
    zhivotnoe("Носорог", "🦏"),
    muzyka("Ноты", "🎵"),
    odezhda("Носки", "🧦"),
    muzyka("Наушники", "🎧"),
  ]),
  letter("О", "о", [
    zhivotnoe("Обезьяна", "🐒"),
    eda("Огурец", "🥒"),
    zhivotnoe("Овца", "🐑"),
    zhivotnoe("Осьминог", "🐙"),
    w("Очки", "👓"),
    priroda("Огонь", "🔥"),
    zhivotnoe("Орёл", "🦅"),
    priroda("Облако", "☁️"),
    zhivotnoe("Ослик", "🫏"),
    eda("Орех", "🥜"),
  ]),
  letter("П", "пэ", [
    semya("Папа", "👨"),
    zhivotnoe("Пингвин", "🐧"),
    transport("Поезд", "🚂"),
    eda("Пицца", "🍕"),
    eda("Помидор", "🍅"),
    zhivotnoe("Панда", "🐼"),
    prazdnik("Подарок", "🎁"),
    zhivotnoe("Птичка", "🐦"),
    zhivotnoe("Пчела", "🐝"),
    zhivotnoe("Петух", "🐓"),
    muzyka("Пианино", "🎹"),
    zhivotnoe("Паук", "🕷️"),
    eda("Печенье", "🍪"),
    eda("Пончик", "🍩"),
    transport("Полиция", "🚓"),
    eda("Попкорн", "🍿"),
  ]),
  letter("Р", "эр", [
    transport("Ракета", "🚀"),
    w("Робот", "🤖"),
    zhivotnoe("Рыба", "🐟"),
    priroda("Радуга", "🌈"),
    priroda("Роза", "🌹"),
    telo("Рука", "💪"),
    zhivotnoe("Рак", "🦀"),
    w("Рюкзак", "🎒"),
    priroda("Ромашка", "🌼"),
    muzyka("Радио", "📻"),
    zhivotnoe("Ракушка", "🐚"),
  ]),
  letter("С", "эс", [
    priroda("Солнце", "☀️"),
    zhivotnoe("Слон", "🐘"),
    transport("Самолёт", "✈️"),
    zhivotnoe("Собака", "🐶"),
    zhivotnoe("Сова", "🦉"),
    prazdnik("Снеговик", "⛄"),
    telo("Сердце", "❤️"),
    zhivotnoe("Свинья", "🐷"),
    priroda("Снег", "❄️"),
    eda("Сок", "🧃"),
    muzyka("Скрипка", "🎻"),
    transport("Самокат", "🛴"),
    prazdnik("Свеча", "🕯️"),
    odezhda("Сапоги", "👢"),
    w("Стул", "🪑"),
    eda("Суп", "🍲"),
  ]),
  letter("Т", "тэ", [
    zhivotnoe("Тигр", "🐯"),
    transport("Трактор", "🚜"),
    prazdnik("Торт", "🎂"),
    transport("Такси", "🚕"),
    muzyka("Труба", "🎺"),
    priroda("Тюльпан", "🌷"),
    w("Телефон", "📱"),
    w("Тарелка", "🍽️"),
  ]),
  letter("У", "у", [zhivotnoe("Утка", "🦆"), telo("Ухо", "👂"), zhivotnoe("Улитка", "🐌"), w("Удочка", "🎣"), zhivotnoe("Утёнок", "🐥")]),
  letter("Ф", "эф", [
    zhivotnoe("Фламинго", "🦩"),
    odezhda("Футболка", "👕"),
    w("Фонарик", "🔦"),
    w("Фея", "🧚"),
    prazdnik("Фейерверк", "🎆"),
    muzyka("Флейта", "🪈"),
    transport("Фургон", "🚐"),
  ]),
  letter("Х", "ха", [eda("Хлеб", "🍞"), zhivotnoe("Хомяк", "🐹"), eda("Хот-дог", "🌭"), prazdnik("Хлопушка", "🎉")]),
  letter("Ц", "цэ", [priroda("Цветок", "🌸"), zhivotnoe("Цыплёнок", "🐤"), w("Цирк", "🎪")]),
  letter("Ч", "че", [
    zhivotnoe("Черепаха", "🐢"),
    w("Чайник", "🫖"),
    w("Часы", "⏰"),
    eda("Черника", "🫐"),
    w("Чашка", "☕"),
    w("Чемодан", "🧳"),
    zhivotnoe("Червяк", "🪱"),
  ]),
  letter("Ш", "ша", [prazdnik("Шарик", "🎈"), eda("Шоколад", "🍫"), odezhda("Шарф", "🧣"), odezhda("Шорты", "🩳"), odezhda("Шляпа", "🎩")]),
  letter("Щ", "ща", [zhivotnoe("Щенок", "🐶"), w("Щётка", "🪥")]),
  letter("Ъ", "твёрдый знак", [semya("Объятия", "🤗")], true),
  letter("Ы", "ы", [eda("Сыр", "🧀"), eda("Дыня", "🍈"), prazdnik("Тыква", "🎃")], true),
  letter(
    "Ь",
    "мягкий знак",
    [zhivotnoe("Конь", "🐴"), zhivotnoe("Медведь", "🐻"), zhivotnoe("Тюлень", "🦭"), zhivotnoe("Олень", "🦌"), zhivotnoe("Лось", "🫎")],
    true,
  ),
  letter("Э", "э", [w("Эльф", "🧝"), eda("Эскимо", "🍦"), w("Экран", "🖥️")]),
  letter("Ю", "ю", [odezhda("Юбка", "👗"), w("Юла", "🪀")]),
  letter("Я", "я", [eda("Яблоко", "🍎"), eda("Яйцо", "🥚"), eda("Ягоды", "🫐"), zhivotnoe("Ящерица", "🦎"), zhivotnoe("Як", "🐃"), transport("Яхта", "⛵")]),
];

/**
 * Russian counting needs the gender (один / одна / одно, два / две) and three forms:
 * "одна утка", "две утки" (2–4), "пять уток" (5–9 and 0).
 */
interface RussianCountable extends Countable {
  gender: "m" | "f" | "n";
  /** The form after 5–9 and 0: "уток". `plural` is the one after 2–4: "утки". */
  many: string;
}

const thing = (emoji: string, gender: RussianCountable["gender"], singular: string, plural: string, many: string, theme?: ThemeId): RussianCountable => ({
  emoji,
  gender,
  singular,
  plural,
  many,
  theme,
});

// No people: "двое детей" counts them differently again.
const countables: RussianCountable[] = [
  thing("🦆", "f", "утка", "утки", "уток", "animals"),
  thing("🐝", "f", "пчела", "пчелы", "пчёл", "animals"),
  thing("🐟", "f", "рыбка", "рыбки", "рыбок", "animals"),
  thing("🐸", "f", "лягушка", "лягушки", "лягушек", "animals"),
  thing("🐌", "f", "улитка", "улитки", "улиток", "animals"),
  thing("🚗", "f", "машина", "машины", "машин", "vehicles"),
  thing("🚌", "m", "автобус", "автобуса", "автобусов", "vehicles"),
  thing("🚜", "m", "трактор", "трактора", "тракторов", "vehicles"),
  thing("🚲", "m", "велосипед", "велосипеда", "велосипедов", "vehicles"),
  thing("✈️", "m", "самолёт", "самолёта", "самолётов", "vehicles"),
  thing("🍎", "n", "яблоко", "яблока", "яблок", "food"),
  thing("🍓", "f", "клубничка", "клубнички", "клубничек", "food"),
  thing("🍌", "m", "банан", "банана", "бананов", "food"),
  thing("🥕", "f", "морковка", "морковки", "морковок", "food"),
  thing("🍪", "f", "печенька", "печеньки", "печенек", "food"),
  thing("🦷", "m", "зуб", "зуба", "зубов", "body"),
  thing("👂", "n", "ухо", "уха", "ушей", "body"),
  thing("🦶", "f", "ножка", "ножки", "ножек", "body"),
  thing("👟", "f", "кроссовка", "кроссовки", "кроссовок", "clothes"),
  thing("🧢", "f", "кепка", "кепки", "кепок", "clothes"),
  thing("👕", "f", "футболка", "футболки", "футболок", "clothes"),
  thing("🧣", "m", "шарф", "шарфа", "шарфов", "clothes"),
  thing("🎵", "f", "нота", "ноты", "нот", "music"),
  thing("🎸", "f", "гитара", "гитары", "гитар", "music"),
  thing("🔔", "m", "колокольчик", "колокольчика", "колокольчиков", "music"),
  thing("🥁", "m", "барабан", "барабана", "барабанов", "music"),
  thing("🌳", "n", "дерево", "дерева", "деревьев", "nature"),
  thing("🍄", "m", "гриб", "гриба", "грибов", "nature"),
  thing("🌷", "m", "тюльпан", "тюльпана", "тюльпанов", "nature"),
  thing("🌼", "m", "цветочек", "цветочка", "цветочков", "nature"),
  thing("🎈", "m", "шарик", "шарика", "шариков", "holidays"),
  thing("🎁", "m", "подарок", "подарка", "подарков", "holidays"),
  thing("🕯️", "f", "свечка", "свечки", "свечек", "holidays"),
  thing("🐢", "f", "черепаха", "черепахи", "черепах", "animals"),
  thing("🐱", "m", "котик", "котика", "котиков", "animals"),
  thing("🐶", "f", "собачка", "собачки", "собачек", "animals"),
  thing("🐰", "m", "зайчик", "зайчика", "зайчиков", "animals"),
  thing("🚂", "m", "паровоз", "паровоза", "паровозов", "vehicles"),
  thing("🚒", "f", "пожарная машина", "пожарные машины", "пожарных машин", "vehicles"),
  thing("⛵", "m", "кораблик", "кораблика", "корабликов", "vehicles"),
  thing("🚀", "f", "ракета", "ракеты", "ракет", "vehicles"),
  thing("🍐", "f", "груша", "груши", "груш", "food"),
  thing("🍊", "m", "мандарин", "мандарина", "мандаринов", "food"),
  thing("🧁", "m", "кекс", "кекса", "кексов", "food"),
  thing("✋", "f", "ладошка", "ладошки", "ладошек", "body"),
  thing("👗", "n", "платье", "платья", "платьев", "clothes"),
  thing("🎒", "m", "рюкзак", "рюкзака", "рюкзаков", "clothes"),
  thing("🎻", "f", "скрипка", "скрипки", "скрипок", "music"),
  thing("🌻", "m", "подсолнух", "подсолнуха", "подсолнухов", "nature"),
  thing("🍁", "m", "листик", "листика", "листиков", "nature"),
  thing("🐚", "f", "ракушка", "ракушки", "ракушек", "nature"),
  thing("🎃", "f", "тыква", "тыквы", "тыкв", "holidays"),
  thing("⚽", "m", "мяч", "мяча", "мячей"),
  thing("🧸", "m", "мишка", "мишки", "мишек"),
  thing("⭐", "f", "звёздочка", "звёздочки", "звёздочек"),
];

const numberWords = ["ноль", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"];
const ONE = { m: "один", f: "одна", n: "одно" };

/** "одна утка", "две утки", "пять уток", "ноль уток" */
function countSentence(n: number, countable: Countable) {
  const item = countable as RussianCountable;
  if (n === 1) return `${ONE[item.gender]} ${item.singular}!`;
  if (n === 2) return `${item.gender === "f" ? "две" : "два"} ${item.plural}!`;
  return `${numberWords[n]} ${n >= 3 && n <= 4 ? item.plural : item.many}!`;
}

/** Words are written with a capital like labels; inside a sentence they are small: "бэ – как банан". */
const small = (word: WordEntry) => word.word.toLocaleLowerCase("ru-RU");

export const ru: LanguagePack = {
  speechLang: "ru-RU",
  themes: [
    { id: "animals", label: "Животные", emoji: "🐾" },
    { id: "vehicles", label: "Транспорт", emoji: "🚗" },
    { id: "food", label: "Еда", emoji: "🍎" },
    { id: "body", label: "Тело", emoji: "🖐️" },
    { id: "clothes", label: "Одежда", emoji: "👕" },
    { id: "family", label: "Семья", emoji: "👪" },
    { id: "music", label: "Музыка", emoji: "🎵" },
    { id: "nature", label: "Природа", emoji: "🌳" },
    { id: "holidays", label: "Праздники", emoji: "🎄" },
  ],
  letters,
  numberWords,
  countables,
  zero: { emoji: "🪹", sentence: "Гнездо пустое!" },
  // Ъ, Ы and Ь are inside their words: "Ы – в слове сыр!"
  letterSentence: (l, word) => (l.inWord ? `${l.spoken} – в слове ${small(word)}!` : `${l.spoken} – как ${small(word)}!`),
  // "Где буква бэ?", but the two signs are no "буква": "Где мягкий знак?"
  findPrompt: (l) => (l.spoken.endsWith("знак") ? `Где ${l.spoken}?` : `Где буква ${l.spoken}?`),
  // ЙЦУКЕН, with Ё left of the 1 as on Russian keyboards.
  keyboardRows: ["Ё1234567890", ...RUSSIAN_KEYBOARD_ROWS],
  letterOfKey: cyrillicLetterOf,
  countSentence,
  praise: ["Молодец!", "Ура!", "Здорово!", "Супер!", "Класс!"],
  colors: relabel(de.colors, {
    "🔴": "Красный",
    "🔵": "Синий",
    "🟡": "Жёлтый",
    "🟢": "Зелёный",
    "🟣": "Фиолетовый",
    "🩷": "Розовый",
    "🟠": "Оранжевый",
  }),
  actions: relabel(de.actions, {
    "🐸": "Прыгай",
    "🏃": "Беги",
    "😴": "Спи",
    "💃": "Танцуй",
    "👋": "Маши",
    "🐱": "Кружись",
    "🐦": "Лети",
    "🐟": "Плыви",
    "👏": "Хлопай",
  }),
  joinIn: (word) => `${word.word} со мной!`,
  whistle: "Ту-ту!",
};
