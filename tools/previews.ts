import { existsSync, mkdirSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { EVERYDAY_STORIES, pagesOf } from "../src/games/everyday/stories";
import { type Cdp, evaluate, launchChrome, open, siteUrl, sleep } from "./chrome";

// `bun run previews`: the pictures on the menus' cards and lines (user request, November 2026: pictures from the
// games instead of emojis). It opens each card in headless Chrome as a child would, waits until the game stands, and
// keeps a 3 : 2 cut of the picture as a small webp in the game's `vorschau/` folder – a still image the menus show at
// no cost, where the game's own svg in every card would make a phone draw them all. A card shows it over nearly its
// whole face, a table of contents' line as a rounded rectangle (`CardPicture`, user feedback, November 2026).
//
//   bun run previews                   build, then picture every card of every menu below
//   bun run previews marbles           only the menus whose folder or address contains "marbles"
//   bun run previews --url http://…    picture a server that already runs (the dev server's DevTag is hidden like every overlay;
//                                      Die Schatzinsel's card needs it, to jump to its moment with `__adventure`)
//   bun run previews --no-build        picture the out/ that is there
//   bun run previews --shots <dir>     also keep each whole window there, to see why a cut lies where it does
//   bun run previews --video           the big pictures of the games the videos' outro shows (`VIDEO_GAMES`)
//   bun run previews --pinnwand        the photos of the outro „Pinnwand“ that are no menu's picture (`PIN_PHOTOS`)
//   bun run previews plakat            only the posters of the shelf's toys (`POSTERS`)
//
// Look at every new picture before committing it: a card whose game starts with a dark screen, a loading slip or a
// story's first words gets a cut of its own in CUTS, or a later moment in WAIT.
//
// A game that draws the child (Kleine Abenteuer) is pictured twice: as the boy into `vorschau/`, then with „Mädchen“
// chosen into `vorschau-maedchen/` beside it (`Menu.girl`, `GIRL_LINES`), which the menus show for a girl
// (`useFigurePictures`). A girl's picture that looks like the boy's (the child not in sight) is not kept.

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const option = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const filters = args.filter((a, i) => !a.startsWith("--") && !["--url", "--shots"].includes(args[i - 1]));
/** Only the videos' big pictures (`VIDEO_GAMES`), not the menus'. */
const video = flag("video");
/** Only the outro „Pinnwand“'s own photos (`PIN_PHOTOS`). */
const pinboard = flag("pinnwand");
/** Where to keep each whole window pictured too, to see why a cut lies where it does. */
const shots = option("shots");

/** The window the games are pictured in: a tablet, where every game shows its whole picture. */
const SCREEN = { width: 1024, height: 768, scale: 2 };
/** The pictures' size in pixels, `PREVIEW_SIZE` in GameCard.tsx: 3 : 2, like a card, sharp enough on most screens. */
const SIZE = { width: 480, height: 320 };
/** Width over height of every cut. */
const ASPECT = SIZE.width / SIZE.height;

/** A menu whose cards get pictures: its address and the folder they go to, `<card's data-mode>.webp`. */
interface Menu {
  path: string;
  dir: string;
  /** How many choices the menu's level row has that show other cards (Gefühle: days, feelings): each is pictured. */
  levels?: number;
  /**
   * Run in the page before each picture, where a game's start shows too little of it: brings more into sight and
   * returns the part of the window to look in (CSS pixels), whose busiest part becomes the picture.
   */
  prepare?: string;
  /** Where the cards' pictures with the child as a girl go, for a game that draws the child (`useFigurePictures`). */
  girl?: string;
}

/**
 * Kettenreaktion's worlds are much bigger than the screen, and the camera starts in a corner of sky: this shows the
 * whole world (`.marble-camera`, moved only by its transform) in the window and returns where it lies, so the picture
 * is the busiest part of it – where the machines stand.
 */
const WHOLE_WORLD = `(() => {
  // Its size before the camera's transform, as cameraLayer sets it (an svg has no offsetWidth).
  const size = (e) => [parseFloat(e.style.width) || 0, parseFloat(e.style.height) || 0];
  const world = [...document.querySelectorAll(".marble-camera")].sort((a, b) => size(b)[0] * size(b)[1] - size(a)[0] * size(a)[1])[0];
  if (!world) return null;
  const style = document.createElement("style");
  style.textContent = ".marble-camera { transform: var(--preview-fit) !important; }";
  document.head.append(style);
  const box = world.parentElement.getBoundingClientRect();
  const [w, h] = size(world);
  const s = Math.min(1, box.width / w, box.height / h);
  const x = (box.width - w * s) / 2;
  const y = (box.height - h * s) / 2;
  world.style.setProperty("--preview-fit", \`translate(\${x}px, \${y}px) scale(\${s})\`);
  return { x: box.left + x, y: box.top + y, width: w * s, height: h * s };
})()`;

/** Every menu with mode cards (`GameShell previews`, `GameCard picture`). A new one goes here and imports its folder. */
const MENUS: Menu[] = [
  { path: "/bilder/", dir: "src/games/scenes/vorschau" },
  { path: "/kettenreaktion/", dir: "src/games/marbles/vorschau", prepare: WHOLE_WORLD },
  { path: "/kleine-abenteuer/", dir: "src/games/elevator/vorschau", girl: "src/games/elevator/vorschau-maedchen" },
  { path: "/abenteuer/", dir: "src/games/adventure/vorschau" },
  { path: "/gefuehle/", dir: "src/games/feelings/vorschau", levels: 2 },
  { path: "/wie-gehts-dir/", dir: "src/games/feelings/vorschau" },
  { path: "/alltagsgeschichten/", dir: "src/games/everyday/vorschau" },
];

/** The books whose table of contents gets pictures (`BookContents`), in `src/components/vorschau/<book id>.webp`. */
const BOOKS = ["lebendige-welten", "gefuehle", "zuordnen", "buchstaben-zahlen"];
const BOOK_DIR = "src/components/vorschau";
/** The tables of contents' lines whose game draws the child, pictured again as a girl into `GIRL_BOOK_DIR`. */
const GIRL_LINES = ["/kleine-abenteuer/"];
const GIRL_BOOK_DIR = "src/components/vorschau-maedchen";

/**
 * The games the YouTube videos' outro shows big in the middle (`src/video/outro/content.ts`, `GALLERY`), by address,
 * pictured as their table of contents' line is (the same `keyOf`, so CUTS, PLAYS and WHOLE apply) but at
 * `VIDEO_SIZE` into `VIDEO_DIR`, named by their key („zaehne.webp“): a menu's 480 × 320 picture, a third of the
 * screen in the video, was blurred. A game with painted pictures of its own (the stories, Gefühle) shows one of those
 * there instead. No picture may hold words: one picture serves the video in every language.
 */
const VIDEO_GAMES: Record<string, { href: string; hide?: string }> = {
  // Its face big, without the song's bar and buttons at its side.
  zaehne: { href: "/zaehne/", hide: ".teeth-controls, .teeth-progress" },
  // The six candles linked by their fuses, a picture to wait with that shows its whole chain from the start, rather than
  // the first card's bare red disc (the train shown here was taken out, 25 November 2026), without the minutes in its
  // corner nor the bar and its pause button along the bottom.
  timer: { href: "/timer/candle/", hide: ".tm-shown, .tm-bar, .tm-pause-button" },
  bilder: { href: "/bilder/" },
  // The animal and its choices without their names and the round's question.
  tiere: { href: "/tiere/", hide: ".ap-name, .ap-topic" },
  kettenreaktion: { href: "/kettenreaktion/" },
  "kleine-abenteuer": { href: "/kleine-abenteuer/" },
};
const VIDEO_DIR = "src/video/outro/bilder";
/** The videos' pictures: 3 : 2 like the menus', as big as the outro shows them on its 1920 × 1080 canvas. */
const VIDEO_SIZE = { width: 1200, height: 800 };

/** A photo of the outro „Pinnwand“ made here (`PIN_PHOTOS`). */
interface PinPhoto {
  href: string;
  /** The menu's line it repeats, by `keyOf` („components/tiere“): its seed, its cut and its play; else its own key, „pinnwand/<name>“. */
  key?: string;
  /** What else lies over it and is hidden. */
  hide?: string;
  /** What `HIDE_OVERLAYS` hides that stays here (Gefühle's choices keep their names, so each language has its photo). */
  show?: string;
  /** The app language it is pictured in (German by default). */
  language?: string;
  /** Only what this element shows is pictured (the Tagesplan's day, not its heading, buttons and panels round it). */
  area?: string;
  /** What is stored before the page opens (a plan made already), taken out again afterwards. */
  storage?: Record<string, unknown>;
}

/** The app languages, `APP_LANGUAGES` in src/lib/language.ts (`pinboard.test.ts` checks the outro has a photo in each). */
const LANGUAGES = ["de", "en", "zh", "hi", "es", "ar", "ru"];

/** One step of `PIN_PLAN`: a catalogue card in the part of the day it belongs to. */
const pinStep = (catalog: string, emoji: string, part: "morning" | "evening", extra = {}) => ({ id: `${catalog}@${part}`, emoji, catalog, part, ...extra });

/** The Tagesplan pictured for the board (`Plan` in src/games/rewards/plan.ts): „Früh & Abend“, the shelf calendar's two bands. */
const PIN_PLAN = {
  id: "pinnwand",
  template: "mein-tag",
  view: "day",
  childName: "",
  title: "Mein Tag",
  days: [
    [pinStep("anziehen", "👕", "morning"), pinStep("fruehstueck", "🥣", "morning"), pinStep("vorlesen", "📖", "evening"), pinStep("schlafen", "😴", "evening")],
  ],
  same: true,
  theme: "sonne",
  examples: true,
  reward: null,
  dayParts: 2,
};

/**
 * The photos of the outro „Pinnwand“ that are no menu's picture (`PINBOARD` in src/video/outro/content.ts, chosen by the
 * user on 28 November 2026), by their file in `PIN_DIR`, cut round all they show (`WHOLE`) at `PIN_SIZE`: Zähne
 * putzen's mouth seen from the side, the Timer's red disc a quarter round, Gefühle's first day at its second page with
 * the two choices (one photo per language, their names stay), the Tagesplan's day in its two parts (`PIN_PLAN`), and the campfire round of the menus' pictures
 * (the same seed) without their words. A play of its own is `PLAYS["pinnwand/<name>"]`.
 */
const PIN_PHOTOS: Record<string, PinPhoto> = {
  "zaehne-seite": { href: "/zaehne/", hide: ".teeth-controls, .teeth-progress" },
  "timer-scheibe": { href: "/timer/disc/", hide: ".tm-shown, .tm-bar, .tm-pause-button" },
  ...Object.fromEntries(
    LANGUAGES.map((language) => [`gefuehle-${language}`, { href: "/gefuehle/tag-1/?seite=2", key: "pinnwand/gefuehle", show: ".fg-caption", language }]),
  ),
  zusammen: { href: "/zusammen/", key: "components/zusammen", hide: ".tg-topic, .tg-name" },
  // The Tagesplan's day in two parts, morning done (its example ticks), the evening's first card to do: its rows only.
  zeitplan: { href: "/tagesplan/", area: ".pl-dayview", storage: { "tinytaps.planner.v1": { plans: [PIN_PLAN] } } },
};
const PIN_DIR = "src/video/outro/pinnwand";
/** Twice the size a photo is shown on the board (312 × 208 of the 1920 × 1080 canvas), so it stays sharp. */
const PIN_SIZE = { width: 624, height: 416 };

/**
 * The posters of the shelf's toys (`ToyPoster` in Bookshelf.tsx, user request, 24 November 2026), by the file they
 * go to: a big square picture of the game in the middle of play, in a window of `POSTER_WINDOW` cut to the play area's
 * square at its foot. „Tap Magic“ shows a firework, a number with as many shapes round it and a letter at once – what
 * the toy does, where a card's single moment would show only one of them.
 */
const POSTERS: Record<string, { href: string; play: (cdp: Cdp) => Promise<void> }> = {
  "src/components/bilder/plakat-drauflos.webp": {
    href: "/drauflos/",
    play: async (cdp) => {
      // A key pressed with chance fixed for its first calls. The first surprise of a fresh bag is a firework when the
      // shuffle's chance always says „stay“ (`TAP_AWAY_SURPRISES.bag[0]`): two calls place it (`freeSpot`), one fewer
      // than the bag holds kinds shuffle (37 for 24 kinds and the fireworks twice more – a new kind needs one more here,
      // a new firework kind three, or the poster shows another surprise), then its warm palette in two rings of round
      // sparks. The four comes blue with yellow hearts round it at the bottom right, the B orange at the bottom left
      // (colour, then the two calls of `freeSpot`), so the poster is the same each time and nothing is cut off.
      const pressFixed = (key: string, code: string, fixed: number[]) =>
        evaluate(
          cdp,
          `(() => {
            const real = Math.random;
            const fixed = ${JSON.stringify(fixed)};
            Math.random = () => (fixed.length ? fixed.shift() : real());
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "${key}", code: "${code}", bubbles: true }));
            Math.random = real;
            return true;
          })()`,
        );
      await pressFixed("-", "Minus", [0.45, 0.3, ...Array(37).fill(0.9999), 0, 0.25, 0]);
      await sleep(250);
      await pressFixed("4", "Digit4", [0.4, 0.9, 0.15, 0.78, 0.8]);
      await sleep(250);
      await pressFixed("b", "KeyB", [0.15, 0.15, 0.85]);
      await sleep(350);
    },
  },
};
/** The window a poster's game plays in: upright, so the play area's square holds everything at a big size. */
const POSTER_WINDOW = { width: 600, height: 680 };
/** A poster's picture in pixels: square, sharp on the shelf of a big screen. */
const POSTER_SIZE = { width: 480, height: 480 };

/** Pictures each poster of `POSTERS` that `wanted` asks for. */
async function picturePosters(cdp: Cdp, base: string, wanted: (text: string) => boolean) {
  for (const [file, { href, play }] of Object.entries(POSTERS).filter(([file, { href }]) => wanted(`${file} ${href}`))) {
    console.log(`${href} (Plakat)`);
    await cdp.send("Emulation.setDeviceMetricsOverride", { ...POSTER_WINDOW, deviceScaleFactor: SCREEN.scale, mobile: false });
    await open(cdp, `${base}${href}`);
    await sleep(2500);
    await play(cdp);
    await evaluate(cdp, HIDE_OVERLAYS);
    const area = await evaluate<Area>(
      cdp,
      `(() => { const r = document.querySelector(".tw-play").getBoundingClientRect(); const side = Math.min(r.width, r.height) * 0.94; return { x: r.left + (r.width - side) / 2, y: r.bottom - side - r.width * 0.03, width: side, height: side }; })()`,
    );
    const shot = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png", clip: { ...area, scale: 1 } });
    if (shots) await Bun.write(join(shots, `${file.split("/").at(-1)?.replace(".webp", "")}.png`), Buffer.from(shot.data, "base64"));
    await sharp(Buffer.from(shot.data, "base64")).resize(POSTER_SIZE.width, POSTER_SIZE.height).webp({ quality: 80 }).toFile(file);
    console.log(`  ${file}`);
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: SCREEN.width, height: SCREEN.height, deviceScaleFactor: SCREEN.scale, mobile: false });
  }
}

/** Where the tables of contents' pictures go: smaller in the line than on a card, so they are cut closer (`ZOOMED`). */
const isBook = (file: string) => file.startsWith(BOOK_DIR);

/** What CUTS and WAITS know a picture by: its game's folder and its id, „marbles/topple“ (a book's line: „components/…“). */
const keyOf = (file: string) =>
  file
    .split("/")
    .filter((part) => !/^vorschau(-maedchen)?$/.test(part))
    .slice(-2)
    .join("/")
    .replace(/\.webp$/, "");

/**
 * Where the cut lies, by `keyOf`: its middle as a share of the window's width and height, and its height as a share of
 * the window's height (its width is `ASPECT` times that). By default it is the busiest part of the window (or of what
 * the menu's `prepare` returns); one given here also skips `prepare`.
 */
const CUTS: Record<string, { x: number; y: number; size: number }> = {
  // The clothesline with the pairs hung on it (`PLAYS`), not the floor.
  "components/socken": { x: 0.39, y: 0.2, size: 0.58 },
  // The shelf with its red, yellow and blue marble, what the child picks from, rather than the run's empty middle.
  "marbles/colortrack": { x: 0.28, y: 0.25, size: 0.5 },
  // Die Schatzinsel's card is the whole screen at its moment (`PLAYS`), as the outro's board shows it too.
  "adventure/schatzinsel": { x: 0.5, y: 0.5, size: SCREEN.width / ASPECT / SCREEN.height },
};

/**
 * Cut round everything the window shows (each clear edge in it), however big that is, by `keyOf`: where the parts of
 * a game's picture stand far apart and the busiest part would cut one off (user feedback, November 2026: Frei tippen's
 * „A“, its monkey and „Affe“ whole and in the middle; Zählen's number and all its things; Mitmachen's number and the
 * fox hopping it; the animal with the right thing and a wrong one beside it).
 */
const WHOLE = new Set([
  "components/buchstaben",
  "components/zaehlen",
  "components/zaehlturm",
  "components/mitmachen",
  "components/gross-klein",
  "components/tiere",
  // The families' heads by the campfire, and the fire whose shadow is shown, whole (user feedback, 28 November 2026).
  "components/zusammen",
  "components/schatten",
]);

/**
 * A seed for `Math.random` by `keyOf`, where a game deals its round at random: the same round at every run, so a
 * menu's picture stays the one the user saw and the outro's board can show that very round (user request, 28 November
 * 2026; found by trying seeds one after another until the round came).
 */
const SEEDS: Record<string, number> = {
  // The hen, with honey and corn to choose from.
  "components/tiere": 78,
  // The fox and bear families by the campfire, the flame to light it among the choices.
  "components/zusammen": 20,
  // The fire's shadow.
  "components/schatten": 204,
};

/** Makes `Math.random` start from `seed` in every page opened from now on (mulberry32); returns what ends it. */
async function seedRandom(cdp: Cdp, seed: number | undefined): Promise<() => Promise<void>> {
  if (seed === undefined) return async () => {};
  const { identifier } = await cdp.send<{ identifier: string }>("Page.addScriptToEvaluateOnNewDocument", {
    source: `(() => { let a = ${seed} >>> 0; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })()`,
  });
  return async () => void (await cdp.send("Page.removeScriptToEvaluateOnNewDocument", { identifier }));
}

/**
 * A part of the window shown alone, by `keyOf`, in CSS pixels: cut out and set into a blurred copy of itself widened
 * to 3 : 2, its sides fading into it, so it fills the picture. (Bewegungsabenteuer's line showed its dark dancer so,
 * until it took Die Schatzinsel's card instead, `SAME_AS`.)
 */
const ALONE: Record<string, Area> = {};

/**
 * A table of contents' line that shows the picture of one of its game's cards instead of being pictured itself, by
 * `keyOf`: copied from that card's file once the menus are pictured. Bewegungsabenteuer's line shows Die Schatzinsel's
 * card, the whole screen with Tapsi and the dancer in its corner (user request, 29 November 2026).
 */
const SAME_AS: Record<string, string> = {
  "components/abenteuer": "src/games/adventure/vorschau/schatzinsel.webp",
  // „Du wählst“, a menu of three games, shows its first card's game, „Alltagssituationen“ („Wie verhalten?“).
  "components/du-waehlst": "src/components/vorschau/gefuehle.webp",
};

/**
 * Games standing as cards under another game of a book (`Game.under`): no line of their own in its table of contents,
 * yet pictured as one, since the menu above them shows that picture on its card (`src/games/choose`), by its book.
 */
const UNDER: Record<string, string[]> = {
  gefuehle: ["/gefuehle/", "/was-ist-passiert/", "/wie-gehts-dir/"],
};

/**
 * What a child does before the picture, by `keyOf`: the keyboard games wait for a key on an empty page („Drück eine
 * Taste!“), and only then show what they are about; others show their best only after playing a while.
 */
const PLAYS: Record<string, (cdp: Cdp) => Promise<void | false>> = {
  // An everyday story's card shows its cover page's picture (`EverydayStory.cover`), never its first page with its words.
  ...Object.fromEntries(
    EVERYDAY_STORIES.map((story) => [
      `everyday/${story.id}`,
      async (cdp: Cdp) => {
        const page = pagesOf(story).findIndex((p) => p.id === story.cover) + 1;
        await evaluate(cdp, `location.replace(location.pathname + "?seite=${page}"); true`);
        await sleep(2500);
      },
    ]),
  ),
  "components/buchstaben": async (cdp) => {
    await press(cdp, "a");
    await sleep(2000);
  },
  // Three things, counted in one by one, then the digit: small enough to stand whole beside it.
  "components/zaehlen": async (cdp) => {
    await press(cdp, "3");
    await sleep(4500);
  },
  // The house's first floor of dressed blocks (ears, headphones, crown …) under its beam, the second floor begun, and the
  // next block hanging on the hook with its question mark.
  "components/zaehlturm": async (cdp) => {
    // The game goes on where the last visit stopped: start again at 1 for each picture.
    await evaluate(cdp, `localStorage.removeItem("tinytaps.tower.v1"); location.replace(location.pathname + "?seite=1"); true`);
    await sleep(2500);
    for (let i = 0; i < 15; i++) {
      await press(cdp, "a");
      await sleep(1100);
    }
    await sleep(1500);
  },
  "components/mitmachen": async (cdp) => {
    await press(cdp, "3");
    await sleep(2000);
  },
  // The other stories likewise show a station in the middle of play, not their empty opening: Tapsi paddling on Ole
  // (Die Schatzinsel's fourth step), Tapsi on Wolle tapping the balloons (Die Wolkenreise's fourth).
  // Die Schatzinsel: the whole screen 13.55 s in, where the long version shows 7:11 still to come (6:44 before it rowed away; user request, 28
  // November 2026: the card and the outro's board show this moment) – opening and hello are alike in all three lengths,
  // so the moment is too, whichever length is stored. Only the dev server has `__adventure` to jump there: a built site
  // keeps the card's picture. Tapsi's arm is out to the side there, waving to Kiki, as on the picture the user chose.
  "adventure/schatzinsel": (cdp) => storyAt(cdp, 13.55),
  "adventure/wolkenreise": (cdp) => stepInto(cdp, 3),
  // Fire Rescue: Tapsi on Robo spraying the smoky windows with the hose, not the empty house of the opening (the fifth
  // step, after the pump).
  "adventure/feuerwehr": (cdp) => stepInto(cdp, 5),
  // Snowy Forest: Tapsi on Zippy throwing snowballs at the snow in front of the bird houses' doors (the third step), 2 s
  // into the movement, not the opening's empty forest. Dev server only, like Die Schatzinsel's.
  "adventure/winterwald": (cdp) => movementAt(cdp, 2, 2),
  // A film's opening is often an empty place where its machines are still to come: „We build a house“ shows the digger
  // digging the hole (a key taps the spot shown, once the first line is said), not the empty building site.
  "elevator/haus": async (cdp) => {
    await sleep(7500);
    await press(cdp, "x");
    await sleep(4000);
  },
  // Many pairs on the line (user feedback, November 2026): three washes hung whole, so the game takes the child to
  // four pairs with patterns, and of those all but one.
  "components/socken": (cdp) => hangSocks(cdp, 3),
  // The open mouth from the side at the outer side of the teeth, the brush in the middle of them.
  // The mouth from the side, halfway along the left outside's teeth: ↓ jumps a part on, never a tap, which would land
  // on the picture (the controls are hidden by then) and pause it.
  "pinnwand/zaehne-seite": async (cdp) => {
    for (let k = 0; k < 12 && !(await evaluate<boolean>(cdp, `!!document.querySelector(".teeth-segment.outer.now")`)); k++) {
      await press(cdp, "ArrowDown");
      await sleep(600);
    }
    await until(cdp, `parseFloat(document.querySelector(".teeth-segment.outer.now > span")?.style.getPropertyValue("--done") ?? "0") >= 0.5`, 30_000);
  },
  // The red disc a quarter round, still: every long animation of the run stands at a quarter of it.
  "pinnwand/timer-scheibe": async (cdp) => {
    await evaluate(
      cdp,
      `(() => { for (const a of document.getAnimations()) { const t = a.effect.getTiming(); if (typeof t.duration === "number" && t.duration > 30000) { a.currentTime = (t.delay || 0) + t.duration * 0.25; a.pause(); } } return true; })()`,
    );
    await sleep(500);
  },
  // The day's second page told: the small scene on top and the two choices under it.
  "pinnwand/gefuehle": async (cdp) => {
    await evaluate(cdp, `document.querySelector(".fg-next")?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); true`);
    await sleep(3500);
  },
};

/** Jumps a Bewegungsabenteuer story to `at` seconds from its start and holds it there; false on a built site, which has no `__adventure`. */
async function storyAt(cdp: Cdp, at: number): Promise<false | undefined> {
  if (!(await evaluate<boolean>(cdp, "!!window.__adventure"))) return false;
  await evaluate(cdp, `(() => { const p = window.__adventure; p.paused = true; p.seek(${at}); return true; })()`);
  await sleep(2500);
}

/**
 * Jumps a Bewegungsabenteuer story `seconds` into the movement of step `step` (from 0; after the step's lead, where
 * the child joins in) and holds it there; false on a built site, which has no `__adventure`. Reads the player's step
 * starts and leads (`storyTimes`, `Story.lead`), so the moment stays the same when steps before it change length.
 */
async function movementAt(cdp: Cdp, step: number, seconds: number): Promise<false | undefined> {
  if (!(await evaluate<boolean>(cdp, "!!window.__adventure"))) return false;
  await evaluate(
    cdp,
    `(() => { const p = window.__adventure; p.paused = true; p.seek(p.starts[${step}] + p.story.lead[${step}] + ${seconds}); return true; })()`,
  );
  await sleep(2500);
}

/** Skips a Bewegungsabenteuer story `steps` steps on (⏭) and waits until Tapsi is in the middle of the movement. */
async function stepInto(cdp: Cdp, steps: number) {
  for (let i = 0; i < steps; i++) {
    await press(cdp, "ArrowRight");
    await sleep(300);
  }
  await sleep(7000);
}

/** Hangs every pair of `washes` washes and then all but one pair of the next, as a quick child would. */
async function hangSocks(cdp: Cdp, washes: number) {
  for (let wash = 0; wash <= washes; wash++) {
    await until(cdp, `!!document.querySelector(".socks-play.sorting")`);
    // The socks tumble out, the baskets come down.
    await sleep(3000);
    for (;;) {
      const left = await evaluate<number>(cdp, `document.querySelectorAll(".sock:not(.gone)").length`);
      if (left <= (wash === washes ? 2 : 0)) break;
      await tap(cdp, ".sock:not(.gone)");
      await sleep(300);
      await tap(cdp, '.sock[data-tap="goal"]');
      await sleep(1200);
    }
    if (wash < washes) await until(cdp, `!document.querySelector(".socks-play.sorting")`);
  }
  await sleep(800);
}

/** Waits until `condition` (run in the page) holds, at most `ms`. */
async function until(cdp: Cdp, condition: string, ms = 20_000) {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(200)) if (await evaluate<boolean>(cdp, condition)) return;
  throw new Error(`Waited in vain for ${condition}`);
}

/** Taps the middle of the first element `selector` finds, as a mouse would. */
async function tap(cdp: Cdp, selector: string) {
  const at = await evaluate<{ x: number; y: number } | null>(
    cdp,
    `(() => { const r = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect(); return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null; })()`,
  );
  if (!at) throw new Error(`Nothing to tap: ${selector}`);
  for (const type of ["mousePressed", "mouseReleased"]) await cdp.send("Input.dispatchMouseEvent", { type, ...at, button: "left", clickCount: 1 });
}

/** How long a game takes to stand after its card was tapped, in ms (the page's turn and the game's first moves). */
const WAIT = 4500;
const WAITS: Record<string, number> = {
  // The camera comes down from the sky first.
  "marbles/water": 8000,
};

/**
 * Hides what lies over every game and is no part of its picture: the corner, the notes, a scene's key letters, count
 * and „Drück eine Taste!“, the story's strip of controls, the marble run's space key, the trail's backpack, Gefühle's
 * sentences under the picture, its dots, ◀, ▶ and loudspeaker (seen as content, they made the cut take the whole page
 * round a small picture), and the pointing hand (any element whose text is only a 👆, 👇, 👈 or 👉), which would
 * stand in every picture.
 */
const HIDE_OVERLAYS = `(() => {
  const style = document.createElement("style");
  style.textContent = ".exit-corner, .play-options-corner, .play-fullscreen, .play-fullscreen-corner, .corner-choices, .zt-rows, .zt-look, .dev-tag, .sound-wait, .scene-prompt, .scene-keys, .scene-goal, .scene-keys-toggle, .adventure-controls, .run-space, .fg-words-text, .fg-day-text, .fg-caption, .fg-dots, .fg-go-on, .fg-next, .fg-back, .story-voice { visibility: hidden !important; }";
  document.head.append(style);
  // Kleine Abenteuer's backpack and its button lie in an svg of their own over the trail.
  const hud = document.querySelector(".tl-bag")?.closest("svg");
  if (hud) hud.style.visibility = "hidden";
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (/^[👆👇👈👉]$/u.test(node.textContent.trim())) node.parentElement.style.visibility = "hidden";
  }
})()`;

/**
 * What else to hide in the cuts of one game's levels, by the folder of `keyOf`: a Bewegungsabenteuer story's card and
 * trophy show a scene of the story, never the dark dancer in its box nor the row of steps under it (user feedback,
 * November 2026: the trophies showed the skeleton). Die Schatzinsel's card (and with it the game's line,
 * `SAME_AS`) shows it smaller in its corner (`INSETS`).
 */
const HIDE_ALSO: Record<string, string> = {
  // A story book's words, chapter line and turning buttons: the card is its picture alone – and its end with the trophy,
  // which comes over a cover that is the story's last page („The Big Dog“'s card once showed „Geschafft!“).
  everyday: ".cb-words, .cb-chapter, .cb-turn, .cb-voice, .game-end",
  adventure: ".adventure-outline, .adventure-route",
};

/**
 * An overlay cut out of the window at the same moment as the picture and set back smaller into its bottom right corner,
 * by `keyOf`: what it is (`selector`), its width as a share of the picture's, and its corners' radius in CSS pixels.
 * Die Schatzinsel's card and the outro's board show the dark dancer in its box so (user request, 28 November 2026: the
 * picture with the dancer, a little smaller than in the game), while `HIDE_ALSO` keeps it out of the cut itself.
 */
const INSETS: Record<string, { selector: string; share: number; radius: number }> = {
  "adventure/schatzinsel": { selector: ".adventure-outline", share: 0.2, radius: 28 },
};

/** The overlay `INSETS` names for `key`, cut out of the window now as a png with its rounded corners clear; null if it isn't shown. */
async function cutInset(cdp: Cdp, key: string): Promise<Buffer | null> {
  const inset = INSETS[key];
  if (!inset) return null;
  const area = await evaluate<Area | null>(
    cdp,
    `(() => { const e = document.querySelector(${JSON.stringify(inset.selector)}); if (!e || getComputedStyle(e).opacity === "0") return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; })()`,
  );
  if (!area) throw new Error(`${key}: ${inset.selector} is not shown at its moment`);
  const shot = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png", clip: { ...area, scale: 1 } });
  const png = Buffer.from(shot.data, "base64");
  const { width = 1, height = 1 } = await sharp(png).metadata();
  const r = inset.radius * (width / area.width);
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" rx="${r}" ry="${r}"/></svg>`,
  );
  return sharp(png)
    .ensureAlpha()
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();
}

/** `png` with `inset` set into its bottom right corner at `share` of its width, a small margin from the edges. */
async function withInset(png: Buffer, inset: Buffer, share: number): Promise<Buffer> {
  const { width = 1, height = 1 } = await sharp(png).metadata();
  const small = await sharp(inset)
    .resize(Math.round(width * share))
    .png()
    .toBuffer();
  const { width: w = 1, height: h = 1 } = await sharp(small).metadata();
  const margin = Math.round(width * 0.02);
  return sharp(png)
    .composite([{ input: small, left: width - w - margin, top: height - h - margin }])
    .png()
    .toBuffer();
}

/** A script that hides what `selectors` name. */
const hideAlso = (selectors: string) =>
  `(() => { const style = document.createElement("style"); style.textContent = ${JSON.stringify(`${selectors} { visibility: hidden !important; }`)}; document.head.append(style); })()`;

/** A part of the window, in CSS pixels. */
interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A picture's cut: its left, top, width and height in pixels. */
interface Cut {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * How tall a cut may be, as a share of the picture's height: smaller, a game's thing is cut off; bigger, its details
 * vanish. A card shows much of its game; a table of contents' line, smaller, is cut closer so it can be made out
 * (user feedback, November 2026: „etwas mehr Zoom“).
 */
const WIDE = { smallest: 0.5, biggest: 0.88 };
const ZOOMED = { smallest: 0.38, biggest: 0.6 };

/**
 * Where to cut `png` in `ASPECT`: around what it shows where that fits (a letter and its animal on an empty page),
 * else the part with the most detail (the sum of its brightness steps from pixel to pixel) – plain sky, wall and
 * paper have none, machines, animals and things a lot.
 */
async function bestCut(png: Buffer, { smallest, biggest }: typeof WIDE): Promise<Cut> {
  const { width = 1, height = 1 } = await sharp(png).metadata();
  const f = Math.min(1, 200 / Math.max(width, height));
  // Small and a little blurred, the paper's grain counts as no detail.
  const { data, info } = await sharp(png)
    .greyscale()
    .resize(Math.max(1, Math.round(width * f)), Math.max(1, Math.round(height * f)))
    .blur(0.8)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const [w, h] = [info.width, info.height];
  // A summed table of the steps, so each cut's detail is four lookups; and the box round every clear step.
  const sum = new Float64Array((w + 1) * (h + 1));
  const box = { x0: w, y0: h, x1: 0, y1: 0 };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = data[y * w + x];
      const step = (x + 1 < w ? Math.abs(data[y * w + x + 1] - p) : 0) + (y + 1 < h ? Math.abs(data[(y + 1) * w + x] - p) : 0);
      sum[(y + 1) * (w + 1) + x + 1] = step + sum[y * (w + 1) + x + 1] + sum[(y + 1) * (w + 1) + x] - sum[y * (w + 1) + x];
      // The page's paper edge round the picture is no content.
      const inside = x > w * 0.04 && x < w * 0.96 && y > h * 0.04 && y < h * 0.96;
      if (step > 20 && inside) Object.assign(box, { x0: Math.min(box.x0, x), y0: Math.min(box.y0, y), x1: Math.max(box.x1, x), y1: Math.max(box.y1, y) });
    }
  }
  // The cut's height: what the content needs, within the bounds and never wider than the picture.
  const content = Math.max(box.y1 - box.y0, (box.x1 - box.x0) / ASPECT) * 1.12;
  const ch = Math.round(Math.min(biggest * h, w / ASPECT, Math.max(smallest * h, content)));
  const cw = Math.min(w, Math.round(ch * ASPECT));
  let best = { x: 0, y: 0 };
  // Compared with the bound, not with the rounded height: 112.000…1 > 112 once cut Frei tippen's „A“ off.
  if (content <= Math.min(biggest * h, w / ASPECT)) {
    best = { x: Math.round((box.x0 + box.x1 - cw) / 2), y: Math.round((box.y0 + box.y1 - ch) / 2) };
  } else {
    let most = -1;
    // Clear of the page's paper edge where there is room: its line is detail too, and stood as a strip at the side.
    const [mx, my] = [Math.min(Math.round(w * 0.03), Math.floor((w - cw) / 2)), Math.min(Math.round(h * 0.03), Math.floor((h - ch) / 2))];
    for (let y = my; y + ch <= h - my; y++) {
      for (let x = mx; x + cw <= w - mx; x++) {
        const detail = sum[(y + ch) * (w + 1) + x + cw] - sum[y * (w + 1) + x + cw] - sum[(y + ch) * (w + 1) + x] + sum[y * (w + 1) + x];
        if (detail > most) [best, most] = [{ x, y }, detail];
      }
    }
  }
  // Back at full size, kept inside the picture (a rounded pixel, or content near an edge).
  const cutWidth = Math.min(width, Math.round(cw / f));
  const cutHeight = Math.min(height, Math.round(cutWidth / ASPECT));
  return {
    width: cutWidth,
    height: cutHeight,
    left: Math.max(0, Math.min(Math.round(best.x / f), width - cutWidth)),
    top: Math.max(0, Math.min(Math.round(best.y / f), height - cutHeight)),
  };
}

/** Presses `key` (a letter, a digit or a named key like „ArrowRight“) as a child on a keyboard would. */
async function press(cdp: Cdp, key: string) {
  const named = key.length > 1;
  const code = named ? key : /\d/.test(key) ? `Digit${key}` : `Key${key.toUpperCase()}`;
  await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", key, code, ...(named ? {} : { text: key }) });
  await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key, code });
}

/** The webp's quality: low enough to stay under the size `previews.test.ts` allows a picture. */
const QUALITY = 70;

/**
 * Pictures what the window shows now into `file`: the cut CUTS says, or the busiest part of `area` (by default the
 * window), `size` big; `key` names the cut where the file's own name doesn't (the videos' pictures).
 */
async function picture(cdp: Cdp, file: string, area?: Area | null, { key = keyOf(file), size = SIZE, show = "" } = {}) {
  // A video's picture fills much of a television: no blocks of the encoding may show there.
  const quality = size === SIZE ? QUALITY : 85;
  if ((await PLAYS[key]?.(cdp)) === false) {
    console.log(`  ${file} kept: its moment needs the dev server (--url)`);
    return;
  }
  await evaluate(cdp, HIDE_OVERLAYS);
  const inset = await cutInset(cdp, key);
  if (HIDE_ALSO[key.split("/")[0]]) await evaluate(cdp, hideAlso(HIDE_ALSO[key.split("/")[0]]));
  if (show) await evaluate(cdp, hideAlso(show).replace("hidden !important", "visible !important"));
  await sleep(150);
  mkdirSync(file.slice(0, file.lastIndexOf("/")), { recursive: true });
  const cut = CUTS[key];
  const alone = ALONE[key];
  if (alone) {
    const shot = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png", clip: { ...alone, scale: 1 } });
    const png = Buffer.from(shot.data, "base64");
    if (shots) await Bun.write(join(shots, `${key.replace("/", "-")}.png`), png);
    const { width = 1, height = 1 } = await sharp(png).metadata();
    const wide = Math.round(height * ASPECT);
    const backdrop = await sharp(png).resize(wide, height, { fit: "fill" }).blur(24).png().toBuffer();
    // Its left and right sides fade out, so no edge shows where it meets the blur.
    const fade = Math.round(width * 0.12);
    const mask = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="f"><stop offset="0" stop-opacity="0"/><stop offset="${fade / width}" stop-opacity="1"/><stop offset="${1 - fade / width}" stop-opacity="1"/><stop offset="1" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#f)"/></svg>`,
    );
    const alpha = await sharp(mask).resize(width, height, { fit: "fill" }).png().toBuffer();
    const faded = await sharp(png)
      .ensureAlpha()
      .composite([{ input: alpha, blend: "dest-in" }])
      .png()
      .toBuffer();
    // Two steps: sharp resizes before it composites (or extends), whatever order they are asked in.
    const whole = await sharp(backdrop)
      .composite([{ input: faded, left: Math.round((wide - width) / 2), top: 0 }])
      .png()
      .toBuffer();
    await sharp(whole).resize(size.width, size.height).webp({ quality }).toFile(file);
  } else if (!cut) {
    area ??= { x: 0, y: 0, width: SCREEN.width, height: SCREEN.height };
    const shot = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png", clip: { ...area, scale: 1 } });
    const png = Buffer.from(shot.data, "base64");
    if (shots) await Bun.write(join(shots, `${key.replace("/", "-")}.png`), png);
    const whole = WHOLE.has(key) || key.startsWith("pinnwand/");
    const rect = await bestCut(png, whole ? { smallest: ZOOMED.smallest, biggest: 1 } : isBook(file) ? ZOOMED : WIDE);
    await sharp(png).extract(rect).resize(size.width, size.height).webp({ quality }).toFile(file);
  } else {
    const height = cut.size * SCREEN.height;
    const width = height * ASPECT;
    // Kept inside the window.
    const x = Math.max(0, Math.min(cut.x * SCREEN.width - width / 2, SCREEN.width - width));
    const y = Math.max(0, Math.min(cut.y * SCREEN.height - height / 2, SCREEN.height - height));
    const clip = { x, y, width, height, scale: 1 };
    const shot = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png", clip });
    const png = inset ? await withInset(Buffer.from(shot.data, "base64"), inset, INSETS[key]!.share) : Buffer.from(shot.data, "base64");
    if (shots) await Bun.write(join(shots, `${key.replace("/", "-")}.png`), png);
    await sharp(png).resize(size.width, size.height).webp({ quality }).toFile(file);
  }
  console.log(`  ${file}`);
}

/** The ids of the cards the menu shows now (`data-mode`), in their order. */
const cardIds = (cdp: Cdp) => evaluate<string[]>(cdp, `[...document.querySelectorAll("[data-mode]:not([aria-disabled])")].map((e) => e.dataset.mode)`);

/** Taps the menu's `n`-th choice of its level row (0 for none). */
async function pickLevel(cdp: Cdp, n: number) {
  if (n > 0) await evaluate(cdp, `document.querySelectorAll(".mode-level button")[${n - 1}]?.click()`);
  await sleep(400);
}

/** Pictures each card of `menu` into `dir` (the boy's `menu.dir`, or the girl's `menu.girl`); returns the files written. */
async function pictureMenu(cdp: Cdp, base: string, menu: Menu, dir = menu.dir): Promise<string[]> {
  const written: string[] = [];
  for (let level = menu.levels ? 1 : 0; level <= (menu.levels ?? 0); level++) {
    await open(cdp, `${base}${menu.path}`);
    await sleep(1500);
    await pickLevel(cdp, level);
    for (const id of await cardIds(cdp)) {
      await open(cdp, `${base}${menu.path}`);
      await sleep(1200);
      await pickLevel(cdp, level);
      await evaluate(cdp, `document.querySelector('[data-mode="${id}"]')?.click()`);
      const file = join(dir, `${id}.webp`);
      await sleep(WAITS[keyOf(file)] ?? WAIT);
      await picture(cdp, file, menu.prepare && !CUTS[keyOf(file)] ? await evaluate<Area | null>(cdp, menu.prepare) : null);
      written.push(file);
    }
  }
  return written;
}

/**
 * A table of contents: each game as it plays, or, where its page is a menu of cards, as its first card plays – into
 * `dir`, and only the lines `only` names where given (the girl's); returns the files written.
 */
async function pictureBook(cdp: Cdp, base: string, book: string, dir = BOOK_DIR, only?: string[]): Promise<string[]> {
  const written: string[] = [];
  await open(cdp, `${base}/spiele/${book}/`);
  await sleep(1500);
  const lines = await evaluate<string[]>(cdp, `[...document.querySelectorAll(".toc-line")].map((e) => e.getAttribute("href"))`);
  const hrefs = [...lines, ...(UNDER[book] ?? [])];
  for (const href of hrefs.filter((h) => !only || only.includes(h))) {
    const file = join(dir, `${href.replaceAll("/", "")}.webp`);
    if (SAME_AS[keyOf(file)]) continue;
    await pictureGame(cdp, base, href, file);
    written.push(file);
  }
  return written;
}

/**
 * One game as it plays, or, where its page is a menu of cards, as its first card plays, into `file` – cut as its table of
 * contents' line (`key`, „components/<id>“) and `size` big.
 */
async function pictureGame(cdp: Cdp, base: string, href: string, file: string, size = SIZE, hide?: string) {
  const key = keyOf(join(BOOK_DIR, `${href.replaceAll("/", "")}.webp`));
  const unseed = await seedRandom(cdp, SEEDS[key]);
  try {
    await open(cdp, `${base}${href}`);
    await sleep(2000);
    const first = (await cardIds(cdp))[0];
    if (first) await evaluate(cdp, `document.querySelector('[data-mode="${first}"]')?.click()`);
    await sleep(WAITS[key] ?? WAIT);
    if (hide) await evaluate(cdp, hideAlso(hide));
    const prepare = MENUS.find((menu) => menu.path === href)?.prepare;
    await picture(cdp, file, prepare && !CUTS[key] ? await evaluate<Area | null>(cdp, prepare) : null, { key, size });
  } finally {
    await unseed();
  }
}

/** One photo of the outro „Pinnwand“ (`PIN_PHOTOS`) into `PIN_DIR`, in its language. */
async function picturePin(cdp: Cdp, base: string, name: string, { href, key = `pinnwand/${name}`, hide, show, language = "de", area, storage = {} }: PinPhoto) {
  const unseed = await seedRandom(cdp, SEEDS[key]);
  try {
    await evaluate(cdp, `localStorage.setItem("tinytaps.applanguage.v1", ${JSON.stringify(language)}); true`);
    for (const [k, value] of Object.entries(storage))
      await evaluate(cdp, `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(JSON.stringify(value))}); true`);
    await open(cdp, `${base}${href}`);
    await sleep(WAIT);
    if (hide) await evaluate(cdp, hideAlso(hide));
    const box = area
      ? await evaluate<Area | null>(
          cdp,
          `(() => { const r = document.querySelector(${JSON.stringify(area)})?.getBoundingClientRect(); return r && { x: r.x, y: r.y, width: r.width, height: r.height }; })()`,
        )
      : null;
    await picture(cdp, join(PIN_DIR, `${name}.webp`), box, { key, size: PIN_SIZE, show });
  } finally {
    await unseed();
    await evaluate(cdp, `localStorage.setItem("tinytaps.applanguage.v1", "de"); true`);
    for (const k of Object.keys(storage)) await evaluate(cdp, `localStorage.removeItem(${JSON.stringify(k)}); true`);
  }
}

/**
 * The cuts, by `keyOf`, where the child is out of sight but the scene moves (smoke), so `keepIfOther` would keep a
 * girl's picture that shows no girl: the fire film's card shows the burning house before the engine comes.
 */
const NO_CHILD = new Set(["elevator/feuerwehr"]);

/**
 * Drops the girl's picture `file` where it looks like the boy's in `boyDir` – the child was not in sight there – so the
 * menu shows the boy's and nothing is kept twice.
 */
async function keepIfOther(file: string, boyDir: string) {
  const boy = join(boyDir, file.slice(file.lastIndexOf("/") + 1));
  if (!existsSync(boy)) return;
  if (NO_CHILD.has(keyOf(file))) {
    unlinkSync(file);
    console.log(`  ${file} shows no child: not kept`);
    return;
  }
  // In colour: in grey the girl's pink shirt is as light as the boy's, and a small child changed too few pixels.
  const [a, b] = await Promise.all([file, boy].map((f) => sharp(f).removeAlpha().resize(120, 80).raw().toBuffer()));
  let changed = 0;
  for (let i = 0; i < a.length; i += 3) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 24) changed++;
  // The pigtails and the pink shirt change more than 0.5 % of the picture; noise of the encoding none.
  if (changed < (a.length / 3) * 0.005) {
    unlinkSync(file);
    console.log(`  ${file} looks like the boy's: not kept`);
  }
}

/** The pictures of the menus' cards and lines whose game draws the child, again with „Mädchen“ chosen. */
async function pictureGirls(cdp: Cdp, base: string, wanted: (text: string) => boolean) {
  await open(cdp, `${base}/`);
  // The shared options' store (`COMMON_SETTINGS_KEY` in src/lib/common.ts), merged into its defaults.
  await evaluate(cdp, `localStorage.setItem("tinytaps.common.v1", JSON.stringify({ figure: "girl" })); true`);
  for (const book of BOOKS.filter((b) => wanted(`${b} ${BOOK_DIR} ${GIRL_BOOK_DIR} ${GIRL_LINES.join(" ")}`))) {
    console.log(`/spiele/${book}/ (Mädchen)`);
    for (const file of await pictureBook(cdp, base, book, GIRL_BOOK_DIR, GIRL_LINES)) await keepIfOther(file, BOOK_DIR);
  }
  for (const menu of MENUS.filter((m) => m.girl && wanted(`${m.path} ${m.dir} ${m.girl}`))) {
    console.log(`${menu.path} (Mädchen)`);
    for (const file of await pictureMenu(cdp, base, menu, menu.girl)) await keepIfOther(file, menu.dir);
  }
}

const site = await siteUrl({ url: option("url"), build: !flag("no-build") });
const { cdp, stop } = await launchChrome(SCREEN);
try {
  await cdp.send("Page.enable");
  // The window is SCREEN's device pixels; the page lays out in its CSS pixels (else a tablet's game twice as big).
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: SCREEN.width, height: SCREEN.height, deviceScaleFactor: SCREEN.scale, mobile: false });
  await cdp.send("Runtime.enable");
  // A game that had a key pressed asks before its page is left (GameShell blocks `beforeunload`): leave anyway.
  cdp.on("Page.javascriptDialogOpening", () => void cdp.send("Page.handleJavaScriptDialog", { accept: true }));
  // German, the boy, and no question for fullscreen: as a first visit on a computer.
  await open(cdp, `${site.url}/`);
  await evaluate(cdp, `localStorage.clear(); localStorage.setItem("tinytaps.applanguage.v1", "de"); true`);
  const wanted = (text: string) => !filters.length || filters.some((f) => text.includes(f));
  if (video) {
    for (const [name, { href, hide }] of Object.entries(VIDEO_GAMES).filter(([name, { href }]) => wanted(`${name} ${href}`))) {
      console.log(`${href} (video)`);
      await pictureGame(cdp, site.url, href, join(VIDEO_DIR, `${name}.webp`), VIDEO_SIZE, hide);
    }
  }
  if (pinboard) {
    for (const [name, photo] of Object.entries(PIN_PHOTOS).filter(([name, { href }]) => wanted(`${name} ${href}`))) {
      console.log(`${photo.href} (Pinnwand)`);
      await picturePin(cdp, site.url, name, photo);
    }
  }
  const menus = !video && !pinboard;
  for (const book of BOOKS.filter((b) => menus && wanted(`${b} ${BOOK_DIR}`))) {
    console.log(`/spiele/${book}/`);
    await pictureBook(cdp, site.url, book);
  }
  for (const menu of MENUS.filter((m) => menus && wanted(`${m.path} ${m.dir}`))) {
    console.log(menu.path);
    await pictureMenu(cdp, site.url, menu);
  }
  for (const [key, from] of Object.entries(SAME_AS).filter(([key, from]) => menus && wanted(`${key} ${from}`))) {
    const file = join(BOOK_DIR, `${key.split("/")[1]}.webp`);
    await Bun.write(file, Bun.file(from));
    console.log(`  ${file} (from ${from})`);
  }
  if (menus) await pictureGirls(cdp, site.url, wanted);
  if (menus) await picturePosters(cdp, site.url, wanted);
} finally {
  stop();
  site.stop();
}
