import { SENTENCES, type SentenceId } from "@/games/encourage/content";
import type { WordKey, Words } from "./words";

// The sheets of „Zum Ausdrucken“ (ideas P-02 to P-17), one card each in the game's menu, grouped by sort. Every sheet is
// a set of things – sentences, feelings, steps – seen on the screen as tiles (a tap shows one big) and printed on A4
// pages (`pages.tsx`). Pictures come from where they already are painted (the poster „Mutmach-Sätze“, Gefühle, Kita-Start:
// never a second picture for the same thing, area P) or are new, waiting in the queue (`pictures.ts`), or are drawn
// here in SVG (`art.tsx`: hourglass, heart, the faces to colour in).

/** Where a tile's picture comes from. */
export type Pic =
  /** A painted picture of this game (`bilder/<file>.webp`, queued in `pictures.ts`). */
  | { from: "own"; file: OwnPicture }
  /** One of the poster's ten (`src/games/encourage/bilder/<id>.webp`). */
  | { from: "poster"; file: SentenceId }
  /** Gefühle's pictures (`src/games/feelings/bilder/<file>.webp`). */
  | { from: "feelings"; file: string }
  /** Kita-Start's pictures (`src/games/kitastory/bilder/<file>.webp`). */
  | { from: "kita"; file: string }
  /** A drawing of this game (`art.tsx`). */
  | { draw: Drawing };

/** The drawings of `art.tsx`: the faces of the fox and bear child to colour in, the bear child whole, the hourglass, the heart. */
export type Drawing = "happy" | "sad" | "angry" | "afraid" | "tired" | "body" | "hourglass" | "heart";

/** The new pictures of this game (`bilder/<id>.webp`), each with its prompt in `pictures.ts`. */
export const OWN_PICTURES = [
  "love-angry",
  "with",
  "matter",
  "as-you-are",
  "only-one",
  "ideas",
  "scared",
  "come-go",
  "comfort-you",
  "practice",
  "not-yet",
  "steps",
  "time",
  "rebuild",
  "again",
  "watch",
  "ready",
  "hand",
  "say-no",
  "stop",
  "tell",
  "together",
  "belong",
  "night",
  "makeup-stop",
  "makeup-say",
  "makeup-solve",
  "makeup-good",
  "comfort-ask",
  "comfort-sit",
  "comfort-grownup",
  "waiting",
  "turn-play",
  "turn-give",
  "turn-mine",
  "calm-count",
  "calm-jar",
] as const;

/** One of the new pictures. */
export type OwnPicture = (typeof OWN_PICTURES)[number];

/** One thing of a sheet: a sentence on a card, a feeling on the poster, a step. */
export interface Item {
  /** Its id, unique in its sheet, and its step in the address (`?seite=`). */
  id: string;
  pic: Pic;
  /** What it says (a sentence, a feeling's name, a step). */
  text: Words;
  /** The small line for grown-ups under it: when the sentence fits, how one notices the feeling. */
  note?: WordKey;
  /** The soft colour of its tile and card, by its theme. */
  wash: string;
}

/** How a sheet is laid out on paper (`pages.tsx`). */
export type Layout =
  /** Cards to cut out, eight on an A4 page, each with its line for grown-ups. */
  | "cards"
  /** One poster of all items, two columns of picture beside words. */
  | "poster"
  /** The steps of one thing in a row, numbered, to hang up – and as cards. */
  | "steps"
  /** Faces and the bear child whole, only outlines, to colour in. */
  | "colouring"
  /** A page of text for grown-ups (P-05). */
  | "read";

/** What a sheet adds on pages of its own after its items (`cards`: its steps also as cards to cut out). */
export type Extra = "jar" | "wheel" | "corner" | "turns" | "kita" | "cards";

/** The menu's sorts of sheets. */
export type SheetKind = "words" | "feelings" | "together";

/** One sheet: a card in the menu, its tiles on the screen, its pages on paper. */
export interface Sheet {
  /** Its id, the last part of its address (`/zum-ausdrucken/<id>/`), German as the game's address is. */
  id: string;
  emoji: string;
  kind: SheetKind;
  title: WordKey;
  layout: Layout;
  items: Item[];
  /** The line for grown-ups over its pages (and under the tiles on the screen). */
  how?: WordKey;
  extra?: Extra;
}

/** The sorts' names, in the menu's order. */
export const KINDS: Record<SheetKind, WordKey> = { words: "kindWords", feelings: "kindFeelings", together: "kindTogether" };

/** The themes of the encouraging sentences, each with its colour (P-02: the cards coloured by theme). */
const THEME = {
  loved: "#fde3df",
  asIs: "#fff1c9",
  feelings: "#dcecf8",
  trying: "#e2f3dc",
  mistakes: "#f3e3f5",
  courage: "#ffe6cc",
  body: "#e0e8ff",
  help: "#d9f2ef",
  us: "#fbe0ec",
};

/** One of the poster's ten sentences as a card, with its own picture and words (`Mutmach-Sätze`). */
function poster(id: SentenceId, note: WordKey, wash: string): Item {
  const sentence = SENTENCES.find((s) => s.id === id);
  if (!sentence) throw new Error(`No poster sentence ${id}`);
  return { id, pic: { from: "poster", file: id }, text: sentence.text, note, wash };
}

/** A card with a new picture of this game. */
const own = (file: OwnPicture, text: WordKey, note: WordKey | undefined, wash: string): Item => ({ id: file, pic: { from: "own", file }, text, note, wash });

/** A card with one of Gefühle's pictures. */
const feeling = (id: string, file: string, text: WordKey, note: WordKey | undefined, wash: string): Item => ({
  id,
  pic: { from: "feelings", file },
  text,
  note,
  wash,
});

/** P-02: all 36 sentences of the research, by theme – the poster's ten among them with their pictures. */
const CARDS: Item[] = [
  poster("love", "whenLove", THEME.loved),
  poster("glad", "whenGlad", THEME.loved),
  own("love-angry", "loveAngry", "whenLoveAngry", THEME.loved),
  own("with", "with", "whenWith", THEME.loved),
  own("matter", "matter", "whenMatter", THEME.loved),
  own("as-you-are", "asYouAre", "whenAsYouAre", THEME.asIs),
  own("only-one", "onlyOne", "whenOnlyOne", THEME.asIs),
  own("ideas", "ideas", "whenIdeas", THEME.asIs),
  poster("cry", "whenCry", THEME.feelings),
  poster("angry", "whenAngry", THEME.feelings),
  own("scared", "scared", "whenScared", THEME.feelings),
  own("come-go", "comeGo", "whenComeGo", THEME.feelings),
  own("comfort-you", "comfortYou", "whenComfortYou", THEME.feelings),
  poster("try", "whenTry", THEME.trying),
  own("practice", "practice", "whenPractice", THEME.trying),
  own("not-yet", "notYet", "whenNotYet", THEME.trying),
  own("steps", "steps", "whenSteps", THEME.trying),
  own("time", "time", "whenTime", THEME.trying),
  poster("mistakes", "whenMistakes", THEME.mistakes),
  own("rebuild", "rebuild", "whenRebuild", THEME.mistakes),
  own("again", "again", "whenAgain", THEME.mistakes),
  poster("courage", "whenCourage", THEME.courage),
  own("watch", "watch", "whenWatch", THEME.courage),
  own("ready", "ready", "whenReady", THEME.courage),
  own("hand", "hand", "whenHand", THEME.courage),
  poster("body", "whenBody", THEME.body),
  own("say-no", "sayNo", "whenSayNo", THEME.body),
  own("stop", "stop", "whenStop", THEME.body),
  poster("help", "whenHelp", THEME.help),
  own("tell", "tell", "whenTell", THEME.help),
  own("together", "together", "whenTogether", THEME.help),
  poster("team", "whenTeam", THEME.us),
  { id: "back", pic: { from: "kita", file: "kita-da" }, text: "back", note: "whenBack", wash: THEME.us },
  { id: "make-up", pic: { from: "own", file: "makeup-good" }, text: "makeUp", note: "whenMakeUp", wash: THEME.us },
  own("belong", "belong", "whenBelong", THEME.us),
  own("night", "night", "whenNight", THEME.us),
];

/** P-04: concrete I-sentences for children from about four, each with the picture of the same moment elsewhere. */
const SELF: Item[] = [
  { id: "help", pic: { from: "poster", file: "help" }, text: "selfHelp", note: "whenSelfHelp", wash: THEME.help },
  { id: "again", pic: { from: "poster", file: "mistakes" }, text: "selfAgain", note: "whenSelfAgain", wash: THEME.mistakes },
  { id: "angry", pic: { from: "poster", file: "angry" }, text: "selfAngry", note: "whenSelfAngry", wash: THEME.feelings },
  { id: "body", pic: { from: "poster", file: "body" }, text: "selfBody", note: "whenSelfBody", wash: THEME.body },
  { id: "no", pic: { from: "own", file: "say-no" }, text: "selfNo", note: "whenSelfNo", wash: THEME.body },
  feeling("break", "brauche-ausruhen", "selfBreak", "whenSelfBreak", THEME.feelings),
  { id: "wait", pic: { from: "own", file: "waiting" }, text: "selfWait", note: "whenSelfWait", wash: THEME.us },
  feeling("need", "brauche-kuscheln", "selfNeed", "whenSelfNeed", THEME.loved),
];

/** The feelings of the poster, the wheel and „Wie geht's dir?“, with their faces (`gefuehl-<id>.webp`). */
const FEELINGS: { id: string; file: string; text: WordKey; note: WordKey; wash: string }[] = [
  { id: "happy", file: "gefuehl-froh", text: "happy", note: "noticeHappy", wash: "#fff1c9" },
  { id: "sad", file: "gefuehl-traurig", text: "sad", note: "noticeSad", wash: "#dcecf8" },
  { id: "angry", file: "gefuehl-wuetend", text: "angry", note: "noticeAngry", wash: "#fde3df" },
  { id: "afraid", file: "gefuehl-angst", text: "afraid", note: "noticeAfraid", wash: "#e8e1f5" },
  { id: "tired", file: "gefuehl-muede", text: "tired", note: "noticeTired", wash: "#e0e8ff" },
  { id: "excited", file: "gefuehl-aufgeregt", text: "excited", note: "noticeExcited", wash: "#ffe6cc" },
  { id: "calm", file: "gefuehl-ruhig", text: "calm", note: "noticeCalm", wash: "#e2f3dc" },
  { id: "proud", file: "gefuehl-stolz", text: "proud", note: "noticeProud", wash: "#fbe0ec" },
];

/** Every sheet, in the menu's order. */
export const SHEETS: Sheet[] = [
  { id: "mutmach-karten", emoji: "🃏", kind: "words", title: "sheetCards", layout: "cards", items: CARDS, how: "cardsHow", extra: "jar" },
  { id: "ich-saetze", emoji: "🗣️", kind: "words", title: "sheetSelf", layout: "cards", items: SELF, how: "selfHow" },
  { id: "warum", emoji: "📝", kind: "words", title: "sheetWhy", layout: "read", items: [] },
  {
    id: "gefuehle-poster",
    emoji: "🎭",
    kind: "feelings",
    title: "sheetFeelings",
    layout: "poster",
    items: FEELINGS.map((f) => feeling(f.id, f.file, f.text, f.note, f.wash)),
    how: "feelingsParents",
    extra: "wheel",
  },
  {
    id: "ausmalen",
    emoji: "🖍️",
    kind: "feelings",
    title: "sheetColour",
    layout: "colouring",
    items: [
      { id: "happy", pic: { draw: "happy" }, text: "happy", wash: "#fff1c9" },
      { id: "sad", pic: { draw: "sad" }, text: "sad", wash: "#dcecf8" },
      { id: "angry", pic: { draw: "angry" }, text: "angry", wash: "#fde3df" },
      { id: "afraid", pic: { draw: "afraid" }, text: "afraid", wash: "#e8e1f5" },
      { id: "tired", pic: { draw: "tired" }, text: "tired", wash: "#e0e8ff" },
      { id: "where", pic: { draw: "body" }, text: "whereTitle", note: "whereParents", wash: "#e2f3dc" },
    ],
    how: "colourParents",
  },
  {
    id: "ruhe-karten",
    emoji: "🫧",
    kind: "feelings",
    title: "sheetCalm",
    layout: "cards",
    items: [
      feeling("breathe", "brauche-pusten", "calmBreathe", "whenCalmBreathe", "#dcecf8"),
      feeling("hug", "brauche-kuscheln", "calmHug", "whenCalmHug", "#fde3df"),
      feeling("drink", "brauche-trinken", "calmDrink", "whenCalmDrink", "#d9f2ef"),
      feeling("rest", "brauche-ausruhen", "calmRest", "whenCalmRest", "#e0e8ff"),
      feeling("corner", "brauche-allein", "calmCorner", "whenCalmCorner", "#f3e3f5"),
      feeling("song", "brauche-lied", "calmSong", "whenCalmSong", "#fff1c9"),
      feeling("air", "brauche-luft", "calmAir", "whenCalmAir", "#e2f3dc"),
      feeling("move", "brauche-toben", "calmMove", "whenCalmMove", "#ffe6cc"),
      own("calm-count", "calmCount", "whenCalmCount", "#fbe0ec"),
      own("calm-jar", "calmJar", "whenCalmJar", "#e8e1f5"),
    ],
    how: "calmHow",
    extra: "corner",
  },
  {
    id: "troesten",
    emoji: "🫂",
    kind: "together",
    title: "sheetComfort",
    layout: "cards",
    items: [
      own("comfort-ask", "comfortAsk", undefined, "#fff1c9"),
      feeling("teddy", "trost-teddy", "comfortTeddy", undefined, "#ffe6cc"),
      own("comfort-sit", "comfortSit", undefined, "#e2f3dc"),
      feeling("stroke", "trost-stroke", "comfortStroke", undefined, "#dcecf8"),
      feeling("hug", "trost-hug", "comfortHug", undefined, "#fde3df"),
      own("comfort-grownup", "comfortGrownUp", undefined, "#e0e8ff"),
    ],
    how: "comfortHow",
  },
  {
    id: "wieder-gut",
    emoji: "🤝",
    kind: "together",
    title: "sheetMakeUp",
    layout: "steps",
    items: [
      own("makeup-stop", "makeUpStop", undefined, "#dcecf8"),
      own("makeup-say", "makeUpSay", undefined, "#fff1c9"),
      own("makeup-solve", "makeUpSolve", undefined, "#e2f3dc"),
      own("makeup-good", "makeUpGood", undefined, "#fde3df"),
    ],
    how: "makeUpHow",
    extra: "cards",
  },
  {
    id: "warten",
    emoji: "⏳",
    kind: "together",
    title: "sheetWait",
    layout: "cards",
    items: [
      { id: "card", pic: { draw: "hourglass" }, text: "waitCard", note: "waitHow", wash: "#fff1c9" },
      own("turn-play", "turnPlay", undefined, "#e2f3dc"),
      own("turn-give", "turnGive", undefined, "#ffe6cc"),
      own("turn-mine", "turnMine", undefined, "#dcecf8"),
    ],
    how: "waitParents",
    extra: "turns",
  },
  {
    id: "kita-tag",
    emoji: "👋",
    kind: "together",
    title: "sheetKita",
    layout: "steps",
    items: [
      { id: "arrive", pic: { from: "kita", file: "kita-ankommen" }, text: "kitaArrive", wash: "#fff1c9" },
      { id: "wave", pic: { from: "kita", file: "kita-winken" }, text: "kitaWave", wash: "#fde3df" },
      { id: "play", pic: { from: "kita", file: "kita-spielen" }, text: "kitaPlay", wash: "#e2f3dc" },
      { id: "eat", pic: { from: "kita", file: "kita-essen" }, text: "kitaEat", wash: "#ffe6cc" },
      { id: "sleep", pic: { from: "kita", file: "kita-schlafen" }, text: "kitaSleep", wash: "#e0e8ff" },
      { id: "outside", pic: { from: "kita", file: "kita-draussen" }, text: "kitaOutside", wash: "#d9f2ef" },
      { id: "pickup", pic: { from: "kita", file: "kita-da" }, text: "kitaPickUp", wash: "#fbe0ec" },
    ],
    how: "kitaHow",
    extra: "kita",
  },
];

/** The sheet with id `id`. */
export const sheetOf = (id: string | undefined) => SHEETS.find((sheet) => sheet.id === id);
