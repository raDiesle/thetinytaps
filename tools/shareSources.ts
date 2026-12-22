import { LEVEL_IDS } from "../src/content/levelPages";
import { isPublished } from "../src/content/seo";
import { shareName } from "../src/content/sharePictures";
import { EVERYDAY_STORIES } from "../src/games/everyday/stories";
import type { Cdp } from "./chrome";
import { evaluate, sleep } from "./chrome";
import { PIN_PLAN, PLAYS, press, stepInto } from "./gameMoments";

// What each share picture (src/content/sharePictures.ts) is made from: pictures painted for the app already, put whole
// into the wide shape, or a drawn game pictured as it plays in headless Chrome. No picture is ever bought for this
// (idea V-10). A new page, level or scene gets its line here, then `bun run share <name>` makes it – look at it before
// committing. `sharePictures.test.ts` checks that every name has a recipe and every recipe's file is there.

/** A painted picture shown whole, the room beside it continuing its own edges. */
export interface Painted {
  painted: string;
  /** The share of each edge cut away first, for a picture with a pale border or rounded corners. */
  inset?: number;
}

/** Several pictures side by side on paper, each cut to its cell: what a page of cards offers at a glance. */
export interface Grid {
  grid: string[];
  columns: number;
}

/** A book's cover, square at the left, and two of its games stacked beside it. */
export interface Book {
  cover: string;
  beside: [string, string];
}

/** Stickers in a row on a painted ground, as the day's plan and the reward chart are laid. */
export interface Row {
  ground: string;
  row: string[];
}

/** A game pictured as it plays, in a window of the picture's own shape. */
export interface Shot {
  shoot: string;
  /** How long it takes to stand after it opened, in ms (default `WAIT`). */
  wait?: number;
  /** What a child does before the picture. */
  play?: (cdp: Cdp) => Promise<unknown>;
  /** How many times nearer: the game plays in a window this much smaller, for one whose things stay small on a big one. */
  near?: number;
  /** What else lies over it and is hidden. */
  hide?: string;
  /** Starts `Math.random` so that the game deals this very round (`seedRandom`). */
  seed?: number;
  /** Only a part of the window: its busiest part, this share of its height, or the part round a point (all shares). */
  close?: number | { x: number; y: number; size: number };
  /** Kept on the device before the page opens, by its key. */
  storage?: Record<string, unknown>;
}

export type Recipe = Painted | Grid | Book | Row | Shot;

const game = (folder: string, name: string) => `src/games/${folder}/bilder/${name}.webp`;
const painted = (folder: string, name: string, inset?: number): Painted => ({ painted: game(folder, name), ...(inset ? { inset } : {}) });
const preview = (folder: string, name: string) => `src/${folder}/vorschau/${name}.webp`;
const six = (files: string[]): Grid => ({ grid: files, columns: 3 });

/** The two pages of each everyday story that show what it is about: its own picture, and the second beside its words (once its search page is published). */
const STORY_PAGES: Record<string, [string, string]> = {
  abwechseln: ["schaukeln", "schwer"],
  allein: ["zipp", "geschafft"],
  anschnallen: ["klick", "fahren"],
  anziehen: ["kopf", "schnee"],
  aufwachen: ["schoss", "laecheln"],
  besuch: ["klotz", "hoch"],
  fest: ["zuviel", "buch"],
  fliegen: ["start", "meer"],
  geschenk: ["freut", "geben"],
  geschwister: ["finger", "laecheln"],
  gewitter: ["drinnen", "blitz"],
  hase: ["regal", "sofa"],
  hauen: ["wegnehmen", "stolz"],
  hoppel: ["erinnern", "alt"],
  hund: ["streicheln", "fragen"],
  kinderarzt: ["aaah", "atmen"],
  knie: ["halten", "kleben"],
  krallen: ["zaehlen", "morgen"],
  krank: ["stirn", "buch"],
  krankenhaus: ["pusten", "eis"],
  lotta: ["tschuess", "malen"],
  nachhause: ["tschuess", "schleichen"],
  pieks: ["aerztin", "teddyimpfen"],
  probieren: ["beissen", "papa"],
  schatten: ["hase", "schatten"],
  schwimmbad: ["blubber", "handtuch"],
  silvester: ["farben", "morgen"],
  sonnencreme: ["punkte", "nochmal"],
  stopp: ["haende", "brunostopp"],
  traum: ["halten", "malen"],
  troesten: ["streicheln", "freuen"],
  umzug: ["eigene", "wagen"],
  verreisen: ["kiesel", "zurueck"],
  verschieden: ["zug", "tunnel"],
  wiedergut: ["neu", "sagen"],
  wiederkommen: ["kommt", "kuss"],
  windel: ["geschafft", "buch"],
  wut: ["stampfen", "kuscheln"],
  zahnarzt: ["krokodilmund", "pause"],
  zuschauen: ["schauen", "buddeln"],
  zweizuhause: ["lieb", "blau"],
};

/** Stories whose pictures were painted with a pale border round them. */
const BORDERED = new Set(["wiedergut"]);

const everyday = () =>
  Object.fromEntries(
    EVERYDAY_STORIES.filter(({ id }) => STORY_PAGES[id]).flatMap(({ id }) => {
      const inset = BORDERED.has(id) ? 0.035 : undefined;
      const [own, second] = STORY_PAGES[id].map((page) => painted("everyday", `${id}-${page}`, inset));
      const path = `/alltagsgeschichten/${id}/`;
      // A story waiting for its pictures has no search page yet, so only its card's picture (the trophy room, the
      // book's words show it): its second comes with the page.
      return [[shareName(path), own], ...(isPublished(path) ? [[`${shareName(path)}-2`, second]] : [])];
    }),
  );

/** The day's picture that tells what the day is about, by the number of the little bear's day. */
const DAY_PAGES = ["1-3", "2-5", "3-3", "4-2", "5-4", "6-3", "7-1", "8-1", "9-4", "10-3", "11-3", "12-2", "13-2", "14-5", "15-3"];

const feelings = () => ({
  gefuehle: six(["baer-happy", "baer-sad", "baer-angry", "baer-scared", "baer-tired", "gefuehl-stolz"].map((name) => game("feelings", name))),
  ...Object.fromEntries(DAY_PAGES.map((page, i) => [`gefuehle-tag-${i + 1}`, painted("feelings", `tag${page}`)])),
  "gefuehle-traurig": painted("feelings", "gefuehl-traurig"),
  "gefuehle-wuetend": painted("feelings", "baer-angry"),
  "gefuehle-frust": painted("feelings", "puzzle-passiert"),
  "gefuehle-angst": painted("feelings", "night-passiert"),
  "gefuehle-freude": painted("feelings", "gefuehl-froh"),
  "gefuehle-muede": painted("feelings", "baer-tired"),
  "gefuehle-streit": painted("feelings", "hit-passiert"),
  "gefuehle-freunde": painted("feelings", "empathy-ende"),
  "gefuehle-igitt": painted("feelings", "broccoli-passiert"),
  "du-waehlst": painted("feelings", "grab-passiert"),
  "du-waehlst-2": painted("feelings", "envy-passiert"),
  "wie-gehts-dir": six(["wetter-sonne", "wetter-gewitter", "wetter-regen", "hilft-kuscheln", "hilft-toben", "hilft-trinken"].map((n) => game("feelings", n))),
  "wie-gehts-dir-gefuehl": painted("feelings", "wetter-sonne"),
  "wie-gehts-dir-brauche": six(
    ["brauche-trinken", "brauche-kuscheln", "brauche-toben", "brauche-essen", "brauche-ausruhen", "brauche-lied"].map((n) => game("feelings", n)),
  ),
  "was-ist-passiert": six(["eis-grund", "laufrad-grund", "kuchen-grund", "teddy-grund", "seifenblasen-grund", "oma-grund"].map((n) => game("cause", n))),
  "was-ist-passiert-2": painted("cause", "ballon-grund"),
  "mutmach-saetze": six(["courage", "team", "love", "mistakes", "glad", "try"].map((n) => game("encourage", n))),
  "mutmach-saetze-lied": painted("encourage", "glad"),
  "mutmach-saetze-vorlesen": painted("encourage", "love"),
  "mutmach-saetze-poster": painted("encourage", "courage"),
  "zum-ausdrucken": six(["together", "rebuild", "belong", "hand", "steps", "comfort-sit"].map((n) => game("printables", n))),
  "zum-ausdrucken-2": painted("printables", "again"),
});

/** The stories told in chapters, from their own pages. */
const chapters = () => ({
  abstillen: painted("milkchain", "kette-kette"),
  "abstillen-2": painted("milkchain", "kette-abend-buch"),
  "abstillen-kurz": painted("milkchain", "kette-tag-ab"),
  "abstillen-nachts": painted("nightmilk", "nacht-wasser"),
  "abstillen-nachts-2": painted("nightmilk", "nacht-winken"),
  "abstillen-abschied": painted("milkgoodbye", "fest-fest"),
  "abstillen-abschied-2": painted("milkgoodbye", "fest-immer"),
  flaeschchen: painted("bottlestory", "flasche-aussuchen"),
  "flaeschchen-2": painted("bottlestory", "flasche-kleckern"),
  "flaeschchen-kurz": painted("bottlestory", "flasche-schluck"),
  schnullerfee: painted("pacifierstory", "fee-kommt"),
  "schnullerfee-2": painted("pacifierstory", "fee-fort"),
  "schnullerfee-kurz": painted("pacifierstory", "fee-hase"),
  "schnullerfee-baum": painted("pacifiertree", "baum-rot"),
  "schnullerfee-baum-2": painted("pacifiertree", "baum-besuch"),
  "schnullerfee-baum-kurz": painted("pacifiertree", "baum-tschuess"),
  kita: painted("kitastory", "kita-ankommen"),
  "kita-2": painted("kitastory", "kita-toben"),
  "kita-kurz": painted("kitastory", "kita-hand"),
  "kita-tagesmutter": painted("childminder", "tm-hand"),
  "kita-tagesmutter-2": painted("childminder", "tm-wagen"),
  "kita-tagesmutter-kurz": painted("childminder", "tm-ankommen"),
  "haare-waschen": painted("hairstory", "haare-spiegel"),
  "haare-waschen-2": painted("hairstory", "haare-einwickeln"),
  "haare-waschen-kurz": painted("hairstory", "haare-jetzt"),
  "haare-waschen-dusche": painted("hairshower", "dusche-schaum"),
  "haare-waschen-dusche-2": painted("hairshower", "dusche-papa-fuesse"),
  "haare-waschen-dusche-kurz": painted("hairshower", "dusche-jetzt"),
  "grosses-bett": painted("bedstory", "bett-geschichte"),
  "grosses-bett-2": painted("bedstory", "bett-klettern"),
  "grosses-bett-eigenes-bett": painted("ownbed", "eigen-geschafft"),
  "grosses-bett-eigenes-bett-2": painted("ownbed", "eigen-eng"),
  "letztes-licht": painted("lastlight", "licht-still"),
  "letztes-licht-2": painted("lastlight", "licht-lichter"),
  "das-haus-schlaeft": painted("sleepyhouse", "schlafhaus-wach"),
  "das-haus-schlaeft-2": painted("sleepyhouse", "schlafhaus-gaehnen"),
  "wer-ist-wach": painted("nightwatch", "wach-draussen"),
  "wer-ist-wach-2": painted("nightwatch", "wach-zeigen"),
  "schnee-deckt-zu": painted("snowblanket", "schnee-knirschen"),
  "schnee-deckt-zu-2": painted("snowblanket", "schnee-flocken"),
});

/** Where a Lebendige Bilder picture is shown close up when its busiest part (`bestCut`) cuts heads off or misses what it is about. */
const CLOSE_AT: Record<string, { x: number; y: number; size: number }> = {
  // The bath with the child in it.
  badezimmer: { x: 0.25, y: 0.4, size: 0.58 },
  // The doctor with the child on the couch.
  kinderarzt: { x: 0.74, y: 0.42, size: 0.6 },
  // The whale, the submarine and the wreck.
  unterwasser: { x: 0.3, y: 0.32, size: 0.62 },
  // The giraffe with its head, the zebra and the elephants.
  zoo: { x: 0.36, y: 0.34, size: 0.66 },
  // The long neck and the green dinosaur whole.
  dinotal: { x: 0.74, y: 0.5, size: 0.72 },
  // The trolley and the till.
  supermarkt: { x: 0.64, y: 0.66, size: 0.6 },
};

/** The pictures of Lebendige Bilder: the whole picture, and a part of it close up. */
const scenes = () =>
  Object.fromEntries(
    SCENES.flatMap((id) => [
      [`bilder-${id}`, { shoot: `/bilder/${id}/` }],
      [`bilder-${id}-2`, { shoot: `/bilder/${id}/`, close: CLOSE_AT[id] ?? 0.5 }],
    ]),
  );

const SCENES = [
  ...["baustelle", "stadt", "bauernhof", "hof", "zoo", "unterwasser", "badezimmer", "wald", "feuerwache", "weltall", "spielplatz", "kueche"],
  ...["supermarkt", "flughafen", "winterbaustelle", "kita", "kinderarzt", "strand", "dinotal", "gutenacht", "winter", "herbst", "ostern"],
];

/** Each level of the game at `path`, pictured as it plays; `own` says what a level needs besides. */
const levels = (path: string, all: Omit<Shot, "shoot">, own: Record<string, Partial<Shot>> = {}) =>
  Object.fromEntries((LEVEL_IDS[path] ?? []).map((id) => [shareName(`${path}${id}/`), { shoot: `${path}${id}/`, ...all, ...own[id] }]));

/** Turns every long run of a timer to `share` of its time and holds it there. */
const timerAt = (share: number) => async (cdp: Cdp) => {
  await evaluate(
    cdp,
    `(() => { for (const a of document.getAnimations()) { const t = a.effect.getTiming(); if (typeof t.duration === "number" && t.duration > 30000) { a.currentTime = (t.delay || 0) + t.duration * ${share}; a.pause(); } } return true; })()`,
  );
  await sleep(500);
};

/** Presses these keys one after another, as a child does, and waits until what they brought stands. */
const keys =
  (pressed: string, wait = 2000) =>
  async (cdp: Cdp) => {
    for (const key of pressed) {
      await press(cdp, key);
      await sleep(wait);
    }
  };

/** Starts a machine (any key) and waits `seconds`, until the part of it that tells most is in the picture. */
const runFor = (seconds: number) => keys(" ", seconds * 1000);

/** Walks on `steps` times, as a child does with any key, to where someone waits for something from the backpack. */
const walk = (steps: number) => keys(" ".repeat(steps), 4500);

/** Types `word` as quickly as a child hammers, pictured while all of its letters still float there. */
const typed = (word: string) => async (cdp: Cdp) => {
  for (const key of word) {
    await press(cdp, key);
    await sleep(90);
  }
  await sleep(150);
};

/** Holds everything where `play` left it: what it set off is gone again before the picture is taken. */
const still = (play: (cdp: Cdp) => Promise<unknown>) => async (cdp: Cdp) => {
  await play(cdp);
  await evaluate(cdp, "document.getAnimations().forEach((a) => a.pause()); true");
};

const MACHINE_OVER = ".marble-pause-button, .marble-rewind-button, .run-space, .run-up";
const FILM_OVER = ".fm-strip, .fm-pause";
const TIMER_OVER = ".tm-shown, .tm-bar, .tm-pause-button";
const ANIMALS_OVER = ".ap-name, .ap-topic";
const TOGETHER_OVER = ".tg-topic, .tg-name";

const drawn = (): Record<string, Recipe> => ({
  ...scenes(),
  // The game's own camera, not the whole long world: a machine's links stand big enough to be made out only there.
  ...levels(
    "/kettenreaktion/",
    { hide: MACHINE_OVER },
    {
      water: { wait: 8000, play: runFor(4) },
      machine: { play: runFor(4) },
      kitchen: { play: runFor(18) },
      garden: { play: runFor(3) },
      topple: { play: runFor(18) },
      building: { play: runFor(4) },
      circus: { play: runFor(8) },
      space: { play: runFor(4) },
      light: { play: runFor(10) },
      bath: { play: runFor(10) },
      farm: { play: runFor(4) },
      night: { play: runFor(4) },
      tidy: { play: runFor(4) },
      carwash: { play: runFor(24) },
      sneeze: { play: runFor(18) },
    },
  ),
  ...levels(
    "/kleine-abenteuer/",
    { wait: 4000, hide: FILM_OVER },
    {
      // The trails: walked on to the animal that wishes for something, the long ground in front cut off.
      ...Object.fromEntries(
        ["lok", "picknick", "sandburg", "floss", "schneemann"].map((id) => [id, { wait: 5000, play: walk(3), close: { x: 0.56, y: 0.42, size: 0.8 } }]),
      ),
      ...Object.fromEntries(["ball", "ballon", "drachen"].map((id) => [id, { wait: 5000, play: walk(4), close: { x: 0.56, y: 0.42, size: 0.8 } }])),
      katze: { wait: 5000, play: walk(4) },
      // The films past their first picture: the machine, the baker, the burning house, the bicycle's fall.
      haus: { wait: 14_000, play: keys("1", 16_000) },
      baecker: { wait: 15_000 },
      garten: { wait: 10_000 },
      feuerwehr: { wait: 14_000, play: keys("2", 21_000) },
      krankenwagen: { wait: 14_000, play: keys("1", 21_000) },
    },
  ),
  ...levels(
    "/timer/",
    { hide: TIMER_OVER, play: timerAt(0.25) },
    {
      apple: { play: timerAt(0.85) },
      flower: { play: timerAt(0.85) },
      sunset: { play: timerAt(0.9) },
      tidysong10: { play: timerAt(0.6) },
      caterpillar: { close: { x: 0.45, y: 0.42, size: 0.8 } },
      // Its lift at the bottom, where the house stands round it.
      jump: { play: timerAt(0) },
    },
  ),
  // Tapsi waving hello on the friend who carries the story, or in the middle of a movement.
  ...levels(
    "/abenteuer/",
    { hide: ".adventure-outline, .adventure-route" },
    {
      schatzinsel: { play: (cdp) => stepInto(cdp, 1) },
      wolkenreise: { play: (cdp) => stepInto(cdp, 1) },
      feuerwehr: { play: PLAYS["adventure/feuerwehr"] },
    },
  ),
  abenteuer: { shoot: "/abenteuer/schatzinsel/", hide: ".adventure-outline, .adventure-route", play: (cdp) => stepInto(cdp, 3) },
  kettenreaktion: six(["garden", "kitchen", "space", "snowtrack", "farm", "circus"].map((id) => `share:kettenreaktion-${id}`)),
  "kleine-abenteuer": six(["feuerwehr", "haus", "drachen", "lok", "gutenacht", "pfuetzen"].map((id) => `share:kleine-abenteuer-${id}`)),
  timer: six(["timer-disc", "timer-candle", "timer-flower", "timer-caterpillar", "timer-pizza", "timer-blocks"].map((name) => `share:${name}`)),
  bilder: six(["bauernhof", "feuerwache", "unterwasser", "zoo", "weltall", "strand"].map((id) => preview("games/scenes", id))),
  // What the round is about and its choices, without the empty room round them.
  tiere: { shoot: "/tiere/", hide: ANIMALS_OVER, seed: 78, close: { x: 0.5, y: 0.56, size: 0.84 } },
  "tiere-2": { shoot: "/tiere/", hide: ANIMALS_OVER, seed: 5, close: { x: 0.5, y: 0.56, size: 0.84 } },
  zusammen: { shoot: "/zusammen/", hide: TOGETHER_OVER, seed: 20, close: { x: 0.5, y: 0.54, size: 0.88 } },
  "zusammen-2": { shoot: "/zusammen/", hide: TOGETHER_OVER, seed: 7, close: { x: 0.5, y: 0.54, size: 0.88 } },
  schatten: { shoot: "/schatten/", hide: ".sh-name", seed: 204, close: { x: 0.5, y: 0.62, size: 0.76 } },
  "schatten-2": { shoot: "/schatten/", hide: ".sh-name", seed: 9, close: { x: 0.5, y: 0.6, size: 0.8 } },
  socken: { shoot: "/socken/", play: PLAYS["components/socken"] },
  "socken-2": { shoot: "/socken/", seed: 3 },
  drauflos: { shoot: "/drauflos/", near: 1.7, play: still(PLAYS["plakat/drauflos"]) },
  "drauflos-2": { shoot: "/drauflos/", near: 1.7, seed: 11, play: still(typed("hello")) },
  buchstaben: { shoot: "/buchstaben/", play: keys("a"), close: { x: 0.5, y: 0.52, size: 0.8 } },
  "buchstaben-2": { shoot: "/buchstaben/", play: keys("b"), close: { x: 0.5, y: 0.52, size: 0.8 } },
  zaehlen: { shoot: "/zaehlen/", play: keys("3", 4500), close: { x: 0.5, y: 0.54, size: 0.66 } },
  "zaehlen-2": { shoot: "/zaehlen/", play: keys("5", 6500), close: { x: 0.5, y: 0.5, size: 0.74 } },
  zaehlturm: { shoot: "/zaehlturm/", play: PLAYS["components/zaehlturm"] },
  "zaehlturm-2": { shoot: "/zaehlturm/", play: keys("aaaaa", 1100) },
  mitmachen: { shoot: "/mitmachen/", play: keys("3") },
  "mitmachen-2": { shoot: "/mitmachen/", play: keys("5") },
  woerter: { shoot: "/woerter/", seed: 1, close: { x: 0.5, y: 0.5, size: 0.74 } },
  "woerter-2": { shoot: "/woerter/", seed: 2, close: { x: 0.5, y: 0.5, size: 0.74 } },
  "gross-klein": { shoot: "/gross-klein/", seed: 1 },
  "gross-klein-2": { shoot: "/gross-klein/", seed: 2 },
  zaehne: {
    shoot: "/zaehne/",
    hide: ".teeth-controls, .teeth-progress",
    play: PLAYS["pinnwand/zaehne-seite"],
    close: { x: 0.5, y: 0.5, size: 0.94 },
  },
  "zaehne-2": { shoot: "/zaehne/", hide: ".teeth-controls, .teeth-progress", wait: 9000, close: { x: 0.5, y: 0.5, size: 0.94 } },
  toepfchen: painted("potty", "fox-sitzen"),
  "toepfchen-2": painted("potty", "fox-party"),
  belohnungstafel: painted("rewards", "tafel"),
  "belohnungstafel-2": row("grund-meadow", ["aufgabe-zaehne", "aufgabe-aufraeumen", "stern-halten", "belohnung-eis"]),
  tagesplan: row("grund-sunny", ["schritt-aufstehen", "aufgabe-anziehen", "schritt-fruehstueck", "schritt-kita"]),
  "tagesplan-2": {
    shoot: "/tagesplan/",
    hide: ".rw-topbar > *, .page-corner, .menu-fullscreen",
    storage: { "tinytaps.planner.v1": { plans: [PIN_PLAN], current: PIN_PLAN.id, print: { orientation: "auto", color: true } } },
  },
  "wie-lange-warten": row("grund-sky", ["nacht-fuechsin", "nacht-baer", "nacht-zusammen", "schritt-geburtstag"]),
  "wie-lange-warten-2": row("grund-sea", ["nacht-mond", "nacht-zusammen", "schritt-urlaub"]),
});

const row = (ground: string, things: string[]): Row => ({ ground: game("rewards", ground), row: things.map((name) => game("rewards", name)) });

const cover = (id: string) => `src/components/bilder/cover-${id}.webp`;

const books = (): Record<string, Book> => ({
  "spiele-lebendige-welten": { cover: cover("lebendige-welten"), beside: ["share:bilder-bauernhof", "share:kettenreaktion-garden"] },
  "spiele-gefuehle": { cover: cover("gefuehle"), beside: [game("feelings", "gefuehl-froh"), game("feelings", "grab-passiert")] },
  "spiele-buchstaben-zahlen": { cover: cover("buchstaben-zahlen"), beside: ["share:buchstaben", "share:zaehlen"] },
  "spiele-zuordnen": { cover: cover("zuordnen"), beside: ["share:tiere", "share:socken"] },
});

/**
 * Every recipe by its picture's name. A source `share:<name>` is another share picture, so those are made first
 * (tools/share.ts).
 */
export const SHARE_SOURCES: Record<string, Recipe> = {
  ...everyday(),
  alltagsgeschichten: six(
    ["pieks-aerztin", "gewitter-drinnen", "umzug-eigene", "hund-streicheln", "krank-stirn", "fest-zuviel"].map((n) => game("everyday", n)),
  ),
  ...feelings(),
  ...chapters(),
  ...drawn(),
  ...books(),
};
