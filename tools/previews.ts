import { existsSync, mkdirSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { bestCut } from "./bestCut";
import { type Cdp, evaluate, launchChrome, open, siteUrl, sleep } from "./chrome";
import {
  type Area,
  cutInset,
  HIDE_ALSO,
  HIDE_OVERLAYS,
  hideAlso,
  INSETS,
  PIN_PLAN,
  PLAYS,
  SEEDS,
  seedRandom,
  WAIT,
  WAITS,
  WHOLE_WORLD,
  withInset,
} from "./gameMoments";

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
//   bun run previews tagesplan         only a planner's chart as a first visit makes it (`PLANNERS`)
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

/**
 * Menus whose cards are drawn live (`GameMode.art`: the Timer's pictures halfway through, `TimerCardArt`), by address:
 * each card's drawing is cut from the menu itself into the folder, for the shelf's menu, which shows every level as a
 * picture (SearchSheet.tsx, `trophyPictures.ts`; user request, 22 December 2026). The game's own menu keeps drawing them.
 */
const ART_MENUS: Record<string, string> = {
  "/timer/": "src/games/timer/vorschau",
};

/** Pictures each drawn card of the menu at `path` (`ART_MENUS`) into `dir`, sharper than the window's own pixels. */
async function pictureArtCards(cdp: Cdp, base: string, path: string, dir: string) {
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: SCREEN.width, height: SCREEN.height, deviceScaleFactor: 3, mobile: false });
  try {
    await open(cdp, `${base}${path}`);
    await sleep(2500);
    await evaluate(cdp, HIDE_OVERLAYS);
    // The card's label, its video mark and the „zuletzt“ marker lie on the drawing; the picture is the drawing alone.
    await evaluate(cdp, hideAlso(".game-card > .mode-tag, .game-card > .mode-video-mark, .game-card > .badge"));
    mkdirSync(dir, { recursive: true });
    for (const id of await cardIds(cdp)) {
      const card = `document.querySelector('[data-mode="${id}"] .mode-art')`;
      // Scrolled into sight at once (a smooth scroll moved it after its place was read), then measured.
      await evaluate(cdp, `${card}?.scrollIntoView({ block: "center", behavior: "instant" }); true`);
      await sleep(300);
      const area = await evaluate<Area | null>(
        cdp,
        `(() => { const r = ${card}?.getBoundingClientRect(); return r && { x: r.x, y: r.y, width: r.width, height: r.height }; })()`,
      );
      if (!area) continue;
      // Cut to 3 : 2 round its middle.
      const height = Math.min(area.height, area.width / ASPECT);
      const width = height * ASPECT;
      const clip = { x: area.x + (area.width - width) / 2, y: area.y + (area.height - height) / 2, width, height, scale: 1 };
      const shot = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png", clip });
      const file = join(dir, `${id}.webp`);
      await sharp(Buffer.from(shot.data, "base64")).resize(SIZE.width, SIZE.height).webp({ quality: QUALITY }).toFile(file);
      console.log(`  ${file}`);
    }
  } finally {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: SCREEN.width, height: SCREEN.height, deviceScaleFactor: SCREEN.scale, mobile: false });
  }
}

/**
 * The planner's three parts as a first visit makes them (user request, 22 December 2026: „ein Bild jeweils von den
 * default Planer“), by the file they go to in `BOOK_DIR`: nothing stored, the wizard's choice (`pick`, its title in
 * German) taken and its steps gone through with what they offer, then the chart as it shows on the screen
 * (`.rw-sheet`), whole. The shelf's menu shows them on the calendar's parts.
 */
const PLANNERS: Record<string, { href: string; pick?: string }> = {
  tagesplan: { href: "/tagesplan/", pick: "Zeitplan" },
  belohnungstafel: { href: "/belohnungstafel/", pick: "Belohnungstafel" },
  "wie-lange-warten": { href: "/wie-lange-warten/" },
};

/** Pictures each planner of `PLANNERS` that `wanted` asks for, as a first visit makes it. */
async function picturePlanners(cdp: Cdp, base: string, wanted: (text: string) => boolean) {
  for (const [name, { href, pick }] of Object.entries(PLANNERS).filter(([name, { href }]) => wanted(`${name} ${href} ${BOOK_DIR}`))) {
    console.log(`${href} (Planer)`);
    await open(cdp, `${base}/`);
    // A first visit: whatever an earlier picture stored goes (`tinytaps.planner.v1`, `tinytaps.rewards.v1`, …).
    await evaluate(cdp, `Object.keys(localStorage).filter((k) => /rewards|planner/.test(k)).forEach((k) => localStorage.removeItem(k)); true`);
    await open(cdp, `${base}${href}`);
    await sleep(2000);
    if (pick)
      await evaluate(
        cdp,
        `[...document.querySelectorAll(".rw-option")].find((e) => e.querySelector(".rw-option-title")?.textContent.trim() === ${JSON.stringify(pick)})?.click(); true`,
      );
    // On to the chart's editor („?seite=bearbeiten“), where it shows as made.
    for (let step = 0; step < 6 && !(await evaluate<boolean>(cdp, `/bearbeiten/.test(location.search)`)); step++) {
      await sleep(800);
      await evaluate(cdp, `document.querySelector(".rw-step-next")?.click(); true`);
    }
    await sleep(800);
    await evaluate(cdp, `document.querySelector('[aria-label="Am Bildschirm"]')?.click(); true`);
    await sleep(1500);
    await evaluate(cdp, HIDE_OVERLAYS);
    await sleep(150);
    // The whole chart, widened or heightened to 3 : 2 round its middle – a cut of its busiest part lost its title or a side.
    const area = await evaluate<Area | null>(
      cdp,
      `(() => { const r = document.querySelector(".rw-sheet")?.getBoundingClientRect(); return r && { x: r.x, y: r.y, width: r.width, height: r.height }; })()`,
    );
    if (!area) {
      console.log(`  ${href}: no chart found, nothing pictured`);
      continue;
    }
    const width = Math.max(area.width, area.height * ASPECT);
    const height = width / ASPECT;
    const x = Math.max(0, Math.min(area.x + (area.width - width) / 2, SCREEN.width - width));
    const y = Math.max(0, Math.min(area.y + (area.height - height) / 2, SCREEN.height - height));
    const shot = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png", clip: { x, y, width, height, scale: 1 } });
    if (shots) await Bun.write(join(shots, `components-${name}.png`), Buffer.from(shot.data, "base64"));
    const file = join(BOOK_DIR, `${name}.webp`);
    // A chart is busy with small pictures: its quality comes down until it is as light as every menu picture
    // (`MAX_BYTES`, previews.test.ts), never the picture smaller.
    const resized = sharp(Buffer.from(shot.data, "base64")).resize(SIZE.width, SIZE.height);
    let bytes = await resized.clone().webp({ quality: QUALITY }).toBuffer();
    for (let quality = QUALITY - 5; bytes.length >= MAX_BYTES && quality >= 40; quality -= 5) bytes = await resized.clone().webp({ quality }).toBuffer();
    await Bun.write(file, bytes);
    console.log(`  ${file}`);
  }
}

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
const POSTERS: Record<string, { href: string; play: (cdp: Cdp) => Promise<unknown> }> = {
  "src/components/bilder/plakat-drauflos.webp": { href: "/drauflos/", play: PLAYS["plakat/drauflos"] },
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
  // The shelf with its red, yellow and blue marble, what the child picks from, and the big brush below it.
  "marbles/colortrack": { x: 0.3, y: 0.42, size: 0.7 },
  // Each other marble run by what only it has: its station on the left (the crane, the rubber duck, the owl's fir, …)
  // with the part beside it. The busiest part was the tunnel every run has (16 December 2026).
  // The wooden one shows its bell, cuckoo clock and funnel: its seesaw alone left the picture empty.
  "marbles/track": { x: 0.656, y: 0.46, size: 0.56 },
  ...Object.fromEntries(["snowtrack", "spacetrack", "slidetrack", "sitetrack"].map((id) => [`marbles/${id}`, { x: 0.31, y: 0.6, size: 0.56 }])),
  // The car wash's card is its start: the pay column's button, the muddy little car and the barrier it waits at. The
  // busiest part of its whole world was an empty arch of the hall.
  "marbles/carwash": { x: 0.52, y: 0.56, size: 0.64 },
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
  // Kettenreaktion's line shows the building site's marble run: the crane with its wrecking ball and the cogwheels say
  // what the game is, where its first card alone was cut to a tunnel and two rails.
  "components/kettenreaktion": "src/games/marbles/vorschau/sitetrack.webp",
};

/**
 * Games standing as cards under another game of a book (`Game.under`): no line of their own in its table of contents,
 * yet pictured as one, since the menu above them shows that picture on its card (`src/games/choose`), by its book.
 */
const UNDER: Record<string, string[]> = {
  gefuehle: ["/gefuehle/", "/was-ist-passiert/", "/wie-gehts-dir/"],
};

/**
 * How tall a cut may be, as a share of the picture's height: smaller, a game's thing is cut off; bigger, its details
 * vanish. A card shows much of its game; a table of contents' line, smaller, is cut closer so it can be made out
 * (user feedback, November 2026: „etwas mehr Zoom“).
 */
const WIDE = { smallest: 0.5, biggest: 0.88 };
const ZOOMED = { smallest: 0.38, biggest: 0.6 };

/** The webp's quality: low enough to stay under the size `previews.test.ts` allows a picture. */
const QUALITY = 70;
/** What a menu picture may weigh at most (previews.test.ts: twenty cards stay light on a phone). */
const MAX_BYTES = 24_000;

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
    const rect = await bestCut(png, whole ? { smallest: ZOOMED.smallest, biggest: 1 } : isBook(file) ? ZOOMED : WIDE, ASPECT);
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
  for (const [path, dir] of Object.entries(ART_MENUS).filter(([path, dir]) => menus && wanted(`${path} ${dir}`))) {
    console.log(`${path} (gezeichnete Karten)`);
    await pictureArtCards(cdp, site.url, path, dir);
  }
  for (const [key, from] of Object.entries(SAME_AS).filter(([key, from]) => menus && wanted(`${key} ${from}`))) {
    const file = join(BOOK_DIR, `${key.split("/")[1]}.webp`);
    await Bun.write(file, Bun.file(from));
    console.log(`  ${file} (from ${from})`);
  }
  if (menus) await pictureGirls(cdp, site.url, wanted);
  if (menus) await picturePosters(cdp, site.url, wanted);
  if (menus) await picturePlanners(cdp, site.url, wanted);
} finally {
  stop();
  site.stop();
}
