import { CHOOSE_BLURB, CHOOSE_TITLE } from "@/games/choose/names";
import { ALLTAG_BLURB, ALLTAG_TITLE, BOOK_BLURB, BOOK_TITLE, MOOD_BLURB, MOOD_TITLE } from "@/games/feelings/names";
import { CAUSE_BLURB, CAUSE_TITLE } from "@/games/cause/names";
import { ENCOURAGE_BLURB, ENCOURAGE_TITLE } from "@/games/encourage/names";
import { PRINTABLES_BLURB, PRINTABLES_TITLE } from "@/games/printables/names";
import { EVERYDAY_BLURB, EVERYDAY_TITLE } from "@/games/everyday/names";
import { TOWER_BLURB, TOWER_TITLE } from "@/games/tower/names";
import { MILK_CHAIN_BLURB, MILK_CHAIN_BOOK } from "@/games/milkchain/names";
import { BOTTLE_STORY_BLURB, BOTTLE_STORY_BOOK } from "@/games/bottlestory/names";
import { PACIFIER_STORY_BLURB, PACIFIER_STORY_BOOK } from "@/games/pacifierstory/names";
import { KITA_STORY_BLURB, KITA_STORY_BOOK } from "@/games/kitastory/names";
import { HAIR_STORY_BLURB, HAIR_STORY_BOOK } from "@/games/hairstory/names";
import { BED_STORY_BLURB, BED_STORY_BOOK } from "@/games/bedstory/names";
import { HANDWASH_BLURB, HANDWASH_TITLE } from "@/games/handwash/names";
import { TAP_AWAY_BLURB, TAP_AWAY_TITLE } from "@/games/tapaway/names";
import {
  CASE_BLURB,
  CASE_TITLE,
  COUNT_BLURB,
  COUNT_TITLE,
  FREE_BLURB,
  FREE_TITLE,
  MOVE_BLURB,
  MOVE_TITLE,
  WORDS_BLURB,
  WORDS_TITLE,
} from "@/games/letters/names";
import { REWARD_BOOK, SCHEDULE_BOOK, WAIT_BOOK } from "@/games/rewards/names";
import { SHADOWS_BLURB, SHADOWS_TITLE } from "@/games/shadows/names";
import { TOGETHER_BLURB, TOGETHER_TITLE } from "@/games/together/names";
import type { EnglishFirst, Texts } from "@/lib/language";

export interface Game {
  href: string;
  /** More addresses of the same page, each with its own search entry: `/tagesplan/` opens the Belohnungstafel's page on a plan. */
  also?: string[];
  emoji: string;
  /** The game's name in every language of the app (see lib/language.ts). */
  title: Texts;
  /** One short line for grown-ups under the name, what the game is; shown only on tablets and computers. */
  blurb: Texts;
  /**
   * The short name on its book's spine on the shelf, where it stands as a book of its own (`Category.apart`): one plain
   * word where the language has one („Schnuller“, „Töpfchen“), so it is read at a glance and set bigger (user request,
   * 1 December 2026: „Schlaf gut“ became „Schlafen“). The full `title` stays its name everywhere else and is read out.
   */
  spine?: EnglishFirst;
  /**
   * On the shelf the game stands as these books side by side, tied with a ribbon, one for each part it opens on
   * (`also`), each with its own name on its spine.
   */
  volumes?: Volume[];
  /**
   * On the shelf its volumes stand as one ring-bound calendar instead of books tied together (user request, 26 November
   * 2026: the Belohnungstafel's three books): a picture of a day's plan with its reward on its page and the volumes'
   * names under it, one tap opening the game's first part to make (`Volume` first in `volumes`, see `calendarHref`).
   */
  calendar?: true;
  /**
   * On the shelf it is one of the read-aloud stories (user request, 8 December 2026): those books stand together as one
   * series in the same cloth, and the sign „Read-Aloud Stories“
   * hangs under them, apart from „Everyday Helpers“ under the calendar, the Timer and the routines (`DailyGroup`).
   */
  series?: true;
  /**
   * On the shelf it stands as a stack of books lying flat, last among the read-aloud stories (user request, 8 December
   * 2026: the stories searched for less, seen as „more stories“; first a crate, then the stack, chosen from six drafts):
   * one book for each of its sorts, its short name across the spine, under a paper tag saying its `spine` in two lines.
   * A tap on a book takes it out and opens the game at that sort's cards (`ShelfStack`, `openSort`).
   */
  stack?: true;
  /**
   * It plays by itself like a short film with music, a sequence of steps to a song or tune (the Timer, Zähne putzen,
   * Hände waschen, Aufs Töpfchen): its book's spine on the shelf carries a small drawn mark of a screen with a play
   * triangle and a note (`VideoMark`), so grown-ups see it is watched and listened to rather than tapped through (user
   * request, 8 December 2026).
   */
  video?: true;
  /**
   * Still being built: it stands neither on the shelf nor in its book and is in no search result or sitemap; only the
   * management page links to it, and its way back leads there (user decision, November 2026). Drop the mark to publish it.
   * There is no state between: a game or card is never shown in a menu marked „in Bearbeitung“ (user decision,
   * 8 December 2026: what stands in a menu plays for everyone).
   */
  unfinished?: true;
  /**
   * The address of the game whose start screen holds this one as a card (a menu of games, „Du wählst“; user request,
   * 8 December 2026): it then has no line of its own in its book's table of contents, and its way back leads to that
   * menu. It stays a game of its own otherwise – its address, search texts and trophies.
   */
  under?: string;
}

/** One of a game's books tied together on the shelf (`Game.volumes`): an address of the game, its emoji and name. */
export interface Volume {
  href: string;
  emoji: string;
  title: Texts;
  /**
   * Still being built, like `Game.unfinished: true` for a whole game: not on the shelf (the game stands as its other
   * books, a single one untied), in no search result or sitemap, reached only from the management page, whose way back
   * leads there. It needs its line for grown-ups there. Drop the mark to publish it (and give it its spine picture).
   */
  unfinished?: { blurb: Texts };
}

export interface Category {
  id: string;
  emoji: string;
  title: Texts;
  /** One short line for grown-ups, like `Game.blurb`: on the shelf only its book's tooltip, never printed on the cover. */
  blurb: Texts;
  games: Game[];
  /**
   * Its games stand apart, each a book of its own: on the shelf they stand side by side with their spines out, each
   * spine carrying its game's name, and open their game directly. The category has no page and no book of its own.
   */
  apart?: boolean;
  /**
   * A toy standing on the shelf instead of a book (user request, 24 November 2026): its one game is opened by tapping the
   * toy – a poster from „Tap Magic“ stuck on the back panel over the board (`ShelfToy` in Bookshelf.tsx; a toy keyboard in front of it
   * looked like a till and was taken out, user feedback, 24 November 2026) –, with no book to take out, no cover and no
   * page of its own; its way back is the shelf.
   */
  toy?: "poster";
  /**
   * Games of other books its table of contents points to after its own lines, as a picture book says „see also“ (user
   * request, 8 December 2026: „Gefühle“ leads to „Everyday Stories“, whose read-aloud stories are about feelings too).
   * Such a line turns the page straight into that game, and its way back leads here (`BackVisit`); the game stays in its
   * own book, its address and search texts unchanged (`seeAlsoGames`).
   */
  seeAlso?: string[];
}

/** The home menu: the books on the shelf, one per category, then its games – the book's pages (on `/spiele/<id>/`). */
export const CATEGORIES: Category[] = [
  {
    id: "alltag",
    emoji: "🌞",
    title: {
      de: "Alltagshelfer",
      ru: "Помощники на каждый день",
      en: "Everyday Helpers",
      zh: "日常小帮手",
      hi: "रोज़ के मददगार",
      es: "Ayudantes del día a día",
      ar: "مساعدون لكل يوم",
    },
    blurb: {
      de: "Zähne putzen, Töpfchen, Tagesplan",
      en: "Brushing teeth, potty, daily schedule",
      zh: "刷牙、便盆、时间表",
      hi: "दाँत साफ़ करना, पॉटी, दिनचर्या",
      es: "Dientes, orinal, horario",
      ar: "تنظيف الأسنان والنونية وجدول اليوم",
      ru: "Зубы, горшок, распорядок дня",
    },
    // Each a book of its own on the shelf, its name on its spine (user decision, October 2026). First on the shelf, top
    // left: the everyday helpers are what parents need most, and the Timer is the very first book (user decision,
    // November 2026), Zähne putzen and Aufs Töpfchen right beside it (user request, 8 December 2026: the routines a
    // child does every day first), then the books told as stories, from „Abstillen“ on; the
    // Belohnungstafel, the shelf's eye-catcher, comes last here but stands as a ring calendar first on the board, under
    // the app's name (`inShelfOrder` in Bookshelf.tsx; user request, 29 November 2026).
    apart: true,
    games: [
      {
        href: "/timer/",
        video: true,
        spine: { en: "Timer", de: "Timer", zh: "计时器", hi: "टाइमर", es: "Reloj", ar: "المؤقّت", ru: "Таймер" },
        emoji: "⏳",
        title: { de: "Timer", ru: "Таймер", en: "Timer", zh: "计时器", hi: "टाइमर", es: "Temporizador", ar: "المؤقّت" },
        blurb: {
          de: "Warten in Bildern: Scheibe, Sanduhr, Kerze",
          en: "Wait with a disc, hourglass or candle",
          zh: "用图画等待：圆盘、沙漏、蜡烛",
          hi: "इंतज़ार: लाल डिस्क, रेत घड़ी, मोमबत्ती",
          es: "Esperar con disco, reloj de arena o vela",
          ar: "الانتظار بالصور: قرص وساعة رملية وشمعة",
          ru: "Ожидание: диск, песочные часы, свеча",
        },
      },
      {
        href: "/zaehne/",
        video: true,
        spine: { en: "Teeth", de: "Zähne", zh: "刷牙", hi: "दाँत", es: "Dientes", ar: "الأسنان", ru: "Зубы" },
        emoji: "🦷",
        title: { de: "Zähne putzen", ru: "Чистим зубы", en: "Brushing Teeth", zh: "刷牙", hi: "दाँत साफ़ करना", es: "Lavarse los dientes", ar: "تنظيف الأسنان" },
        blurb: {
          de: "Zähneputzen mit Lied und Timer",
          en: "Brushing teeth with a song and a timer",
          zh: "跟着歌和计时器刷牙",
          hi: "गाने और टाइमर के साथ दाँत साफ़ करना",
          es: "Cepillarse con canción y temporizador",
          ar: "تنظيف الأسنان مع أغنية ومؤقّت",
          ru: "Чистим зубы с песенкой и таймером",
        },
      },
      {
        // Hände waschen beside Zähne putzen (idea H-136, 22 November 2026): the child's own hands over the basin, washed
        // step by step to the beat (src/games/handwash). Still being built until its song is made with Suno (H-142): until
        // then it plays to a placeholder tune and is found only under „🚧 In Arbeit“ on /management/.
        href: "/haende-waschen/",
        video: true,
        spine: { en: "Hands", de: "Hände", zh: "洗手", hi: "हाथ", es: "Manos", ar: "اليدين", ru: "Руки" },
        emoji: "🧼",
        title: HANDWASH_TITLE,
        blurb: HANDWASH_BLURB,
        unfinished: true,
      },
      {
        href: "/toepfchen/",
        video: true,
        spine: { en: "Potty", de: "Töpfchen", zh: "便盆", hi: "पॉटी", es: "Orinal", ar: "النونية", ru: "Горшок" },
        emoji: "🚽",
        title: { de: "Aufs Töpfchen", ru: "На горшок", en: "Potty Time", zh: "坐便盆", hi: "पॉटी पर चलो", es: "Al orinal", ar: "إلى النونية" },
        blurb: {
          de: "Aufs Klo gehen, Schritt für Schritt",
          en: "Going to the toilet, step by step",
          zh: "一步一步上厕所",
          hi: "टॉयलेट जाना, क़दम-दर-क़दम",
          es: "Ir al baño, paso a paso",
          ar: "الذهاب إلى الحمّام خطوة بخطوة",
          ru: "Ходим в туалет шаг за шагом",
        },
      },
      {
        // The book „Abstillen“ holds „Tapsis Milchkette“, the weaning story in chapters along the steps of gentle
        // weaning (src/games/milkchain; it replaced a first, shorter story, user decision, 9 November 2026), and „The
        // Milk Sleeps at Night“ for families who wean only at night (src/games/nightmilk, idea H-104), at an address of
        // its own below it, so a video or a search lands right there. One book on the shelf, opening on the choice of
        // its stories (user request, 22 November 2026; before, they stood as two books tied together), since the same
        // day also the Milchkette's short version and „Three More Sleeps“ (src/games/milkgoodbye) for weaning on one
        // day with a goodbye party, each at an address of its own.
        href: "/abstillen/",
        series: true,
        spine: { en: "Weaning", de: "Abstillen", zh: "断奶", hi: "दूध छुड़ाना", es: "Destete", ar: "الفطام", ru: "Отлучение" },
        also: ["/abstillen/kurz/", "/abstillen/abschied/", "/abstillen/nachts/"],
        emoji: "🤱",
        title: MILK_CHAIN_BOOK,
        blurb: MILK_CHAIN_BLURB,
      },
      {
        // The book „Bottle to Cup“ beside „Abstillen“ (idea H-105, user request, 21 November 2026): „Bye-Bye, Bottle!“, a
        // story in chapters along the guides' steps from the bottle to an open cup, for every child that drank from a
        // bottle, breastfed or not (src/games/bottlestory), English first. Published once its pictures were made (21
        // November 2026).
        href: "/flaeschchen/",
        series: true,
        spine: { en: "Bottle", de: "Fläschchen", zh: "奶瓶", hi: "बोतल", es: "Biberón", ar: "الرضّاعة", ru: "Бутылочка" },
        // Its short version, from the story's own pages, opened from the book's choice (StoryChoice.tsx).
        also: ["/flaeschchen/kurz/"],
        emoji: "🍼",
        title: BOTTLE_STORY_BOOK,
        blurb: BOTTLE_STORY_BLURB,
      },
      {
        // The book „Schnullerfee“ beside „Abstillen“ (user request, 10 November 2026): „Tapsi und die Schnullerfee“, a
        // story in chapters along the steps of a gentle goodbye to the pacifier (src/games/pacifierstory).
        href: "/schnullerfee/",
        series: true,
        spine: { en: "Pacifier", de: "Schnuller", zh: "奶嘴", hi: "चुसनी", es: "Chupete", ar: "اللهاية", ru: "Пустышка" },
        // Its short version, from the story's own pages, and „Tapsi and the Pacifier Tree“ (src/games/pacifiertree, idea
        // H-145) whole and short, for families who want no fairy, all opened from the book's choice (StoryChoice.tsx).
        also: ["/schnullerfee/kurz/", "/schnullerfee/baum/", "/schnullerfee/baum/kurz/"],
        emoji: "🧚",
        title: PACIFIER_STORY_BOOK,
        blurb: PACIFIER_STORY_BLURB,
      },
      {
        // The book „Kita-Start“ beside „Schnullerfee“ (idea H-10, user request, 11 November 2026: „im gleichen Stil wie
        // Abstillen“): „Tapsi geht in die Kita“, a story in chapters along the steps of settling in and the morning's
        // goodbye ritual (src/games/kitastory).
        href: "/kita/",
        series: true,
        spine: { en: "Daycare", de: "Kita", zh: "托儿所", hi: "डेकेयर", es: "Guardería", ar: "الحضانة", ru: "Садик" },
        // Its short version, from the story's own pages, and „Tapsi Goes to Lotta's“ (src/games/childminder, idea H-147)
        // whole and short, for families whose child goes to a childminder (Tagesmutter), all opened from the book's choice
        // (StoryChoice.tsx).
        also: ["/kita/kurz/", "/kita/tagesmutter/", "/kita/tagesmutter/kurz/"],
        emoji: "🎒",
        title: KITA_STORY_BOOK,
        blurb: KITA_STORY_BLURB,
      },
      {
        // The book „Hair Washing“ beside „Kita-Start“ (idea H-14, user request, 13 November 2026: „im gleichen Stil wie
        // Stillen oder Kita oder Schnullerfee“): „Tapsi and the Foam Crown“, a story in chapters along the steps the guides
        // give for washing a small child's hair calmly (src/games/hairstory), English first.
        href: "/haare-waschen/",
        series: true,
        spine: { en: "Hair", de: "Haare", zh: "洗头", hi: "शैम्पू", es: "Pelo", ar: "الشعر", ru: "Шампунь" },
        // Its short version, from the story's own pages, and „Tapsi and the Warm Rain“ (src/games/hairshower, idea H-146)
        // whole and short, for families with a shower and no bathtub, all opened from the book's choice (StoryChoice.tsx).
        also: ["/haare-waschen/kurz/", "/haare-waschen/dusche/", "/haare-waschen/dusche/kurz/"],
        emoji: "🛁",
        title: HAIR_STORY_BOOK,
        blurb: HAIR_STORY_BLURB,
      },
      {
        // The book „Sleep Tight“ (named „Big Bed“ until 24 November 2026, „Bed“ until 26 November 2026) beside „Hair Washing“ (idea H-106, 21 November 2026):
        // „Tapsi's Big Bed“, a story in chapters along the steps the guides give for moving a small child from the cot
        // into a bed of its own (src/games/bedstory), English first. Its pictures were made on 21 November 2026, and it
        // was published on the user's word on 23 November 2026.
        href: "/grosses-bett/",
        series: true,
        spine: { en: "Sleep", de: "Schlafen", zh: "睡觉", hi: "नींद", es: "Dormir", ar: "النوم", ru: "Сон" },
        // „Tapsi's Own Bed“ (src/games/ownbed, user request, 24 November 2026): out of Mama and Papa's bed into Tapsi's own,
        // opened from the book's choice (StoryChoice.tsx) – left out of the built site until its pictures are made.
        // „The Last Light in the Forest“ (src/games/lastlight, idea Q-03): the first flap story, at an address of its own,
        // since it will stand in a book of flap stories too once there are three (Q-02) and must not move then.
        // The good-night flap stories after it (FLAP-STORIES.md, 22 December 2026) stand at addresses of their own too.
        also: ["/grosses-bett/eigenes-bett/", "/letztes-licht/", "/das-haus-schlaeft/", "/wer-ist-wach/", "/schnee-deckt-zu/"],
        emoji: "🛏️",
        title: BED_STORY_BOOK,
        blurb: BED_STORY_BLURB,
      },
      {
        // „Everyday Stories“ beside „Sleep Tight“ (idea U-01): short read-aloud stories about everyday troubles, one card
        // each (src/games/everyday). It stood in the book „Gefühle“ until the user moved it up here as a book of its own and
        // published it (user request, 8 December 2026): its spine shows Tapsi ill on the sofa from „Tapsi Feels Ill“ (a bear's hug looked like the cover of „Gefühle“).
        href: "/alltagsgeschichten/",
        series: true,
        stack: true,
        spine: { en: "All Stories", de: "Alle Stories", zh: "全部故事", hi: "सभी कहानियाँ", es: "Todos los cuentos", ar: "كل القصص", ru: "Все истории" },
        emoji: "📚",
        title: EVERYDAY_TITLE,
        blurb: EVERYDAY_BLURB,
      },
      {
        href: "/belohnungstafel/",
        also: ["/tagesplan/", "/wie-lange-warten/"],
        // On the shelf one ring-bound calendar (user request, 26 November 2026; before, three books tied together):
        // a tap opens the Zeitplan's editor, whose quick access reaches the other two parts. Its page names all three,
        // the Zeitplan first: „Wie lange warten?“ is the Countdown to a big day (H-05).
        calendar: true,
        volumes: [
          { href: "/tagesplan/", emoji: "🗓️", title: SCHEDULE_BOOK },
          { href: "/belohnungstafel/", emoji: "🌟", title: REWARD_BOOK },
          { href: "/wie-lange-warten/", emoji: "🌙", title: WAIT_BOOK },
        ],
        emoji: "📅",
        title: {
          de: "Belohnungstafel & Zeitplan",
          en: "Reward Chart & Schedule",
          zh: "奖励表和时间表",
          hi: "इनाम चार्ट और समय-सारणी",
          es: "Tabla de premios y horario",
          ar: "لوحة المكافآت والجدول الزمني",
          ru: "Таблица наград и расписание",
        },
        blurb: {
          de: "Belohnungstafel und Zeitplan in Bildern",
          en: "Reward chart and schedule in pictures",
          zh: "用图画做的奖励表和时间表",
          hi: "तस्वीरों में इनाम चार्ट और समय-सारणी",
          es: "Premios y horario en imágenes",
          ar: "لوحة المكافآت والجدول الزمني بالصور",
          ru: "Таблица наград и расписание в картинках",
        },
      },
    ],
  },
  {
    // „Tap Magic“ (user request, 24 November 2026): a toy for banging on keys, mouse or screen, in no book – it stands
    // as its poster (`toy`) first on the picture books' board, at its left (at its right end the trophy sign hung until
    // 22 December 2026 and hid it).
    id: "drauflos",
    emoji: "🎹",
    title: TAP_AWAY_TITLE,
    blurb: TAP_AWAY_BLURB,
    toy: "poster",
    games: [{ href: "/drauflos/", emoji: "🎹", title: TAP_AWAY_TITLE, blurb: TAP_AWAY_BLURB }],
  },
  {
    id: "lebendige-welten",
    emoji: "🖼️",
    title: { de: "Lebendige Welten", ru: "Живые миры", en: "Living Worlds", zh: "生动的世界", hi: "जीवंत दुनिया", es: "Mundos vivos", ar: "عوالم حيّة" },
    blurb: {
      de: "Bilder und Geschichten, die antworten",
      en: "Pictures and stories that answer back",
      zh: "会回应的图画和故事",
      hi: "जवाब देने वाली तस्वीरें और कहानियाँ",
      es: "Imágenes e historias que responden",
      ar: "صور وقصص تتجاوب",
      ru: "Картинки и истории, которые отвечают",
    },
    games: [
      {
        href: "/bilder/",
        emoji: "🖼️",
        title: { de: "Lebendige Bilder", ru: "Живые картинки", en: "Living Pictures", zh: "会动的图画", hi: "जीवंत तस्वीरें", es: "Imágenes vivas", ar: "صور حيّة" },
        blurb: {
          de: "Wimmelbilder zum Antippen",
          en: "Busy pictures to tap",
          zh: "可以点的热闹大图",
          hi: "छूने के लिए भरी-पूरी तस्वीरें",
          es: "Láminas llenas de cosas para tocar",
          ar: "صور مليئة بالأشياء للّمس",
          ru: "Картинки, где можно нажимать на всё",
        },
      },
      {
        href: "/kettenreaktion/",
        emoji: "🎳",
        title: {
          de: "Kettenreaktion",
          ru: "Цепная реакция",
          en: "Chain Reaction",
          zh: "连锁反应",
          hi: "चेन रिएक्शन",
          es: "Reacción en cadena",
          ar: "تفاعل متسلسل",
        },
        blurb: {
          de: "Eine Kugel stößt Maschinen an",
          en: "A marble sets machines going",
          zh: "一颗小球启动机器",
          hi: "एक गेंद मशीनें चलाती है",
          es: "Una canica pone en marcha máquinas",
          ar: "كرة صغيرة تُشغّل الآلات",
          ru: "Шарик запускает машины",
        },
      },
      {
        href: "/kleine-abenteuer/",
        emoji: "🧭",
        title: {
          de: "Kleine Abenteuer",
          ru: "Маленькие приключения",
          en: "Little Adventures",
          zh: "小小冒险",
          hi: "छोटे-छोटे रोमांच",
          es: "Pequeñas aventuras",
          ar: "مغامرات صغيرة",
        },
        blurb: {
          de: "Aufzug fahren, Wege gehen, sammeln",
          en: "Elevator rides, trails, things to collect",
          zh: "坐电梯、走小路、收集东西",
          hi: "लिफ़्ट, रास्ते और चीज़ें जमा करना",
          es: "Ascensor, caminos y cosas que recoger",
          ar: "ركوب المصعد والمشي وجمع الأشياء",
          ru: "Лифт, прогулки, собирать вещи",
        },
      },
      {
        href: "/abenteuer/",
        emoji: "🏝️",
        title: {
          de: "Bewegungsabenteuer",
          ru: "Приключения в движении",
          en: "Move-Along Adventures",
          zh: "动起来大冒险",
          hi: "हिलो-डुलो रोमांच",
          es: "Aventuras en movimiento",
          ar: "مغامرات الحركة",
        },
        blurb: {
          de: "Hüpfen, strecken, ducken – mitmachen",
          en: "Hop, stretch, duck – join in",
          zh: "跳一跳、伸一伸、蹲一蹲——一起动",
          hi: "कूदना, खिंचना, झुकना – साथ में",
          es: "Saltar, estirarse, agacharse: ¡a moverse!",
          ar: "قفز وتمدّد وانحناء – معًا",
          ru: "Прыгать, тянуться, пригибаться – вместе",
        },
      },
    ],
  },
  {
    // A book of its own (user decision, November 2026): everyday scenes by feeling first (user wish, November 2026),
    // then how the child feels and how strong, and what it needs now (user feedback, November 2026: needs are a game
    // of their own; copying faces was removed).
    id: "gefuehle",
    emoji: "🐻",
    title: BOOK_TITLE,
    blurb: BOOK_BLURB,
    // The read-aloud stories stood in this book until 8 December 2026; their own book is one tap away from here.
    seeAlso: ["/alltagsgeschichten/"],
    games: [
      // „Du wählst“ (user request, 8 December 2026): one line for the three games where the child picks an answer – how
      // to act, what happened, how it feels –, its start screen a card for each (src/games/choose). The three stay games
      // of their own (addresses, search texts, trophies) under it (`under`).
      { href: "/du-waehlst/", emoji: "👉", title: CHOOSE_TITLE, blurb: CHOOSE_BLURB },
      { href: "/gefuehle/", emoji: "🐻", title: ALLTAG_TITLE, blurb: ALLTAG_BLURB, under: "/du-waehlst/" },
      // „Wie geht's dir?“ holds both: its start screen offers „Was brauche ich?“ as its second card.
      { href: "/wie-gehts-dir/", emoji: "😊", title: MOOD_TITLE, blurb: MOOD_BLURB, under: "/du-waehlst/" },
      { href: "/was-ist-passiert/", emoji: "❓", title: CAUSE_TITLE, blurb: CAUSE_BLURB, under: "/du-waehlst/" },
      // Cards, posters and colouring pages to print (P-02 to P-17, 7 December 2026, src/games/printables); a sheet whose
      // pictures still wait in the queue is left out of the built site.
      { href: "/zum-ausdrucken/", emoji: "🖨️", title: PRINTABLES_TITLE, blurb: PRINTABLES_BLURB },
      // The encouraging sentences as a song or a poster to print (P-01, 7 December 2026, src/games/encourage): no line of
      // their own in the book since 8 December 2026 (user request) – two cards at the top of „Sprüche & Karten“ open
      // them (`under`).
      { href: "/mutmach-saetze/", emoji: "💛", title: ENCOURAGE_TITLE, blurb: ENCOURAGE_BLURB, under: "/zum-ausdrucken/" },
    ],
  },
  {
    id: "zuordnen",
    emoji: "🧩",
    title: { de: "Zuordnen", ru: "Найди пару", en: "Matching", zh: "配一配", hi: "जोड़ी मिलाओ", es: "Emparejar", ar: "المطابقة" },
    blurb: {
      de: "Was gehört zusammen?",
      en: "What goes together?",
      zh: "什么和什么是一对？",
      hi: "क्या किसके साथ जाता है?",
      es: "¿Qué va con qué?",
      ar: "ما الذي يتناسب معًا؟",
      ru: "Что к чему подходит?",
    },
    games: [
      {
        href: "/tiere/",
        emoji: "🐰",
        title: {
          de: "Was gehört zum Tier?",
          ru: "Что нужно зверюшке?",
          en: "What Does the Animal Need?",
          zh: "小动物要什么？",
          hi: "जानवर को क्या चाहिए?",
          es: "¿Qué necesita el animal?",
          ar: "ماذا يحتاج الحيوان؟",
        },
        blurb: {
          de: "Verstecke, Futter, Milch, Zuhause, Wachsen",
          en: "Hiding, food, milk, homes, growing up",
          zh: "藏身处、食物、奶、家、长大",
          hi: "छिपने की जगह, खाना, दूध, घर, बड़ा होना",
          es: "Escondites, comida, leche, casas, crecer",
          ar: "مخابئ وطعام وحليب وبيوت ونموّ",
          ru: "Укрытия, корм, молоко, дом, рост",
        },
      },
      {
        href: "/zusammen/",
        emoji: "🔑",
        title: TOGETHER_TITLE,
        blurb: TOGETHER_BLURB,
      },
      {
        href: "/schatten/",
        emoji: "👤",
        title: SHADOWS_TITLE,
        blurb: SHADOWS_BLURB,
      },
      {
        href: "/socken/",
        emoji: "🧦",
        title: {
          de: "Socken-Paare",
          ru: "Пары носочков",
          en: "Sock Pairs",
          zh: "袜子配对",
          hi: "मोज़ों की जोड़ियाँ",
          es: "Pares de calcetines",
          ar: "أزواج الجوارب",
        },
        blurb: {
          de: "Gleiche Socken finden",
          en: "Find matching socks",
          zh: "找一样的袜子",
          hi: "एक जैसे मोज़े ढूँढना",
          es: "Encontrar calcetines iguales",
          ar: "إيجاد الجوارب المتشابهة",
          ru: "Найти одинаковые носки",
        },
      },
    ],
  },
  {
    id: "buchstaben-zahlen",
    emoji: "🔤",
    title: {
      de: "Buchstaben & Zahlen",
      ru: "Буквы и цифры",
      en: "Letters & Numbers",
      zh: "字母和数字",
      hi: "अक्षर और अंक",
      es: "Letras y números",
      ar: "الحروف والأرقام",
    },
    blurb: {
      de: "Tasten drücken, Buchstaben finden",
      en: "Press keys, find letters",
      zh: "按按键，找字母",
      hi: "बटन दबाना, अक्षर ढूँढना",
      es: "Pulsar teclas, encontrar letras",
      ar: "الضغط على الأزرار وإيجاد الحروف",
      ru: "Нажимать клавиши, находить буквы",
    },
    // Its games, each a page of the book's table of contents, never ways to play behind ⚙️ of one game (user
    // feedback, November 2026).
    games: [
      { href: "/buchstaben/", emoji: "⌨️", title: FREE_TITLE, blurb: FREE_BLURB },
      { href: "/zaehlen/", emoji: "🔢", title: COUNT_TITLE, blurb: COUNT_BLURB },
      { href: "/zaehlturm/", emoji: "🧱", title: TOWER_TITLE, blurb: TOWER_BLURB },
      { href: "/mitmachen/", emoji: "🐸", title: MOVE_TITLE, blurb: MOVE_BLURB },
      { href: "/woerter/", emoji: "✍️", title: WORDS_TITLE, blurb: WORDS_BLURB },
      { href: "/gross-klein/", emoji: "👪", title: CASE_TITLE, blurb: CASE_BLURB },
    ],
  },
];

/**
 * A book of one game has no page of its own: it opens straight on its game, a menu with a single card would only be one
 * tap more. Nor has a category whose games stand apart, each a book of its own.
 */
export const hasPage = (category: Category) => !category.apart && listedGames(category).length > 1;

/**
 * A category's games a child finds on the shelf or as lines in its book: all but those still being built
 * (`Game.unfinished`), and but those standing as cards under another game (`Game.under`).
 */
export const listedGames = (category: Category) => bookGames(category).filter((game) => !game.under);

/** The games of other books a category's table of contents points to (`Category.seeAlso`), as long as they are published. */
export const seeAlsoGames = (category: Category): Game[] =>
  (category.seeAlso ?? []).flatMap((href) => CATEGORIES.flatMap((c) => bookGames(c).filter((g) => g.href === href && !g.under)));

/** A category's games that are in its book: its lines, and the games standing as cards under one of them (`Game.under`). */
const bookGames = (category: Category) => category.games.filter((game) => !game.unfinished);

/**
 * The game whose start screen holds the game on this page as a card (`Game.under`), where its way back leads; none for
 * a game with a line of its own.
 */
export function hubOf(pathname: string): Game | undefined {
  const path = withSlash(pathname);
  for (const category of CATEGORIES) {
    const game = category.games.find((g) => g.under && isGamePage(g, path));
    if (game) return category.games.find((g) => g.href === game.under);
  }
}

/**
 * A game's books on the shelf (`Game.volumes`), all but those still being built; none where only one is left, which
 * then stands as the game's own book, untied.
 */
export function shelfVolumes(game: Game): Volume[] | undefined {
  // A calendar is one thing on the shelf, opened at its first volume: no book of its own for each.
  if (game.calendar) return undefined;
  const volumes = game.volumes?.filter((volume) => !volume.unfinished);
  return volumes && volumes.length > 1 ? volumes : undefined;
}

/**
 * The games still being built (`Game.unfinished`), listed on the management page and in no search result – and each
 * volume still being built (`Volume.unfinished`) as one of them, found and left out the same way.
 */
export const UNFINISHED: Game[] = CATEGORIES.flatMap((category) =>
  category.games.flatMap((game) => [
    ...(game.unfinished ? [game] : []),
    ...(game.volumes ?? []).flatMap((v) =>
      v.unfinished ? [{ href: v.href, emoji: v.emoji, title: v.title, blurb: v.unfinished.blurb, unfinished: true as const }] : [],
    ),
  ]),
);

/** Where the category's book on the shelf leads: its page, or its only game; the shelf for one whose games stand apart. */
export const categoryHref = (category: Category) => (category.apart ? "/" : hasPage(category) ? `/spiele/${category.id}/` : listedGames(category)[0].href);

/** A book on the shelf: a category's, or a game's that stands apart (`Category.apart`), standing with its spine out. */
export interface ShelfEntry {
  /** Its `data-book` on the shelf, by which the way back finds its gap. */
  id: string;
  href: string;
  category: Category;
  /** The game, for a game's own book. */
  game?: Game;
}

/** Where a game standing as a calendar opens (`Game.calendar`): its first volume, the Zeitplan's editor for the Belohnungstafel. */
export const calendarHref = (game: Game) => game.volumes?.[0]?.href ?? game.href;

/** The id of a game's own book, or of one of its volumes: its address without slashes. */
export const bookIdOf = (href: string) => href.replaceAll("/", "");

/** The books on the shelf, in order: one per category, or, for a category whose games stand apart, one per game. */
export const SHELF: ShelfEntry[] = CATEGORIES.flatMap((category) =>
  category.apart
    ? listedGames(category).map((game) => ({ id: bookIdOf(game.href), href: game.href, category, game }))
    : [{ id: category.id, href: categoryHref(category), category }],
);

/** Whether a page belongs to the game: its address or one below it. */
const isGamePage = (game: Game, path: string) => [game.href, ...(game.also ?? [])].some((href) => path.startsWith(href));

const withSlash = (pathname: string) => (pathname.endsWith("/") ? pathname : `${pathname}/`);

/** Whether a page belongs to a game still being built (`Game.unfinished`). */
export const isUnfinished = (pathname: string) => UNFINISHED.some((game) => isGamePage(game, withSlash(pathname)));

/** The category page a game page belongs to, for its back link; none for the only game of a category (back to home then). */
export function categoryOf(pathname: string) {
  const path = withSlash(pathname);
  return CATEGORIES.find((c) => hasPage(c) && c.games.some((g) => isGamePage(g, path)));
}

/** The page a category's `index`-th game starts on, as its book's table of contents lists it: the first game on page 1. */
export const gamePage = (index: number) => index + 1;

/**
 * Where a menu is in its book: its category's table of contents on page 0 (unnumbered), each game's
 * start screen on its `gamePage`. None for any other page (the shelf, a game while playing, a scene inside a game).
 */
export function bookPage(pathname: string): { book: string; page: number } | undefined {
  const path = withSlash(pathname);
  for (const c of CATEGORIES.filter(hasPage)) {
    if (path === categoryHref(c)) return { book: c.id, page: 0 };
    const index = listedGames(c).findIndex((g) => g.href === path);
    if (index >= 0) return { book: c.id, page: gamePage(index) };
  }
}

/** How many pages turn going from one menu to another: between two pages of one book as many as lie between them, else one. */
export function pagesBetween(from: string, to: string) {
  const [a, b] = [bookPage(from), bookPage(to)];
  return a && b && a.book === b.book ? Math.max(1, Math.abs(a.page - b.page)) : 1;
}

/**
 * The book on the shelf a page is in: its category's (its page and its games), or a game's own. A game still being
 * built is in none, also inside a book's category: it is reached from the management page and goes back there.
 */
export function shelfEntryOf(pathname: string): ShelfEntry | undefined {
  const path = withSlash(pathname);
  return SHELF.find((entry) =>
    entry.game ? isGamePage(entry.game, path) : path.startsWith(`/spiele/${entry.category.id}/`) || bookGames(entry.category).some((g) => isGamePage(g, path)),
  );
}

/**
 * The category whose world (backdrop and card colours, see Worlds.tsx) a page shows: its own page or one of its
 * games, also for a category without a page of its own. None for the home page.
 */
export function worldOf(pathname: string) {
  const path = withSlash(pathname);
  return CATEGORIES.find((c) => path.startsWith(`/spiele/${c.id}/`) || c.games.some((g) => isGamePage(g, path)));
}
