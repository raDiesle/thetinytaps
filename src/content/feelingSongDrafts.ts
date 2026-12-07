import type { DraftLanguage } from "./songDrafts";

// Drafts of the songs about feelings (area P, `src/content/ideas/p-encouraging-words.ts`), to be made on Suno: unlike
// the timer's songs they run once from start to end with no minutes to count, so they are written as plain sections
// (verses and a chorus). Shown on /management/lieder/ beside the timer's songs, every Suno field as a block to copy.
// Each language sings its own rhyming words that say the same thing, never a word-for-word translation, and the rules of
// the study „mutmach-saetze“ hold for every line: said by the grown-up, never praise of a fixed trait, never a
// comparison or love on a condition, and nothing that changes for boy or girl – in Russian no past tense or adjective
// about the child, in Hindi no gendered verb about child or singer, in Arabic no second-person verb (first person and
// „let's“ instead). Titles and choruses are our own, never a known song's line or title (P-06 checks them before
// publishing).

/** One section of a song as Suno's „Lyrics“ field takes it: its tag (sung as a direction, not a word) and its lines. */
export interface SongSection {
  /** „Chorus“, „Verse 1“, „Outro“. */
  tag: string;
  lines: string[];
}

/** One take made on Suno and chosen for a language: which clip, how it was made, and whether it is downloaded. */
export interface SongTake {
  /** Suno's clip id; the song is at https://suno.com/song/<id>. */
  id: string;
  /** How it was made, where not with the draft's own style (shown on the German management page). */
  how?: string;
  /** Downloaded as WAV on the paid plan (only such a song may be used) and in the game as `musik-<file>-<lang>.mp3` (`FeelingSongDraft.file`). */
  downloaded: boolean;
}

/** A song about feelings, sung from start to end. */
export interface FeelingSongDraft {
  id: string;
  emoji: string;
  /** Its name on the page. */
  title: string;
  /** The ideas it belongs to, e.g. "P-07". */
  ideas: string[];
  /** What it is, how it moves and where it goes, for the user reading it. */
  about: string;
  /** Suno's Vocal Gender, the same voice as the other songs. */
  voice: "female" | "male";
  bpm: number;
  /** „Style of Music“ without its language; the page adds „sung in …“. */
  style: string;
  exclude: string;
  /** Suno's „Title“ field per language. */
  names: Record<DraftLanguage, string>;
  /** Its words in every app language, in the order they are made (German first, user request, 7 December 2026). */
  words: Record<DraftLanguage, SongSection[]>;
  /** Its files in the game, `src/games/encourage/musik/musik-<file>-<lang>.mp3`. */
  file: string;
  /** The take chosen per language, once made (Claude picks it, `/musik-erzeugen`). */
  takes?: Partial<Record<DraftLanguage, SongTake>>;
}

/** The order the songs are made in: German, then English, then the others (user request, 7 December 2026). */
export const FEELING_SONG_ORDER: DraftLanguage[] = ["de", "en", "es", "ru", "zh", "hi", "ar"];

/** The sections of a song with one chorus sung between three verses and once more at the start: chorus, verse, … , outro. */
function song(chorus: string[], verses: [string[], string[], string[]], outro: string[]): SongSection[] {
  const c = { tag: "Chorus", lines: chorus };
  return [
    c,
    { tag: "Verse 1", lines: verses[0] },
    c,
    { tag: "Verse 2", lines: verses[1] },
    c,
    { tag: "Verse 3", lines: verses[2] },
    c,
    { tag: "Outro", lines: outro },
  ];
}

/** The drafts. */
export const FEELING_SONGS: FeelingSongDraft[] = [
  {
    id: "mutmach-lied",
    emoji: "💛",
    title: "Das Mutmach-Lied „Komm in den Arm“",
    ideas: ["P-07"],
    about:
      "Ein ruhiges, warmes Lied aus den Sätzen des Posters „Mutmach-Sätze“: Der Refrain sagt „Ich hab dich lieb, so wie du bist“ und „Schön, dass du da bist“ – kurz und oft wiederholt, damit Zweijährige mitsingen. Bewegung dazu: bei „Drück, drück“ die Arme um sich selbst legen, bei „schön, dass du da bist“ die Hände aufs Herz. Drei Strophen, je eine kleine Lage aus dem Alltag: der Turm fällt um (Fehler sind okay, wir lernen dabei), der Zeh im kalten Wasser (Mut darf klein sein), Tränen (Weinen ist okay, ich bin bei dir); zum Schluss „wir zwei zusammen“ und Hilfe holen. Langsam (90 BPM), akustisch, eine warme Frauenstimme wie das Aufräumlied. In der App spielt es auf der Seite „Mutmach-Sätze“ (♪), auf YouTube als Mitsing-Video (P-10).",
    voice: "female",
    bpm: 90,
    style:
      "gentle warm family song for toddlers, 90 BPM, G major, simple singable melody with few notes, one warm natural mature female alto voice, a mother singing softly to her child, relaxed low-middle range, unprocessed, clear diction, soft acoustic guitar, gentle piano, glockenspiel, calm and tender, a short chorus repeated to sing along, same tempo all the way, ends on a soft final chord, about 2 and a half minutes",
    exclude: "choir, child vocals, auto-tune, drums",
    names: {
      de: "Komm in den Arm",
      en: "Hug, Hug, Hold You Near",
      es: "Abrazo, abrazo",
      ru: "Обниму тебя",
      zh: "抱一抱",
      hi: "गले लगा लूँ",
      ar: "ضمّة ضمّة",
    },
    words: {
      de: song(
        ["Ich hab dich lieb, so wie du bist,", "so wie du bist, so wie du bist.", "Drück, drück, komm in den Arm,", "schön, dass du da bist – kuschelwarm."],
        [
          ["Bumm! Der Turm fällt einfach um,", "Steine purzeln rundherum.", "Fehler sind okay, wir lernen,", "bau'n ihn neu – bis zu den Sternen!"],
          ["Kaltes Wasser, nur der Zeh,", "Hand in Hand, ganz sacht, juchhe!", "Mut darf klein sein, klitzeklein,", "ein kleiner Schritt – so soll es sein."],
          ["Tropf, tropf, Tränen im Gesicht,", "komm zu mir, ich lass dich nicht.", "Weinen ist okay, mein Schatz,", "ich bin hier, hier ist dein Platz."],
        ],
        ["Du und ich, wir zwei zusammen,", "wenn was schwer ist, frag nur mich.", "Ich hab dich lieb, so wie du bist –", "jeden Tag, ganz sicherlich."],
      ),
      en: song(
        ["I love you as you are,", "as you are, as you are.", "Hug, hug, hold you near,", "I'm so glad that you are here."],
        [
          ["Bump! The tower tumbles down,", "pieces rolling all around.", "Mistakes are okay, we learn –", "let's build again, turn by turn."],
          ["Cold, cold water, just a toe,", "hold my hand, we'll take it slow.", "Courage can be very small,", "one little step, and that is all."],
          ["Drip, drop, tears are on your face,", "come into my cuddle place.", "It's okay to cry, it's true,", "I am here, right here with you."],
        ],
        ["You and me, we're a team,", "side by side, we'll find a way.", "I love you as you are,", "every single day."],
      ),
      es: song(
        ["Te quiero tal como eres,", "como eres, como eres.", "Abrazo, abrazo, ven aquí,", "qué bien que estés junto a mí."],
        [
          ["¡Pum! La torre se cayó,", "pieza a pieza se esparció.", "Equivocarse está muy bien,", "la construimos otra vez."],
          ["Agua fría, un dedito,", "de mi mano, despacito.", "El valor puede ser pequeño,", "un pasito, con empeño."],
          ["Plic, plic, plic, lágrimas van,", "ven conmigo, ven acá.", "Está bien llorar, mi amor,", "yo te abrazo con calor."],
        ],
        ["Tú y yo, juntos, un equipo,", "si algo cuesta, aquí estoy.", "Te quiero tal como eres,", "cada día, como hoy."],
      ),
      ru: song(
        ["Я люблю тебя всегда,", "просто так, всегда, всегда.", "Обниму тебя – держу,", "хорошо, что ты есть, – скажу."],
        [
          ["Бух! И башенка – долой,", "кубики летят гурьбой.", "Ошибаться можно – да!", "Строим снова – не беда."],
          ["Брр, вода – совсем чуть-чуть,", "пальчик в воду – вот и путь.", "Смелость может быть малой,", "шаг за шагом – я с тобой."],
          ["Кап-кап-кап – бегут слезинки,", "я с тобой, иди сюда.", "Плакать можно, это правда,", "рядом я – всегда, всегда."],
        ],
        ["Ты и я – одна команда,", "трудно – помогу, я рядом.", "Я люблю тебя всегда –", "каждый день, всегда, всегда."],
      ),
      zh: song(
        ["我爱你，就是你，", "就是你，就是你。", "抱一抱，抱紧紧，", "有你在，真开心。"],
        [
          ["砰！小塔倒下来，", "积木散一地。", "犯错没关系，", "我们一起再搭起。"],
          ["冷冷的水，伸脚趾，", "牵着我手，慢慢试。", "勇气小小也可以，", "一小步呀，慢慢地。"],
          ["滴答滴答，眼泪掉，", "来我怀里，抱一抱。", "想哭就哭没关系，", "我陪着你，在这里。"],
        ],
        ["你和我，是一队，", "有困难，我帮你。", "我爱你，就是你，", "每一天，在一起。"],
      ),
      hi: song(
        ["मुझे प्यार है तुमसे, जैसे भी हो,", "जैसे भी हो, जैसे भी हो।", "आओ, गले लगा लूँ तुमको,", "तुम हो यहाँ – ख़ुशी है मुझको।"],
        [
          ["धम्म! मीनार गिरी, अरे!", "टुकड़े बिखरे यहाँ-वहाँ रे।", "ग़लती ठीक है, सीखें हम,", "फिर से बनाएँ, मिलकर हम।"],
          ["ठंडा पानी, छोटा-सा पाँव,", "हाथ पकड़ो, धीरे से आओ।", "हिम्मत छोटी भी हो सकती है,", "एक क़दम – बात बनती है।"],
          ["टप-टप-टप, आँसू बहें,", "आओ, पास मेरे रहें।", "रोना ठीक है, सच में,", "मैं हूँ यहाँ, तुम्हारे संग में।"],
        ],
        ["तुम और मैं, साथ-साथ,", "मुश्किल हो तो थामो हाथ।", "जैसे भी हो, प्यार है तुमसे,", "हर दिन, हर पल, दिल से।"],
      ),
      ar: song(
        ["أحبّك كما أنت،", "كما أنت، كما أنت.", "ضمّة، ضمّة، قريبًا منّي،", "وجودك فرحة تملأ قلبي."],
        [
          ["بُم! سقط البرج الكبير،", "والمكعّبات تطير.", "الأخطاء لا بأس بها،", "هيّا نبنيه من جديد معًا."],
          ["ماء بارد، إصبع صغير،", "يدًا بيد، رويدًا نسير.", "الشجاعة تبدأ صغيرة،", "خطوة، خطوة، خطوة يسيرة."],
          ["تك، تك، دموع تنزل،", "هنا حضني، هنا المنزل.", "البكاء لا بأس به،", "أنا معك، أنا بقربك."],
        ],
        ["أنا وأنت، معًا فريق،", "وفي الصعب أنا الرفيق.", "أحبّك كما أنت،", "كلّ يوم، كلّ وقت."],
      ),
    },
    // Made 7 December 2026 with v6, Variety Off, Vocal Gender female. Most takes sang with a child's voice until the
    // style asked for a mature alto, a mother singing; Russian and Hindi needed a deeper „contralto, a woman in her
    // forties“ even then. Only four downloads were left that month: the others wait for the next month's.
    file: "mutmach",
    takes: {
      de: { id: "d6d8ee5c-19b1-4556-8331-29dd57145814", downloaded: true },
      en: { id: "06e9ce60-1d59-4784-a2f6-f1786362b833", downloaded: true },
      es: { id: "8d545f49-89c6-4e0c-9cd1-1d53ac42cad6", downloaded: true },
      ru: { id: "1765e223-05dc-436a-94f7-dda06106f76c", how: "mit „deep warm female contralto, a woman in her forties“ im Stil", downloaded: true },
      zh: { id: "8b4e6896-03f3-4a18-b49a-68950cbf4a83", how: "Cover der deutschen Fassung", downloaded: false },
      hi: { id: "c1ba531c-fe5e-4e8a-910a-8b77908015b9", how: "mit „deep warm female contralto, a woman in her forties“ im Stil", downloaded: false },
      ar: { id: "fad8d957-7ecd-445c-8570-a2cc9e85d98d", downloaded: false },
    },
  },
];

/** The words as they go into Suno's „Lyrics“ field: a short intro, the sections in [brackets], a soft end. */
export function feelingLyricsOf(sections: SongSection[]): string {
  return ["[Intro – 2 bars, soft guitar]", ...sections.map((section) => [`[${section.tag}]`, ...section.lines].join("\n")), "[Soft final chord]\n[End]"].join(
    "\n\n",
  );
}
