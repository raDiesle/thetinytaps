// The names and first lines of Kettenreaktion's levels in every language the
// game speaks. The lines said along the way sit next to their moment in the
// level's own file (`say: { de, ru }`), so timing and words stay together.

import type { EnglishFirst, Localized } from "@/lib/language";
import type { LevelKind } from "./catalog";
import type { MarbleLevel } from "./settings";

/** The game's name, on its start screen and in the browser tab. */
export const GAME_TITLE: Localized = {
  de: "Kettenreaktion",
  en: "Chain Reaction",
  zh: "连锁反应",
  hi: "चेन रिएक्शन",
  es: "Reacción en cadena",
  ar: "تفاعل متسلسل",
  ru: "Цепная реакция",
};

/** The names of the start screen's groups of cards: the marble runs, the machines that run by themselves, the levels to join in. */
export const KIND_NAMES: Record<LevelKind, EnglishFirst> = {
  runs: { en: "Marble runs", de: "Kugelbahnen", zh: "弹珠轨道", hi: "कंचों की पटरियाँ", es: "Pistas de canicas", ar: "مسارات الكرات", ru: "Горки для шариков" },
  machines: { en: "Machines", de: "Maschinen", zh: "机器", hi: "मशीनें", es: "Máquinas", ar: "آلات", ru: "Механизмы" },
  joinIn: { en: "Join in", de: "Mitmachen", zh: "一起玩", hi: "चलो साथ खेलें", es: "Jugamos juntos", ar: "هيّا نشارك", ru: "Играем вместе" },
};

/** The small tag on every level's card: how long it runs after the tap (`LevelEntry.seconds`), a plain number without „≈“. */
export const secondsLabel = (seconds: number): EnglishFirst => ({
  en: `${seconds} s`,
  de: `${seconds} Sek.`,
  zh: `${seconds}秒`,
  hi: `${seconds} सेकंड`,
  es: `${seconds} s`,
  ar: `${seconds} ثانية`,
  ru: `${seconds} сек.`,
});

/** Each level's name (mode card, „Weiter“ button, the picture's label) and the line said when it starts. */
export const LEVEL_TEXTS: Record<MarbleLevel, { name: Localized; intro: Localized }> = {
  track: {
    name: {
      de: "Klingende Kugelbahn",
      en: "Ringing Marble Run",
      zh: "叮当弹珠轨道",
      hi: "बजते कंचों का रास्ता",
      es: "Canicas musicales",
      ar: "مسار الكرات الرنّانة",
      ru: "Звонкие шарики",
    },
    intro: {
      de: "Tipp! Dann rollen die Kugeln.",
      en: "Tap! Then the marbles roll.",
      zh: "点一下！弹珠就滚起来啦。",
      hi: "छुओ! फिर कंचे लुढ़केंगे।",
      es: "¡Toca! Y las canicas ruedan.",
      ar: "لمسة! فتتدحرج الكرات.",
      ru: "Нажми — и шарики покатятся!",
    },
  },
  colortrack: {
    name: { de: "Farbenbahn", en: "Color Run", zh: "颜色轨道", hi: "रंगों का रास्ता", es: "La pista de colores", ar: "مسار الألوان", ru: "Цветная трасса" },
    intro: {
      de: "Welche Farbe? Tipp eine Kugel an!",
      en: "Which color? Tap a marble!",
      zh: "什么颜色？点一颗弹珠！",
      hi: "कौन-सा रंग? एक कंचा छुओ!",
      es: "¿Qué color? ¡Toca una canica!",
      ar: "أيّ لون؟ هيّا نلمس كرة!",
      ru: "Какой цвет? Нажми на шарик!",
    },
  },
  snowtrack: {
    name: { de: "Schneebahn", en: "Snow Run", zh: "雪球轨道", hi: "बर्फ़ का रास्ता", es: "La pista de nieve", ar: "مسار الثلج", ru: "Снежная горка" },
    intro: {
      de: "Tipp! Dann rollen die Schneebälle und werden immer größer.",
      en: "Tap! Then the snowballs roll and get bigger and bigger.",
      zh: "点一下！雪球就滚起来，越滚越大。",
      hi: "छुओ! फिर बर्फ़ के गोले लुढ़केंगे और बड़े होते जाएँगे।",
      es: "¡Toca! Y las bolas de nieve ruedan y crecen cada vez más.",
      ar: "لمسة! فتتدحرج كرات الثلج وتكبر أكثر فأكثر.",
      ru: "Нажми — и снежки покатятся и станут всё больше!",
    },
  },
  spacetrack: {
    name: { de: "Weltraumbahn", en: "Space Run", zh: "太空轨道", hi: "अंतरिक्ष का रास्ता", es: "La pista espacial", ar: "مسار الفضاء", ru: "Космическая трасса" },
    intro: {
      de: "Tipp! Dann rollen die Planeten zum Mond.",
      en: "Tap! Then the planets roll to the moon.",
      zh: "点一下！行星就滚向月亮啦。",
      hi: "छुओ! फिर ग्रह चाँद तक लुढ़केंगे।",
      es: "¡Toca! Y los planetas ruedan hasta la luna.",
      ar: "لمسة! فتتدحرج الكواكب إلى القمر.",
      ru: "Нажми — и планеты покатятся к луне!",
    },
  },
  slidetrack: {
    name: { de: "Wasserrutsche", en: "Water Slide", zh: "滑水道", hi: "पानी की फिसलपट्टी", es: "El tobogán de agua", ar: "زلّاقة الماء", ru: "Аквагорка" },
    intro: {
      de: "Tipp! Dann geht es die Wasserrutsche hinunter.",
      en: "Tap! Then down the water slide we go.",
      zh: "点一下！就顺着滑水道滑下去啦。",
      hi: "छुओ! फिर पानी की फिसलपट्टी से नीचे फिसलेंगे।",
      es: "¡Toca! Y todos bajan por el tobogán de agua.",
      ar: "لمسة! فننزلق على زلّاقة الماء.",
      ru: "Нажми — и все поедут вниз с горки!",
    },
  },
  sitetrack: {
    name: {
      de: "Baustellen-Bahn",
      en: "Construction Site Run",
      zh: "工地轨道",
      hi: "निर्माण स्थल का रास्ता",
      es: "La pista de la obra",
      ar: "مسار موقع البناء",
      ru: "Трасса на стройке",
    },
    intro: {
      de: "Tipp! Dann rollt alles über die Förderbänder.",
      en: "Tap! Then everything rolls over the conveyor belts.",
      zh: "点一下！东西就沿着传送带滚过去啦。",
      hi: "छुओ! फिर सब कुछ कन्वेयर बेल्ट पर लुढ़केगा।",
      es: "¡Toca! Y todo rueda por las cintas transportadoras.",
      ar: "لمسة! فيتدحرج كل شيء على السيور الناقلة.",
      ru: "Нажми — и всё покатится по конвейерным лентам!",
    },
  },
  machine: {
    name: { de: "Große Maschine", en: "Big Machine", zh: "大机器", hi: "बड़ी मशीन", es: "La gran máquina", ar: "الآلة الكبيرة", ru: "Большая машина" },
    intro: {
      de: "Tipp! Dann läuft die große Maschine.",
      en: "Tap! Then the big machine starts.",
      zh: "点一下！大机器就动起来啦。",
      hi: "छुओ! फिर बड़ी मशीन चलेगी।",
      es: "¡Toca! Y la gran máquina se pone en marcha.",
      ar: "لمسة! فتعمل الآلة الكبيرة.",
      ru: "Нажми — и большая машина заработает!",
    },
  },
  sneeze: {
    name: { de: "Hatschi-Kette", en: "Achoo Chain", zh: "阿嚏连连", hi: "आछू की चेन", es: "Cadena de achís", ar: "سلسلة العطسات", ru: "Апчхи-цепочка" },
    intro: {
      de: "Tipp! Dann kitzelt die Feder die Maus.",
      en: "Tap! Then the feather tickles the mouse.",
      zh: "点一下！羽毛就去挠小老鼠。",
      hi: "छुओ! फिर पंख चूहे को गुदगुदाएगा।",
      es: "¡Toca! Y la pluma le hace cosquillas al ratón.",
      ar: "لمسة! فتدغدغ الريشة الفأر.",
      ru: "Нажми — и пёрышко пощекочет мышку!",
    },
  },
  kitchen: {
    name: { de: "Verrückte Küche", en: "Crazy Kitchen", zh: "疯狂厨房", hi: "मज़ेदार रसोई", es: "La cocina loca", ar: "المطبخ العجيب", ru: "Чудо-кухня" },
    intro: {
      de: "Tipp! Dann wird in der Küche gezaubert.",
      en: "Tap! Then the kitchen does magic.",
      zh: "点一下！厨房里就变起魔术来。",
      hi: "छुओ! फिर रसोई में जादू होगा।",
      es: "¡Toca! Y en la cocina empieza la magia.",
      ar: "لمسة! فيبدأ السحر في المطبخ.",
      ru: "Нажми — и на кухне начнётся волшебство!",
    },
  },
  garden: {
    name: { de: "Im Garten", en: "In the Garden", zh: "在花园里", hi: "बगीचे में", es: "En el jardín", ar: "في الحديقة", ru: "В саду" },
    intro: {
      de: "Tipp! Dann wacht der Garten auf.",
      en: "Tap! Then the garden wakes up.",
      zh: "点一下！花园就醒来啦。",
      hi: "छुओ! फिर बगीचा जाग जाएगा।",
      es: "¡Toca! Y el jardín se despierta.",
      ar: "لمسة! فتستيقظ الحديقة.",
      ru: "Нажми — и сад проснётся!",
    },
  },
  pegs: {
    name: { de: "Nagelbrett", en: "Peg Board", zh: "钉板", hi: "कीलों वाला बोर्ड", es: "Tablero de clavos", ar: "لوح المسامير", ru: "Доска с гвоздиками" },
    intro: {
      de: "Tipp oben hin! Dort fällt die Kugel los.",
      en: "Tap up top! The marble drops from there.",
      zh: "点上面！弹珠从那里掉下来。",
      hi: "ऊपर छुओ! वहाँ से कंचा गिरेगा।",
      es: "¡Toca arriba! De ahí cae la canica.",
      ar: "لمسة في الأعلى! من هناك تسقط الكرة.",
      ru: "Нажми наверху! Оттуда упадёт шарик.",
    },
  },
  topple: {
    name: { de: "Alles fällt um", en: "Everything Falls Over", zh: "全倒啦", hi: "सब गिर जाता है", es: "Todo se cae", ar: "كل شيء يسقط", ru: "Всё падает" },
    intro: {
      de: "Tipp an, dann fällt alles um!",
      en: "Give it a tap, and everything falls over!",
      zh: "推一下，全都倒啦！",
      hi: "धक्का दो, और सब गिर जाएगा!",
      es: "¡Dale un toque y todo se cae!",
      ar: "دفعة صغيرة، فيسقط كل شيء!",
      ru: "Толкни — и всё упадёт!",
    },
  },
  building: {
    name: { de: "Baustelle", en: "Construction Site", zh: "建筑工地", hi: "निर्माण स्थल", es: "La obra", ar: "موقع البناء", ru: "Стройка" },
    intro: {
      de: "Tipp! Dann geht es los auf der Baustelle.",
      en: "Tap! Then the building site gets going.",
      zh: "点一下！工地就开工啦。",
      hi: "छुओ! फिर निर्माण शुरू होगा।",
      es: "¡Toca! Y empieza el trabajo en la obra.",
      ar: "لمسة! فيبدأ العمل في موقع البناء.",
      ru: "Нажми — и на стройке закипит работа!",
    },
  },
  water: {
    name: { de: "Wasserbahn", en: "Water Run", zh: "水道", hi: "पानी का रास्ता", es: "El canal de agua", ar: "مجرى الماء", ru: "Водная горка" },
    intro: {
      de: "Tipp auf das Tor! Dann schwimmt die Ente weiter.",
      en: "Tap the gate! Then the duck swims on.",
      zh: "点闸门！小鸭子就接着往前游。",
      hi: "फाटक को छुओ! फिर बत्तख आगे तैरेगी।",
      es: "¡Toca la compuerta! Y el pato sigue nadando.",
      ar: "لمسة على البوابة! فتسبح البطة إلى الأمام.",
      ru: "Нажми на ворота — и уточка поплывёт дальше!",
    },
  },
  circus: {
    name: { de: "Zirkus", en: "Circus", zh: "马戏团", hi: "सर्कस", es: "El circo", ar: "السيرك", ru: "Цирк" },
    intro: {
      de: "Tipp! Manege frei!",
      en: "Tap! On with the show!",
      zh: "点一下！表演开始啦！",
      hi: "छुओ! शो शुरू!",
      es: "¡Toca! ¡Que empiece la función!",
      ar: "لمسة! يبدأ العرض!",
      ru: "Нажми! Представление начинается!",
    },
  },
  space: {
    name: { de: "Raketenstart", en: "Rocket Launch", zh: "火箭发射", hi: "रॉकेट उड़ान", es: "Despegue del cohete", ar: "إطلاق الصاروخ", ru: "Запуск ракеты" },
    intro: {
      de: "Tipp! Dann startet die Rakete.",
      en: "Tap! Then the rocket takes off.",
      zh: "点一下！火箭就起飞啦。",
      hi: "छुओ! फिर रॉकेट उड़ेगा।",
      es: "¡Toca! Y el cohete despega.",
      ar: "لمسة! فينطلق الصاروخ.",
      ru: "Нажми — и ракета взлетит!",
    },
  },
  light: {
    name: { de: "Licht-Kette", en: "Light Chain", zh: "灯光连锁", hi: "रोशनी की चेन", es: "Cadena de luz", ar: "سلسلة الضوء", ru: "Световая цепочка" },
    intro: {
      de: "Tipp! Dann geht das Licht an.",
      en: "Tap! Then the light comes on.",
      zh: "点一下！灯就亮啦。",
      hi: "छुओ! फिर रोशनी जलेगी।",
      es: "¡Toca! Y se enciende la luz.",
      ar: "لمسة! فيُضاء النور.",
      ru: "Нажми — и зажжётся свет!",
    },
  },
  bath: {
    name: { de: "Badezimmer", en: "Bathroom", zh: "浴室", hi: "बाथरूम", es: "El baño", ar: "الحمّام", ru: "Ванная" },
    intro: {
      de: "Tipp auf den Knopf! Dann geht es ins Bad.",
      en: "Tap the button! Then it's off to the bath.",
      zh: "点按钮！我们去洗澡啦。",
      hi: "बटन को छुओ! फिर नहाने चलें।",
      es: "¡Toca el botón! Y vamos al baño.",
      ar: "لمسة على الزر! فنذهب إلى الحمّام.",
      ru: "Нажми на кнопку — и пойдём в ванную!",
    },
  },
  farm: {
    name: { de: "Bauernhof", en: "Farm", zh: "农场", hi: "फ़ार्म", es: "La granja", ar: "المزرعة", ru: "Ферма" },
    intro: {
      de: "Tipp! Dann kräht der Hahn.",
      en: "Tap! Then the rooster crows.",
      zh: "点一下！公鸡就喔喔叫啦。",
      hi: "छुओ! फिर मुर्गा बाँग देगा।",
      es: "¡Toca! Y el gallo canta.",
      ar: "لمسة! فيصيح الديك.",
      ru: "Нажми — и петушок закукарекает!",
    },
  },
  night: {
    name: {
      de: "Gute-Nacht-Maschine",
      en: "Good Night Machine",
      zh: "晚安机器",
      hi: "शुभ रात्रि मशीन",
      es: "La máquina de buenas noches",
      ar: "آلة ليلة سعيدة",
      ru: "Машина «Спокойной ночи»",
    },
    intro: {
      de: "Tipp! Dann spielt die Spieluhr.",
      en: "Tap! Then the music box plays.",
      zh: "点一下！音乐盒就响啦。",
      hi: "छुओ! फिर संगीत-डिब्बा बजेगा।",
      es: "¡Toca! Y suena la caja de música.",
      ar: "لمسة! فيعزف صندوق الموسيقى.",
      ru: "Нажми — и заиграет музыкальная шкатулка!",
    },
  },
  tidy: {
    name: {
      de: "Aufräum-Maschine",
      en: "Tidy-Up Machine",
      zh: "收拾机器",
      hi: "सफ़ाई मशीन",
      es: "La máquina de ordenar",
      ar: "آلة الترتيب",
      ru: "Машина-уборщица",
    },
    intro: {
      de: "Tipp! Dann räumt die Maschine auf.",
      en: "Tap! Then the machine tidies up.",
      zh: "点一下！机器就开始收拾啦。",
      hi: "छुओ! फिर मशीन सब समेटेगी।",
      es: "¡Toca! Y la máquina lo ordena todo.",
      ar: "لمسة! فترتّب الآلة كل شيء.",
      ru: "Нажми — и машина всё уберёт!",
    },
  },
  carwash: {
    name: {
      de: "Waschanlage",
      en: "Car Wash",
      zh: "洗车房",
      hi: "कार वॉश",
      es: "Lavado de coches",
      ar: "مغسلة السيارات",
      ru: "Автомойка",
    },
    intro: {
      de: "Tipp auf den Knopf! Dann fährt das kleine Auto in die Waschanlage.",
      en: "Tap the button! Then the little car goes to the car wash.",
      zh: "按一下按钮！小汽车就去洗车啦。",
      hi: "बटन दबाओ! फिर छोटी गाड़ी धुलने जाएगी।",
      es: "¡Toca el botón! Y el cochecito va al lavado.",
      ar: "هيّا نضغط الزر! فتذهب السيارة الصغيرة إلى المغسلة.",
      ru: "Нажми на кнопку — и машинка поедет на мойку!",
    },
  },
};
