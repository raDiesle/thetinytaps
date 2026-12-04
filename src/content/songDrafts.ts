// Drafts of songs for the timer, to be made on suno.com: their words, the copy-paste texts for each Suno field and how
// they fit the timer's lengths. Shown on the hidden page /management/lieder/, where the user reads them in peace and
// picks one before a session makes it with /musik-erzeugen (user request, 26 November 2026). Nothing here plays in the
// app yet: once a song is chosen and made, its words go into the game in every app language like any other text.

/**
 * A language a song is written in: English first, German, and the other app languages once a version is made in them
 * (sung, not translated word for word: the Tidy-Up Song's five minutes in all seven, 3 December 2026).
 */
export type DraftLanguage = "en" | "de" | "zh" | "hi" | "es" | "ar" | "ru";

/** The languages of the drafts, in the order the page shows them; `sungIn` ends Suno's „Style of Music“. */
export const DRAFT_LANGUAGES: { id: DraftLanguage; label: string; sungIn: string }[] = [
  { id: "en", label: "English", sungIn: "sung in English" },
  { id: "de", label: "Deutsch", sungIn: "sung in German" },
  { id: "zh", label: "中文", sungIn: "sung in Mandarin Chinese" },
  { id: "hi", label: "हिन्दी", sungIn: "sung in Hindi" },
  { id: "es", label: "Español", sungIn: "sung in Spanish" },
  { id: "ar", label: "العربية", sungIn: "sung in Arabic" },
  { id: "ru", label: "Русский", sungIn: "sung in Russian" },
];

/** The languages a version's words are written in, in the page's order. */
export const languagesOf = (version: SongVersion) => DRAFT_LANGUAGES.filter((language) => version.words[language.id] !== undefined);

/**
 * The words of one version of a song in one language, built as the timer needs them: a start sung first, then one
 * block of about a minute per minute of the run – a chorus singing the minutes left, a verse, an instrumental break
 * while hands are busy – then a count from five to one and the end.
 */
export interface SongWords {
  /** Sung once at the very start. */
  start: string[];
  /** The chorus of a block, with the minutes left put in. */
  chorus: (left: string) => string[];
  /** The minutes left at the start of each block, counting down to one, as sung. */
  left: string[];
  /** One verse per block, as many as `left` has minutes. */
  verses: string[][];
  /** The count before the end, sung over the last bars. */
  countdown: string;
  /** Sung as the time is up, then the final chord. */
  end: string[];
  /**
   * The whole chorus is sung again after each verse, in place of its last two lines, where Suno drops the breaks in
   * this language: the first ten-minute takes in Chinese, Arabic and Russian went straight from one block into the
   * next, so their blocks lasted 47–49 s and the outro came at 8:33–9:00 (4 December 2026).
   */
  chorusAgain?: true;
}

/**
 * One version of a song: its length, its tempo, the texts for Suno's „Style of Music“ and „Exclude Styles“, and its
 * words. Each version is made on Suno as a song of its own.
 */
export interface SongVersion {
  id: string;
  /** How long the timer runs with it, and how many one-minute blocks its words have. */
  minutes: number;
  /** „schnell“ or „ruhig“, as the page names it. */
  label: string;
  bpm: number;
  /** „Style of Music“ without its language; the page adds „sung in …“. */
  style: string;
  exclude: string;
  /** Suno's „Title“ field per language. */
  names: Record<DraftLanguage, string>;
  /** Its words: English and German always, the other languages once the version is made in them. */
  words: Record<"en" | "de", SongWords> & Partial<Record<DraftLanguage, SongWords>>;
}

/** A song drafted for the timer, in one version per length it runs. */
export interface SongDraft {
  id: string;
  emoji: string;
  /** Its name on the page. */
  title: string;
  /** The ideas it belongs to, e.g. "H-119". */
  ideas: string[];
  /** What it is and for which timer, for the user reading it. */
  about: string;
  /** Its name per language, the same for every version. */
  names: Record<DraftLanguage, string>;
  /**
   * Who sings it, in every version and language: Suno's Vocal Gender (More Options; `vocal_gender` through the MCP),
   * never left to Suno. A woman's voice sings in the children's own range (user decision, 30 November 2026, study
   * `singstimme-kinderlieder`).
   */
  voice: "female" | "male";
  versions: SongVersion[];
}

/** The lines of a section of the guide on the page. */
export interface GuideSection {
  id: string;
  title: string;
  points: string[];
}

/** The minutes left as sung, from ten down to one; a version of five minutes takes the last five. */
const EN_LEFT = [
  "Ten more minutes",
  "Nine more minutes",
  "Eight more minutes",
  "Seven more minutes",
  "Six more minutes",
  "Five more minutes",
  "Four more minutes",
  "Three more minutes",
  "Two more minutes",
  "One more minute",
];
const DE_LEFT = [
  "Noch zehn Minuten",
  "Noch neun Minuten",
  "Noch acht Minuten",
  "Noch sieben Minuten",
  "Noch sechs Minuten",
  "Noch fünf Minuten",
  "Noch vier Minuten",
  "Noch drei Minuten",
  "Noch zwei Minuten",
  "Noch eine Minute",
];

/**
 * The drafts: one tidying song, „Aufräumzeit“, in two versions (user decision, 29 November 2026: „nur ein Aufräumlied,
 * das 5 oder 10 Minuten geht – das 5-Minuten soll schnell sein, das 10-Minuten ruhiger“). Both share their start, the
 * first lines of their chorus and their end, so a child knows it as one song. Tidying songs stay general (user feedback,
 * 26 November 2026): nobody knows what lies in a child's room, so they sing of „things“, „everything“ and its place,
 * never of blocks, cars or teddies (`songDrafts.test.ts`).
 */
export const SONG_DRAFTS: SongDraft[] = [
  {
    id: "aufraeumzeit",
    emoji: "🧺",
    title: "Aufräumlied „Aufräumzeit“",
    ideas: ["H-119", "H-135"],
    about:
      "Das eine Aufräumlied des Timers, in zwei Fassungen: 5 Minuten schnell – das Kind räumt um die Wette mit dem Lied („Wir sind schneller!“), ohne dass jemand schimpft oder drängt – und 10 Minuten ruhig, Stück für Stück, mit einmal tief Atmen in der Mitte. Anfang, Refrain-Anfang und Schluss sind in beiden gleich, damit es ein Lied bleibt. Es singt von Sachen und ihrem Platz, nie von bestimmten Spielsachen, und folgt dem Aufräumen: umschauen, tragen, in Ecken gucken, der Boden kommt hervor, fast geschafft, fünf bis eins, geschafft.",
    names: { en: "Tidy-Up Time", de: "Aufräumzeit", zh: "收拾时间", hi: "सफ़ाई का समय", es: "¡A recoger!", ar: "وقت الترتيب", ru: "Время уборки" },
    voice: "female",
    versions: [
      {
        id: "5-minuten",
        minutes: 5,
        label: "schnell",
        bpm: 128,
        style:
          "upbeat children's sing-along, 128 BPM, steady driving beat, C major, one warm natural adult lead voice in a relaxed middle range, unprocessed, clear diction, like a parent singing with a child, ukulele, glockenspiel, marimba, hand claps, toy piano, bouncy bass, playful like a fun race, clear simple words, every chorus and verse block about one minute, short instrumental breaks, same tempo all the way, ends with a sung count from five to one and a big happy final chord, about 5 minutes",
        exclude: "choir, child vocals, auto-tune, tempo changes",
        names: {
          en: "Tidy-Up Time (5 minutes)",
          de: "Aufräumzeit (5 Minuten)",
          zh: "收拾时间（5分钟）",
          hi: "सफ़ाई का समय (5 मिनट)",
          es: "¡A recoger! (5 minutos)",
          ar: "وقت الترتيب (5 دقائق)",
          ru: "Время уборки (5 минут)",
        },
        words: {
          en: {
            start: ["Tidy-up time! Tidy-up time!", "What's on the floor? Let's see!", "Everything has a place to go –", "ready, steady – go!"],
            chorus: (left) => ["Pick it up and put it back,", "quick little hands, clickety-clack!", `${left} on the clock –`, "we are faster, tick and tock!"],
            left: EN_LEFT.slice(5),
            verses: [
              ["One thing here and one thing there,", "on the rug and by the chair,", "every thing we pick up fast", "finds its home again at last!"],
              [
                "Big things, small things, soft and round,",
                "pick them up from off the ground!",
                "Carry, carry, one, two, three,",
                "look how quick our hands can be!",
              ],
              ["Peek in corners, peek down low,", "under the bed and on tiptoe!", "Is there something left to find?", "Bring it home, don't leave it behind!"],
              ["Look, the floor is peeking through,", "there's more room for me and you!", "Keep on going, hop, hop, hop,", "carry on and never stop!"],
              [
                "Almost there, just a little more,",
                "the very last things from the floor!",
                "Hands are quick and the room is bright,",
                "everything's back where it fits just right!",
              ],
            ],
            countdown: "Five, four, three, two, one –",
            end: ["We did it! We did it! The tidy-up's done!", "Everything's home – and that was fun!"],
          },
          de: {
            start: ["Aufräumzeit! Aufräumzeit!", "Was liegt denn da herum?", "Jedes Ding hat seinen Platz –", "Achtung, fertig – los!"],
            chorus: (left) => ["Heb es auf und räum es ein,", "flinke Hände, groß und klein!", `${left} auf der Uhr –`, "wir sind schneller, schau doch nur!"],
            left: DE_LEFT.slice(5),
            verses: [
              [
                "Eins liegt hier und eins liegt dort,",
                "husch, husch, husch, und schon ist's fort!",
                "Jedes Ding will heim, ganz schnell –",
                "bring es hin, zur rechten Stell'!",
              ],
              ["Große Sachen, kleine Sachen,", "aufheben und weiterlachen!", "Trag es hin, eins, zwei und drei,", "flinke Hände sind dabei!"],
              ["Guck in Ecken, guck ganz tief,", "unters Bett, ob da was schlief!", "Ist da noch was, groß und klein?", "Bring es heim und räum es ein!"],
              ["Guck, der Boden kommt heraus,", "Platz zum Spielen, Platz im Haus!", "Weiter, weiter, hopp, hopp, hopp,", "flitzen, tragen, ohne Stopp!"],
              ["Fast geschafft, nur noch ein Stück,", "die letzten Sachen – zack, zurück!", "Flinke Hände, Zimmer hell,", "alles da, und das ging schnell!"],
            ],
            countdown: "Fünf, vier, drei, zwei, eins –",
            end: ["Geschafft! Geschafft! Wir sind so weit,", "alles daheim – vorbei die Aufräumzeit!"],
          },
          zh: {
            start: ["收拾时间到！收拾时间到！", "地上有什么？看一看！", "每样东西都有家，", "预备——开始啦！"],
            chorus: (left) => ["捡起来，放回家，", "小手快快，嘀嗒嗒！", `${left}啦，`, "我们比钟还快呀！"],
            left: ["还有五分钟", "还有四分钟", "还有三分钟", "还有两分钟", "还有一分钟"],
            verses: [
              ["这里一个，那里一个，", "地毯上，椅子旁，", "每样东西捡起来，", "快快送它回家乡。"],
              ["大的小的，软的圆的，", "从地上捡起来！", "搬呀搬，一二三，", "小手多么快！"],
              ["看看角落，看看下面，", "床底下，踮踮脚！", "还有东西没找到？", "送它回家别忘掉！"],
              ["看，地板露出来，", "你我玩耍有地方！", "跳跳跳，往前走，", "搬呀搬，不停留！"],
              ["差不多啦，再一点，", "最后的东西捡一捡，", "小手快，屋子亮堂堂，", "东西都回原地方！"],
            ],
            countdown: "五，四，三，二，一——",
            end: ["完成啦！完成啦！收拾好啦！", "东西都回家——真好玩呀！"],
          },
          hi: {
            start: ["सफ़ाई का समय! सफ़ाई का समय!", "नीचे क्या पड़ा है? चलो देखें!", "हर चीज़ का अपना ठिकाना –", "एक, दो, तीन – चलो शुरू करें!"],
            chorus: (left) => ["उठाओ और रख दो वहाँ,", "नन्हे हाथ, फटाफट, हाँ!", `घड़ी कहे: ${left} –`, "चलो घड़ी से तेज़ चलें!"],
            left: ["पाँच मिनट बाकी", "चार मिनट बाकी", "तीन मिनट बाकी", "दो मिनट बाकी", "एक मिनट बाकी"],
            verses: [
              ["एक चीज़ यहाँ, एक चीज़ वहाँ,", "दरी पे, कुर्सी के पास जहाँ,", "जो भी चीज़ उठाएँ हम,", "झटपट घर पहुँचाएँ हम!"],
              ["बड़ी चीज़ें, छोटी चीज़ें,", "नरम-नरम और गोल-गोल,", "उठाओ सब, एक, दो, तीन,", "हाथ चलें जैसे मशीन!"],
              ["कोनों में झाँको, नीचे देखो,", "पलंग के नीचे, पंजों पे देखो!", "कुछ रह गया क्या ढूँढने को?", "घर ले चलो, मत छोड़ो उसको!"],
              ["देखो, फ़र्श नज़र आया,", "सबके लिए जगह लाया!", "चलते रहो, कूदो, हॉप, हॉप,", "आगे बढ़ो, नहीं है स्टॉप!"],
              ["बस थोड़ा सा और बचा,", "आख़िरी सामान उठा लो ज़रा,", "हाथ तेज़, कमरा चमकता,", "हर चीज़ का घर अब सजता!"],
            ],
            countdown: "पाँच, चार, तीन, दो, एक –",
            end: ["हो गया! हो गया! सफ़ाई पूरी हो गई!", "हर चीज़ घर पहुँची – कितनी मज़ेदार रही!"],
          },
          es: {
            start: ["¡A recoger! ¡A recoger!", "¿Qué hay por el suelo? ¡A ver!", "Cada cosa tiene su lugar,", "¡a la una, a las dos, a las tres!"],
            chorus: (left) => ["Recoger y a guardar,", "manitas rápidas, ¡zas, zas, zas!", `${left} en el reloj,`, "¡le ganamos al tic-tac!"],
            left: ["Quedan cinco minutos", "Quedan cuatro minutos", "Quedan tres minutos", "Quedan dos minutos", "Queda un minuto"],
            verses: [
              ["Una cosa aquí, otra allá,", "junto a la silla y más allá,", "cada cosa que encontramos", "a su casa la llevamos."],
              ["Cosas grandes, cosas chiquitas,", "cosas blandas y redonditas,", "llevamos una, dos y tres,", "¡mira qué rápido es!"],
              ["Busca en rincones, busca abajo,", "bajo la cama, paso a paso.", "¿Queda algo por encontrar?", "¡Llévalo a su lugar!"],
              ["Mira, el suelo ya se ve,", "hay más sitio, ¡olé, olé!", "Hop, hop, hop, sin parar,", "¡seguimos a guardar!"],
              ["Ya casi, casi, un poco más,", "lo último del suelo, ¡zas!", "Cada cosa en su lugar,", "¡qué bonito va a quedar!"],
            ],
            countdown: "Cinco, cuatro, tres, dos, uno…",
            end: ["¡Lo logramos, lo logramos, todo está en su lugar!", "Todo en casa – ¡qué bonito fue recoger!"],
          },
          ar: {
            start: ["وقت الترتيب! وقت الترتيب!", "ماذا على الأرض؟ هيّا نرى!", "لكلِّ شيءٍ مكانٌ قريب،", "واحد، اثنان، ثلاثة – هيّا بنا!"],
            chorus: (left) => ["نرفع الأشياء ونعيدها،", "أيدينا سريعة، تك تك تك!", `${left} في الساعة،`, "نحن أسرع من التك تك!"],
            left: ["بقيت خمس دقائق", "بقيت أربع دقائق", "بقيت ثلاث دقائق", "بقيت دقيقتان", "بقيت دقيقة واحدة"],
            verses: [
              ["شيءٌ هنا وشيءٌ هناك،", "على السجادة وقرب الشبّاك،", "كلُّ شيءٍ نلتقطه سريعًا", "يعود إلى بيته جميعًا!"],
              ["أشياء كبيرة وصغيرة،", "ناعمة ومستديرة،", "هيّا نحمل: واحد، اثنان، ثلاثة،", "أيدينا سريعة ونشيطة!"],
              ["هيّا ننظر في الزوايا،", "تحت السرير وفي الخبايا،", "هل بقي شيءٌ لم نجده؟", "هيّا نعيده إلى بيته!"],
              ["ها هي الأرض تظهر الآن،", "صار لنا واسع المكان،", "هيّا نكمل، هوب هوب هوب،", "نحمل ونمشي بلا تعب!"],
              ["اقتربنا، بقي قليل،", "نرفع آخر شيءٍ جميل،", "الغرفة تلمع والأيدي سريعة،", "كلُّ شيءٍ في مكانه، يا لها من روعة!"],
            ],
            countdown: "خمسة، أربعة، ثلاثة، اثنان، واحد –",
            end: ["نجحنا! نجحنا! انتهى الترتيب!", "كلُّ شيءٍ في بيته – يا له من وقتٍ عجيب!"],
          },
          ru: {
            start: ["Убираем! Убираем!", "Что на полу? Поглядим!", "Всем вещам – своё местечко,", "раз, два, три – бежим!"],
            chorus: (left) => ["Подними и положи,", "ручки, ручки, поспеши!", `${left} на часах –`, "мы быстрей, чем тик-так!"],
            left: ["Ещё пять минут", "Ещё четыре минуты", "Ещё три минуты", "Ещё две минуты", "Ещё одна минута"],
            verses: [
              ["Здесь одна и там одна,", "у ковра и у окна,", "каждую мы поднимаем", "и домой их провожаем!"],
              ["Что большое, что малое,", "мягкое и круглое –", "раз, два, три – несём, несём,", "всё на место отнесём!"],
              ["Заглянем в каждый уголок,", "под кровать и на порог!", "Что ещё осталось там?", "Отнесём по местам!"],
              ["Пол уже видать, гляди,", "места больше впереди!", "Прыг да скок, не стоим,", "дальше, дальше мы спешим!"],
              ["Почти всё, ещё чуть-чуть,", "с пола последнее – и в путь!", "Ручки быстрые, светло,", "всё на месте, как должно!"],
            ],
            countdown: "Пять, четыре, три, два, один –",
            end: ["Получилось! Получилось! Всё на месте у нас!", "Всё вернулось домой – как весело сейчас!"],
          },
        },
      },
      {
        id: "10-minuten",
        minutes: 10,
        label: "ruhig",
        bpm: 96,
        style:
          "gentle children's song, 96 BPM, calm steady pulse, F major, one soft warm natural adult lead voice in a relaxed middle range, unprocessed, clear diction, like a parent singing with a child, fingerpicked acoustic guitar, marimba, soft glockenspiel, light shaker, cozy and reassuring, clear simple words, every chorus and verse block about one minute, short instrumental breaks, same tempo all the way, ends with a soft count from five to one and a warm final chord, about 10 minutes",
        exclude: "choir, child vocals, auto-tune, tempo changes",
        names: {
          en: "Tidy-Up Time (10 minutes)",
          de: "Aufräumzeit (10 Minuten)",
          zh: "收拾时间（10分钟）",
          hi: "सफ़ाई का समय (10 मिनट)",
          es: "¡A recoger! (10 minutos)",
          ar: "وقت الترتيب (10 دقائق)",
          ru: "Время уборки (10 минут)",
        },
        words: {
          en: {
            start: ["Tidy-up time, it's tidy-up time,", "what's on the floor? Let's see.", "Everything has a place to go –", "come and tidy up with me."],
            chorus: (left) => [
              "Pick it up and put it back,",
              "gentle hands, tick-tack, tick-tack.",
              `${left}, nice and slow,`,
              "thing by thing, and home they go.",
            ],
            left: EN_LEFT,
            verses: [
              ["Look around and see it all,", "things so big and things so small.", "We don't hurry, we don't race,", "every thing goes to its place."],
              ["Big things first – let's lift and bring,", "I can help with a heavy thing.", "Hand in hand and side by side,", "two of us, and in they glide."],
              ["Little things, so very small,", "let's go gather one and all.", "One and two and three and four –", "come on home, there's room for more."],
              [
                "Where does this live? Where does that?",
                "Do you know? Let's take it back.",
                "Things that match go side by side,",
                "home again, with room inside.",
              ],
              [
                "Something's hiding, way down low –",
                "under the bed? I think I know!",
                "Gently find it, bring it out,",
                "take it home – that's what it's about.",
              ],
              [
                "Halfway there, let's stop and see,",
                "breathe in deep, one, two, three.",
                "Breathe out slow and stretch up high,",
                "reach your fingers to the sky.",
              ],
              ["See the floor come peeking through,", "room for me and room for you.", "Room to sit and room to spin,", "room for all the fun we're in."],
              ["Put it down and pat, pat, pat,", "nice and neat, and that is that.", "Bend and lift and carry slow,", "every thing knows where to go."],
              ["Nearly finished, look and see", "how tidy all our things can be.", "Just a few are left down there,", "soon the floor is clean and bare."],
              [
                "One last thing is left right here,",
                "bring it home – thank you, my dear!",
                "So much room, the floor is clear –",
                "listen, the end of the song is near.",
              ],
            ],
            countdown: "Five, four, three, two, one.",
            end: ["We did it, we did it, the tidy-up's done,", "everything's home – and that was fun."],
          },
          de: {
            start: ["Aufräumzeit, nun ist's so weit,", "was liegt denn da herum?", "Jedes Ding hat seinen Platz –", "komm, wir schau'n uns um."],
            chorus: (left) => [
              "Heb es auf und räum es ein,",
              "Stück für Stück, mal groß, mal klein.",
              `${left}, ganz in Ruh',`,
              "Ding für Ding, nur ich und du.",
            ],
            left: DE_LEFT,
            verses: [
              ["Schau dich um, was liegt denn da?", "Dinge fern und Dinge nah.", "Ohne Eile, ohne Hast –", "jedes Ding hat seinen Platz."],
              ["Fangen wir mit Großem an,", "alles, was man tragen kann.", "Ist es schwer? Ich helfe mit,", "Hand in Hand und Schritt für Schritt."],
              ["Jetzt die Kleinen, klitzeklein,", "sammeln wir ganz sachte ein.", "Eins und zwei und drei und vier –", "kommt nach Hause, kommt mit mir!"],
              ["Wo wohnt dies? Und wo wohnt das?", "Weißt du's noch? Das macht uns Spaß!", "Was zusammengehört, kommt hin", "an den Platz, da wohnt es drin."],
              ["Hat sich da was gut versteckt?", "Unterm Bett – ich hab's entdeckt!", "Hol es sacht hervor ans Licht,", "bring es heim, vergiss es nicht."],
              ["Halb geschafft! Wir halten an,", "atmen tief, so tief man kann.", "Atme ein – und atme aus,", "streck dich hoch bis übers Haus!"],
              ["Sieh, der Boden kommt heraus,", "Stück für Stück sieht's freier aus.", "Platz zum Sitzen und zum Drehn,", "Platz zum Spielen – wunderschön!"],
              ["Leg es hin und streich es glatt,", "bis jed's Ding sein Plätzchen hat.", "Bücken, heben, tragen, gehn –", "alles ordentlich, wie schön!"],
              ["Fast geschafft, ein letztes Stück,", "schau dich um und schau zurück:", "Nur noch wenig, schau mal her,", "bald ist auch der Boden leer."],
              ["Noch ein Ding, das letzte hier,", "bring es hin – ich danke dir!", "Platz im Zimmer, Boden frei –", "hör, gleich ist das Lied vorbei."],
            ],
            countdown: "Fünf, vier, drei, zwei, eins.",
            end: ["Geschafft, geschafft, wir sind so weit,", "alles daheim – vorbei die Aufräumzeit."],
          },
          zh: {
            start: ["收拾时间到，慢慢来，", "地上有什么？看一看！", "每样东西都有家，", "我们一起来收拾。"],
            chorusAgain: true,
            chorus: (left) => ["捡起来，放回家，", "小手轻轻，慢慢拿。", `${left}，不着急，`, "一件一件送回家。"],
            left: ["还有十分钟", "还有九分钟", "还有八分钟", "还有七分钟", "还有六分钟", "还有五分钟", "还有四分钟", "还有三分钟", "还有两分钟", "还有一分钟"],
            verses: [
              ["我们四处看一看，", "大的小的都看见。", "不着急呀不着忙，", "每样都有好地方。"],
              ["先把大的搬一搬，", "很重的话我来帮。", "手拉着手肩并肩，", "两个一起慢慢搬。"],
              ["再找小的捡一捡，", "一个一个拿手里。", "一个两个三四个，", "回到家里在一起。"],
              ["这个住在哪里呀？", "那个家又在哪里？", "一样的呀放一起，", "排排站好回家去。"],
              ["有个东西藏起来，", "床底下？我知道啦！", "轻轻把它找出来，", "送它回家笑哈哈。"],
              ["做了一半停一停，", "深深吸气，一二三。", "慢慢呼气伸伸腰，", "小手举高碰蓝天。"],
              ["看呀地板露出来，", "你有地方我也有。", "可以坐呀可以转，", "一起玩耍多自在。"],
              ["放下来呀拍一拍，", "整整齐齐摆得好。", "弯弯腰呀慢慢搬，", "东西回家都知道。"],
              ["快完成啦瞧一瞧，", "整整齐齐真好看。", "地上只剩一点点，", "地板很快就空啦。"],
              ["最后一样在这里，", "送它回家，谢谢你！", "屋子宽宽地板空，", "听，歌儿快要唱完啦。"],
            ],
            countdown: "五，四，三，二，一。",
            end: ["完成啦！完成啦！收拾好啦！", "东西都回家——真好玩呀！"],
          },
          hi: {
            start: ["सफ़ाई का समय, धीरे-धीरे,", "नीचे क्या पड़ा है? चलो देखें!", "हर चीज़ का अपना ठिकाना –", "आओ, मिलकर सफ़ाई करें।"],
            chorus: (left) => ["उठाओ और रख दो वहाँ,", "धीरे-धीरे, प्यार से, हाँ।", `${left}, धीरे चलें,`, "एक-एक चीज़ घर ले चलें।"],
            left: [
              "दस मिनट बाकी",
              "नौ मिनट बाकी",
              "आठ मिनट बाकी",
              "सात मिनट बाकी",
              "छह मिनट बाकी",
              "पाँच मिनट बाकी",
              "चार मिनट बाकी",
              "तीन मिनट बाकी",
              "दो मिनट बाकी",
              "एक मिनट बाकी",
            ],
            verses: [
              ["चारों ओर ज़रा देखो,", "बड़ी-छोटी चीज़ें देखो।", "न जल्दी है, न भागना,", "हर चीज़ को घर पहुँचाना।"],
              ["पहले बड़ी चीज़ें उठाएँ,", "भारी हो तो मिलकर लाएँ।", "हाथ में हाथ, साथ-साथ,", "दोनों के हैं चार हाथ।"],
              ["अब छोटी चीज़ें प्यारी,", "चुन लें चलो सारी-सारी।", "एक, दो, तीन और चार –", "घर चलो, है जगह तैयार।"],
              ["ये कहाँ रहती है? वो कहाँ?", "याद है? चलो रखें वहाँ।", "जो चीज़ें हैं एक जैसी,", "साथ रखें, जोड़ी कैसी!"],
              ["कुछ छुपा है, कहाँ, कहाँ?", "पलंग के नीचे – मिला यहाँ!", "धीरे से उसे निकालो,", "घर पहुँचाओ, मुस्कुरा लो।"],
              ["आधा हो गया, थोड़ा रुकें,", "साँस भरें – एक, दो, तीन।", "साँस छोड़ें, ऊपर तक,", "हाथ उठाएँ आसमान तक।"],
              ["देखो, फ़र्श नज़र आया,", "सबके लिए जगह लाया।", "बैठने को, घूमने को,", "खेलने को, झूमने को।"],
              ["धीरे रख दो, थप-थप-थप,", "साफ़-सुथरा, सुंदर सब।", "झुको, उठाओ, ले जाओ,", "हर चीज़ को घर पहुँचाओ।"],
              ["लगभग पूरा, ज़रा देखो,", "कितना सुंदर सब, देखो!", "नीचे बस कुछ चीज़ें बचीं,", "फ़र्श अब खाली होगा अभी।"],
              ["एक आख़िरी चीज़ यहाँ,", "घर भेजो – शुक्रिया, हाँ!", "फ़र्श साफ़, जगह है ढेरों,", "सुनो, गीत पूरा होने को।"],
            ],
            countdown: "पाँच, चार, तीन, दो, एक।",
            end: ["हो गया! हो गया! सफ़ाई पूरी हो गई!", "हर चीज़ घर पहुँची – कितनी मज़ेदार रही!"],
          },
          es: {
            start: ["A recoger, despacito,", "¿qué hay por el suelo? A ver.", "Cada cosa tiene su lugar,", "ven, vamos a recoger."],
            chorus: (left) => ["Recoger y a guardar,", "manos suaves, tic, tac, tac.", `${left}, sin correr,`, "cosa a cosa, a su lugar."],
            left: [
              "Quedan diez minutos",
              "Quedan nueve minutos",
              "Quedan ocho minutos",
              "Quedan siete minutos",
              "Quedan seis minutos",
              "Quedan cinco minutos",
              "Quedan cuatro minutos",
              "Quedan tres minutos",
              "Quedan dos minutos",
              "Queda un minuto",
            ],
            verses: [
              ["Miramos alrededor,", "lo grande y lo pequeñito.", "Sin prisa y sin carrera,", "cada cosa a su sitio."],
              ["Primero lo más grande,", "si pesa, te ayudo yo.", "Mano a mano, lado a lado,", "entre los dos, ¡ya entró!"],
              ["Ahora lo chiquitito,", "lo juntamos despacito.", "Uno, dos, tres y cuatro,", "cada cual a su sitio."],
              ["¿Dónde vive esto? ¿Y aquello?", "¿Lo sabes? Vamos allá.", "Lo que va junto, juntito,", "en su casa ya está."],
              ["Algo se escondió allá abajo,", "¿bajo la cama? ¡Ya sé!", "Lo sacamos despacito,", "y a su casa, ¡olé, olé!"],
              ["Ya vamos por la mitad,", "respira hondo: uno, dos, tres.", "Suelta el aire despacito,", "estírate hasta el cielo, ¿ves?"],
              ["Mira, el suelo ya se asoma,", "sitio para ti y para mí.", "Sitio para sentarse y girar,", "sitio para jugar aquí."],
              ["Lo dejamos, pam, pam, pam,", "bien ordenado, ¡y ya está!", "Agacharse, levantar,", "cada cosa sabe adónde va."],
              ["Casi, casi terminamos,", "mira qué ordenado está.", "Quedan pocas por el suelo,", "pronto libre quedará."],
              ["Queda una, la última aquí,", "llévala a casa, ¡gracias a ti!", "Cuánto sitio, qué lugar –", "escucha, ya va a acabar."],
            ],
            countdown: "Cinco, cuatro, tres, dos, uno.",
            end: ["¡Lo logramos, lo logramos, todo está en su lugar!", "Todo en casa – ¡qué bonito fue recoger!"],
          },
          ar: {
            start: ["وقت الترتيب، على مهل،", "ماذا على الأرض؟ هيّا نرى!", "لكلِّ شيءٍ مكانٌ قريب،", "هيّا نرتّب معًا."],
            chorusAgain: true,
            chorus: (left) => ["نرفع الأشياء ونعيدها،", "بهدوءٍ ولطف، تك تك تك.", `${left}، على مهل،`, "شيئًا فشيئًا نعيدها."],
            left: [
              "بقيت عشر دقائق",
              "بقيت تسع دقائق",
              "بقيت ثماني دقائق",
              "بقيت سبع دقائق",
              "بقيت ست دقائق",
              "بقيت خمس دقائق",
              "بقيت أربع دقائق",
              "بقيت ثلاث دقائق",
              "بقيت دقيقتان",
              "بقيت دقيقة واحدة",
            ],
            verses: [
              ["هيّا ننظر حولنا،", "ماذا هنا وماذا هناك؟", "بلا عجلةٍ ولا سباق،", "كلُّ شيءٍ إلى مكانه هناك."],
              ["نبدأ بالكبير أوّلًا،", "ثقيل؟ نحمله معًا.", "يدًا بيدٍ، جنبًا لجنب،", "اثنان نحن، وها قد رجعا."],
              ["والآن الأشياء الصغيرة،", "نجمعها واحدةً واحدة،", "واحد، اثنان، ثلاثة، أربعة،", "إلى البيت، فالمكان واسع."],
              ["أين يسكن هذا؟ وذاك؟", "هل نذكر؟ هيّا نعيده هناك.", "ما يتشابه نضعه معًا،", "جنبًا إلى جنب، ما أحلى ذاك!"],
              ["شيءٌ مختبئ في الأسفل،", "تحت السرير؟ نعم، نعرفه!", "نخرجه بلطفٍ وهدوء،", "ونعيده إلى بيته."],
              ["وصلنا إلى النصف، نتوقّف،", "نتنفّس بعمق: واحد، اثنان، ثلاثة.", "نُخرج الهواء ببطءٍ ونتمدّد،", "نمدّ أيدينا إلى السماء."],
              ["ها هي الأرض تظهر،", "مكانٌ لنا جميعًا،", "مكانٌ للجلوس والدوران،", "مكانٌ للّعب بديعًا."],
              ["نضعه ونربّت: طب، طب، طب،", "مرتّبٌ وجميل، وهكذا انتهى.", "ننحني، نرفع، ونحمل ببطء،", "كلُّ شيءٍ يعرف طريقه."],
              ["اقتربنا، هيّا ننظر،", "كم صارت أشياؤنا مرتّبة!", "بقي القليل على الأرض،", "وقريبًا تصير نظيفة."],
              ["آخر شيءٍ بقي هنا،", "نعيده إلى بيته – شكرًا جزيلًا!", "الغرفة واسعة والأرض فارغة،", "هيّا نسمع: الأغنية قاربت أن تنتهي."],
            ],
            countdown: "خمسة، أربعة، ثلاثة، اثنان، واحد.",
            end: ["نجحنا! نجحنا! انتهى الترتيب!", "كلُّ شيءٍ في بيته – يا له من وقتٍ عجيب!"],
          },
          ru: {
            start: ["Убираем, не спеша,", "Что на полу? Поглядим!", "Всем вещам – своё местечко,", "вместе все их разместим."],
            chorusAgain: true,
            chorus: (left) => ["Подними и положи,", "тихо, бережно, не спеши.", `${left} у нас,`, "вещи по местам сейчас."],
            left: [
              "Ещё десять минут",
              "Ещё девять минут",
              "Ещё восемь минут",
              "Ещё семь минут",
              "Ещё шесть минут",
              "Ещё пять минут",
              "Ещё четыре минуты",
              "Ещё три минуты",
              "Ещё две минуты",
              "Ещё одна минута",
            ],
            verses: [
              ["Посмотри вокруг себя:", "вещи там и вещи тут.", "Не торопимся, друзья,", "все свои места найдут."],
              ["Что большое – понесём,", "тяжело? Возьмём вдвоём!", "За руку, за шагом шаг,", "вот и место – вот так, так."],
              ["А теперь – что поменьше,", "соберём по одному.", "Раз, и два, и три, четыре –", "всем местечко есть в дому."],
              ["Где живёт вот это? Где?", "Помнишь? Ну-ка, отнеси!", "Что похоже – рядом ставим,", "вот и место, погляди!"],
              ["Что-то спряталось внизу –", "под кроватью? Вижу я!", "Осторожно достаём", "и домой несём, друзья."],
              ["Половина! Отдохнём,", "вдох поглубже: раз, два, три.", "Выдох – тянемся наверх,", "ручки к небу, посмотри!"],
              ["Видишь, пол уже видать,", "места много – красота!", "Можно сесть и покружиться,", "поиграть – вот это да!"],
              ["Положи и хлоп-хлоп-хлоп,", "аккуратно – вот и всё.", "Наклонись, возьми, неси,", "всё на место, хорошо."],
              ["Почти всё – ну, погляди,", "как красиво стало тут!", "На полу совсем чуть-чуть,", "скоро вещи все уйдут."],
              ["Вот последняя – одна,", "отнеси – тебе спасибо!", "Пол свободен, всё красиво –", "слышишь, песенка кончается."],
            ],
            countdown: "Пять, четыре, три, два, один.",
            end: ["Получилось! Получилось! Всё на месте у нас!", "Всё вернулось домой – как весело сейчас!"],
          },
        },
      },
    ],
  },
];

/** Bars a chorus or a verse of four lines takes, as Suno sings them (measured on the first takes, 30 November 2026). */
const SUNG_BARS = 8;

/** The longest instrumental break Suno keeps: asked for 16 bars, as one tag or as two of 8, it played about 8. */
const KEPT_BREAK_BARS = 8;

/** Bars the chorus's last two lines take, sung again after the verse where a minute is a little longer than chorus and verse. */
const TAIL_BARS = 4;

/**
 * How a block fills one minute at `bpm` in 4/4: a chorus, a verse, then what the minute still holds – the whole chorus
 * again where that is more than a break Suno keeps, its last two lines where it is more than a short break – and an
 * instrumental break of what is left. At 128 BPM (32 bars a minute) that is chorus, verse, chorus and 8 bars; at 96 BPM
 * (24 bars) chorus, verse, the chorus's last two lines and 4 bars. A longer break is never asked for: the German five
 * minutes' first takes, with 8 and then 16 bars asked, sang every word but played each break as about 8 bars, so their
 * blocks lasted 43–51 s and „Geschafft!“ came at 3:36 and 4:15 (30 November 2026); the German ten minutes, asked for
 * chorus, verse and 8 bars, played every break after the first as about 4, so its blocks lasted 49.5 s and „Geschafft!“
 * came at 8:48 (4 December 2026).
 */
export function blockPlan(bpm: number): { chorusAgain: boolean; tailAgain: boolean; breakBars: number } {
  const bars = Math.round(bpm / 4);
  const left = bars - 2 * SUNG_BARS;
  const chorusAgain = left > KEPT_BREAK_BARS;
  const tailAgain = !chorusAgain && left > TAIL_BARS;
  const sung = 2 * SUNG_BARS + (chorusAgain ? SUNG_BARS : 0) + (tailAgain ? TAIL_BARS : 0);
  return { chorusAgain, tailAgain, breakBars: Math.max(4, Math.min(KEPT_BREAK_BARS, bars - sung)) };
}

/**
 * The words of a song as they go into Suno's „Lyrics“ field: sections in [brackets], which Suno reads as directions
 * and does not sing (Instrumental off, see /musik-erzeugen); each block as `blockPlan` fills its minute.
 */
export function lyricsOf(words: SongWords, bpm: number): string {
  const section = (tag: string, lines: string[]) => [`[${tag}]`, ...lines].join("\n");
  const plan = blockPlan(bpm);
  const blocks = words.verses.map((verse, i) => {
    const chorus = section(`Chorus – ${words.left[i]}`, words.chorus(words.left[i]));
    const parts = [chorus, section(`Verse ${i + 1}`, verse)];
    if (plan.chorusAgain || words.chorusAgain) parts.push(chorus);
    else if (plan.tailAgain) parts.push(section("Post-Chorus", words.chorus(words.left[i]).slice(-2)));
    return [...parts, `[Instrumental Break – ${plan.breakBars} bars]`].join("\n\n");
  });
  return [
    "[Steady tempo, no tempo changes]",
    "[Intro – 2 bars]",
    section("Start", words.start),
    ...blocks,
    section("Countdown", [words.countdown]),
    section("Outro", words.end),
    "[Final chord]\n[End]",
  ].join("\n\n");
}

/** How to make the songs on suno.com and fit them to the timer's lengths, shown above the songs. */
export const SONG_GUIDE: GuideSection[] = [
  {
    id: "suno",
    title: "So geht's bei Suno",
    points: [
      "Suno macht mit den Modellen v6, v6-wild und v6-mini bis zu 8 Minuten in einem Durchgang (Suno-Hilfe „How long will my song be?“, gelesen am 26. November 2026); 5 Minuten gehen also auf einmal, 10 Minuten mit „Extend“ (macht an einer gewählten Stelle weiter).",
      "Eine Länge auf die Sekunde lässt sich nicht bestellen: Über Sunos MCP nimmt ein Lied zwar 15–360 Sekunden als Ziel, schneidet ein zu langes aber standardmäßig ohne Schlussakkord ab, und gesungene Lieder halten keine Takte ein. Darum folgt der Timer dem Lied: die Strophen werden gemessen (`bun run song:verses`), ein Lied von 5:07 ist ein Timer von 5:07.",
      "Nur mit Pro oder Premier: Herunterladen geht nur im Abo, und nur dann darf das Lied auch auf YouTube (Recherche „YouTube: Was dürfen wir zeigen?“). Ein Lied aus dem Gratis-Plan wird durch ein späteres Abo nicht nutzbar.",
      "Create → Custom, „Instrumental“ aus. Die Blöcke unten einfügen: Lyrics, Style of Music, Exclude Styles, Title. Jede Fassung und jede Sprache ist ein eigenes Lied.",
      "Unter „More Options“ Variety auf Off stellen – auf jeder anderen Stufe, auch dem voreingestellten „Normal“, schreibt Suno den Style of Music um, und Tempo, Tonart und Instrumente kommen womöglich nie an –, dort Vocal Gender auf die Stimme des Lieds stellen (beim Aufräumlied „Female“: eine Frauenstimme singt in der Lage der Kinder, Recherche „singstimme-kinderlieder“) – und Max Mode an (Lieder über 2 Minuten; kostet doppelt so viele Credits, von denen genug da sind). Exclude Styles hält nur wenige Begriffe ohne „no“, und im Style of Music steht kein „no …“: v6 überliest es (gemessene Anleitung von bitwize-music-studio, November 2026).",
      "Mehrere Takes erzeugen und anhören: Wird jede Minute deutlich gesungen? Hält das Tempo? Kommt am Ende Fünf bis Eins und ein Schlussakkord? Ist es ungefähr 5 bzw. 10 Minuten lang? Zu kurz → „Extend“ ab dem letzten Refrain; zu lang → „Crop“.",
      "Ist nur eine Zeile oder eine Minute falsch gesungen, nicht das ganze Lied neu machen: „Replace Section“ singt den markierten Abschnitt mit geändertem Text neu, „Crop“ schneidet ein zu langes Ende ab. Was Suno sonst noch kann (Cover, Stems, Style Persona, MCP), steht in der Recherche „Suno: Was kann es heute?“ auf /management/recherchen/.",
      "Die beste als WAV herunterladen und einer neuen Claude-Session mit /musik-erzeugen den Pfad geben: Sie misst das Lied und baut es in den Timer ein.",
    ],
  },
  {
    id: "laengen",
    title: "5 oder 10 Minuten",
    points: [
      "Es gibt ein Aufräumlied, und der Timer läuft damit 5 oder 10 Minuten (Entscheidung des Nutzers, 29. November 2026): 5 Minuten schnell, 10 Minuten ruhiger. Jede Fassung ist bei Suno ein eigenes Lied, das von Anfang bis Ende spielt – keine anderen Längen, kein späterer Einstieg.",
      "Jede Minute ist ein Block: Refrain mit der verbleibenden Zeit („Noch drei Minuten …“), eine Strophe, in der schnellen Fassung noch einmal der Refrain, dann eine Pause zum Weiterräumen. Eine längere Pause als etwa 8 Takte spielt Suno nicht – die Minute füllt darum der zweite Refrain. So hört das Kind, wie weit es ist, lange bevor es eine Uhr lesen kann. Die 5-Minuten-Fassung hat fünf Blöcke, die 10-Minuten-Fassung zehn.",
      "Die 10 Minuten gehen nicht in einem Durchgang (Suno macht höchstens 8): etwa 8 Minuten erzeugen, dann mit „Extend“ ab dem Refrain „Noch zwei Minuten“ oder „Noch eine Minute“ weitermachen und die Lyrics ab dort einfügen. Lange Lieder wiederholen sich bei Suno leicht – beim Anhören prüfen, dass jede Minute ihre eigene Strophe singt.",
      "Zwei Lieder pro Sprache: Das spart Downloads (Pro: 20 im Monat), sieben Sprachen sind 14.",
    ],
  },
  {
    id: "tempo",
    title: "Schnell und ruhig, und welche Sprachen",
    points: [
      "Die 5 Minuten sind schnell (128 BPM, Ukulele, Klatschen, wie ein Wettlauf): Das Kind soll flink sein, und die Fassung macht das über die Musik und den Wettlauf mit dem Lied – „Wir sind schneller!“ –, nie mit Schimpfen oder „schnell, schnell“.",
      "Die 10 Minuten sind ruhiger (96 BPM, Gitarre, Marimba): Stück für Stück, ohne Eile, in der Mitte einmal tief atmen. Anfang, die ersten zwei Zeilen des Refrains und der Schluss sind in beiden Fassungen gleich, damit das Kind es als ein Lied kennt.",
      "Ein allgemeines Countdown-Lied ohne Aufgabe gibt es nicht: Ein Timer-Lied gehört immer zu dem, was das Kind tut (Entscheidung des Nutzers, 26. November 2026, H-134 verworfen; Recherche „youtube-timer-themen“).",
      "Das Aufräumlied ist allgemein (Wunsch des Nutzers, 26. November 2026): Niemand weiß, was im Kinderzimmer liegt, also singt es von Sachen, Dingen und ihrem Platz, nie von Bausteinen, Autos oder Kuscheltieren.",
      "Die Texte stehen erst auf Englisch (die erste Sprache für Neues) und Deutsch. Sobald eine Fassung gemacht wird, schreibt die Session die anderen fünf Sprachen dazu – singbar nachgedichtet, nicht wörtlich übersetzt: die schnelle Fassung steht seit 3. Dezember 2026 in allen sieben Sprachen, die ruhige bekommt sie, wenn sie gemacht wird.",
    ],
  },
];
