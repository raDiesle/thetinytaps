import { SENTENCES, type SentenceId } from "@/games/encourage/content";
import type { WordKey, Words } from "./words";

// The sheets of „Sprüche & Karten“ (ideas P-02 to P-17), all on one page one under the other, each with its own print
// button. Every sheet is a set of things – sentences, feelings, steps – laid out on A4 pages (`pages.tsx`), shown on the
// screen just as they are printed. Pictures come from where they already are painted (the poster „Mutmach-Sätze“, Gefühle, Kita-Start:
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

/** The drawings of `art.tsx`: the six faces of the fox and bear child to colour in, the bear child whole, the hourglass, the heart. */
export type Drawing = "happy" | "sad" | "angry" | "afraid" | "tired" | "excited" | "body" | "hourglass" | "heart";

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

/**
 * One run of pages of a sheet, as it is printed (`pages.tsx`). Every page is full (user request, 8 December 2026: what is
 * printed fills at least one A4 page – a short set of cards was merged with another into one sheet rather than printed
 * on a half-empty page, `printables.test.ts`).
 */
export type Part =
  /**
   * Cards to cut out, two columns, `perPage` to a page (default 8, at most 10), each with its line for grown-ups; a
   * last page holding half a page or less gets `tail` below its cards – the jar's label.
   */
  | { kind: "cards"; items: Item[]; title: WordKey; how?: WordKey; perPage?: number; tail?: "jar" }
  /** One poster of all items, two columns of picture beside words. */
  | { kind: "poster"; items: Item[]; title: WordKey; how?: WordKey }
  /** The feelings wheel with its pointer. */
  | { kind: "wheel"; items: Item[] }
  /** Steps one under the other, numbered, to hang up. */
  | { kind: "steps"; items: Item[]; title: WordKey; how?: WordKey }
  /** Faces to colour in, 2 × 3. */
  | { kind: "faces"; items: Item[]; how?: WordKey }
  /** The bear child whole, to colour where a feeling sits. */
  | { kind: "body"; item: Item }
  /** A page of text for grown-ups (P-05). */
  | { kind: "read" }
  /** The cosy corner's sign, with the pictures of its items small round it. */
  | { kind: "corner"; items: Item[] }
  /** The Kita day's goodbye and the hearts for the bag; `wave` is the goodbye's picture. */
  | { kind: "kita"; wave: Item };

/** One sheet: a section of the page with its title and print button, its pages one after the other. */
export interface Sheet {
  /** Its id, its step in the address (`?seite=<id>`), German as the game's address is. */
  id: string;
  title: WordKey;
  parts: Part[];
}

/** Every item a sheet shows, each once (an item on two of its parts – a step also as a card – counted once). */
export const sheetItems = (sheet: Sheet): Item[] => {
  const all = sheet.parts.flatMap((part) => ("items" in part ? part.items : "item" in part ? [part.item] : "wave" in part ? [part.wave] : []));
  return all.filter((item, i) => all.indexOf(item) === i);
};

/** The most cards on one page: two columns of five. */
export const MAX_CARDS_PER_PAGE = 10;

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

/** The ways to calm down (P-12, P-20). */
const CALM: Item[] = [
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
];

/** Comforting a friend (P-14). */
const COMFORT: Item[] = [
  own("comfort-ask", "comfortAsk", undefined, "#fff1c9"),
  feeling("teddy", "trost-teddy", "comfortTeddy", undefined, "#ffe6cc"),
  own("comfort-sit", "comfortSit", undefined, "#e2f3dc"),
  feeling("stroke", "trost-stroke", "comfortStroke", undefined, "#dcecf8"),
  feeling("comfort-hug", "trost-hug", "comfortHug", undefined, "#fde3df"),
  own("comfort-grownup", "comfortGrownUp", undefined, "#e0e8ff"),
];

/** The four steps of making up (P-13). */
const MAKE_UP: Item[] = [
  own("makeup-stop", "makeUpStop", undefined, "#dcecf8"),
  own("makeup-say", "makeUpSay", undefined, "#fff1c9"),
  own("makeup-solve", "makeUpSolve", undefined, "#e2f3dc"),
  own("makeup-good", "makeUpGood", undefined, "#fde3df"),
];

/** „First you, then me“ in three steps (P-15). */
const TURNS: Item[] = [
  own("turn-play", "turnPlay", undefined, "#e2f3dc"),
  own("turn-give", "turnGive", undefined, "#ffe6cc"),
  own("turn-mine", "turnMine", undefined, "#dcecf8"),
];

/** The „I'm next!“ card (P-15). */
const WAIT_CARD: Item = { id: "card", pic: { draw: "hourglass" }, text: "waitCard", note: "waitHow", wash: "#fff1c9" };

/** The Kita day until pick-up (P-16). */
const KITA: Item[] = [
  { id: "arrive", pic: { from: "kita", file: "kita-ankommen" }, text: "kitaArrive", wash: "#fff1c9" },
  { id: "wave", pic: { from: "kita", file: "kita-winken" }, text: "kitaWave", wash: "#fde3df" },
  { id: "play", pic: { from: "kita", file: "kita-spielen" }, text: "kitaPlay", wash: "#e2f3dc" },
  { id: "eat", pic: { from: "kita", file: "kita-essen" }, text: "kitaEat", wash: "#ffe6cc" },
  { id: "sleep", pic: { from: "kita", file: "kita-schlafen" }, text: "kitaSleep", wash: "#e0e8ff" },
  { id: "outside", pic: { from: "kita", file: "kita-draussen" }, text: "kitaOutside", wash: "#d9f2ef" },
  { id: "pickup", pic: { from: "kita", file: "kita-da" }, text: "kitaPickUp", wash: "#fbe0ec" },
];

const FEELING_ITEMS = FEELINGS.map((f) => feeling(f.id, f.file, f.text, f.note, f.wash));

/**
 * Every sheet, in the page's order, one under the other. Each fills its pages: the calming and the comforting cards
 * share one sheet, as do making up and taking turns, whose cards fill one page together (user request, 8 December 2026).
 */
export const SHEETS: Sheet[] = [
  { id: "mutmach-karten", title: "sheetCards", parts: [{ kind: "cards", items: CARDS, title: "sheetCards", how: "cardsHow", tail: "jar" }] },
  { id: "ich-saetze", title: "sheetSelf", parts: [{ kind: "cards", items: SELF, title: "sheetSelf", how: "selfHow" }] },
  { id: "warum", title: "sheetWhy", parts: [{ kind: "read" }] },
  {
    id: "gefuehle-poster",
    title: "sheetFeelings",
    parts: [
      { kind: "poster", items: FEELING_ITEMS, title: "feelingsTitle", how: "feelingsParents" },
      { kind: "wheel", items: FEELING_ITEMS },
    ],
  },
  {
    id: "ausmalen",
    title: "sheetColour",
    parts: [
      {
        kind: "faces",
        items: (["happy", "sad", "angry", "afraid", "tired", "excited"] as const).map((id) => ({ id, pic: { draw: id }, text: id, wash: "#fff" })),
        how: "colourParents",
      },
      { kind: "body", item: { id: "where", pic: { draw: "body" }, text: "whereTitle", note: "whereParents", wash: "#fff" } },
    ],
  },
  {
    id: "ruhe-und-trost",
    title: "sheetCalmComfort",
    parts: [
      { kind: "cards", items: CALM, title: "sheetCalm", how: "calmHow", perPage: MAX_CARDS_PER_PAGE },
      { kind: "cards", items: COMFORT, title: "sheetComfort", how: "comfortHow" },
      { kind: "corner", items: CALM },
    ],
  },
  {
    id: "miteinander",
    title: "sheetTogether",
    parts: [
      { kind: "steps", items: MAKE_UP, title: "sheetMakeUp", how: "makeUpHow" },
      { kind: "steps", items: TURNS, title: "turnTitle", how: "waitParents" },
      { kind: "cards", items: [WAIT_CARD, ...TURNS, ...MAKE_UP], title: "sheetTogether" },
    ],
  },
  {
    id: "kita-tag",
    title: "sheetKita",
    parts: [
      { kind: "steps", items: KITA, title: "sheetKita", how: "kitaHow" },
      { kind: "kita", wave: KITA[1] },
    ],
  },
];
