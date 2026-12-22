import sharp from "sharp";
import { EVERYDAY_STORIES, pagesOf } from "../src/games/everyday/stories";
import { type Cdp, evaluate, sleep } from "./chrome";

// The moments the games are pictured at, shared by the menus' pictures (`tools/previews.ts`) and the pictures shown with
// a shared link (`tools/share.ts`): what a child does first (`PLAYS`), the round dealt (`SEEDS`), how long the game
// takes to stand (`WAITS`) and what lies over its picture and is hidden (`HIDE_OVERLAYS`, `HIDE_ALSO`). A game is named
// by its preview's key, „<folder>/<card>“ or „components/<address>“ (`keyOf` in tools/previews.ts).

/**
 * Kettenreaktion's worlds are much bigger than the screen, and the camera starts in a corner of sky: this shows the
 * whole world (`.marble-camera`, moved only by its transform) in the window and returns where it lies, so the picture
 * is the busiest part of it – where the machines stand.
 */
export const WHOLE_WORLD = `(() => {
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

/** One step of `PIN_PLAN`: a catalogue card in the part of the day it belongs to. */
const pinStep = (catalog: string, emoji: string, part: "morning" | "evening", extra = {}) => ({ id: `${catalog}@${part}`, emoji, catalog, part, ...extra });

/** The Tagesplan pictured for the board (`Plan` in src/games/rewards/plan.ts): „Früh & Abend“, the shelf calendar's two bands. */
export const PIN_PLAN = {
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
 * A seed for `Math.random` by `keyOf`, where a game deals its round at random: the same round at every run, so a
 * menu's picture stays the one the user saw and the outro's board can show that very round (user request, 28 November
 * 2026; found by trying seeds one after another until the round came).
 */
export const SEEDS: Record<string, number> = {
  // The hen, with honey and corn to choose from.
  "components/tiere": 78,
  // The fox and bear families by the campfire, the flame to light it among the choices.
  "components/zusammen": 20,
  // The fire's shadow.
  "components/schatten": 204,
};

/** The chance Tippzauber's poster starts with, which picks the thing its four counts (`plakat/drauflos`). */
const TAP_MAGIC_SEED = 5;
/** How many entries Tippzauber's bag of surprises holds (`TAP_AWAY_SURPRISES.bag`), which its poster shuffles in place. */
export const TAP_MAGIC_BAG = 62;

/** Makes `Math.random` start from `seed` in every page opened from now on (mulberry32); returns what ends it. */
export async function seedRandom(cdp: Cdp, seed: number | undefined): Promise<() => Promise<void>> {
  if (seed === undefined) return async () => {};
  const { identifier } = await cdp.send<{ identifier: string }>("Page.addScriptToEvaluateOnNewDocument", {
    source: `(() => { let a = ${seed} >>> 0; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })()`,
  });
  return async () => void (await cdp.send("Page.removeScriptToEvaluateOnNewDocument", { identifier }));
}

/**
 * What a child does before the picture, by `keyOf`: the keyboard games wait for a key on an empty page („Drück eine
 * Taste!“), and only then show what they are about; others show their best only after playing a while.
 */
// biome-ignore lint/suspicious/noConfusingVoidType: a moment's helpers return Promise<void>; `false` says the moment can't be shown.
export const PLAYS: Record<string, (cdp: Cdp) => Promise<void | false>> = {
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
  // „Tap Magic“: a firework, a number with as many things to count round it and a letter with its picture at once.
  "plakat/drauflos": async (cdp) => {
    // The game picks the thing a digit counts as it starts: the page is loaded again with a seeded chance until then, so
    // it is the same thing each time, and the real chance comes back before the first key.
    const { identifier } = await cdp.send<{ identifier: string }>("Page.addScriptToEvaluateOnNewDocument", {
      source: `(() => { Math.realRandom = Math.random; let a = ${TAP_MAGIC_SEED}; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })()`,
    });
    try {
      await evaluate(cdp, "location.reload(); true");
      await sleep(2500);
    } finally {
      await cdp.send("Page.removeScriptToEvaluateOnNewDocument", { identifier });
    }
    await evaluate(cdp, "Math.random = Math.realRandom ?? Math.random; true");
    // A key pressed with chance fixed for its first calls. The first surprise of a fresh bag is a firework when the
    // shuffle's chance always says „stay“ (`TAP_AWAY_SURPRISES.bag[0]`, the fireworks first): two calls place it
    // (`freeSpot`), one fewer than the bag holds entries shuffle (`TAP_MAGIC_BAG`, 62 entries – a new kind changes it,
    // or the poster shows another surprise), then its warm palette in two rings of round sparks. The four comes blue at
    // the bottom right (colour, the two calls of `freeSpot`, the plain pop of `ENTRANCES`), the B orange at the bottom
    // left with its picture on its right (colour, side, `freeSpot`, pop), so the poster is the same each time and
    // nothing is cut off.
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
    await pressFixed("-", "Minus", [0.45, 0.3, ...Array(TAP_MAGIC_BAG - 1).fill(0.9999), 0, 0.25, 0]);
    await sleep(250);
    await pressFixed("4", "Digit4", [0.4, 0.88, 0.78, 0]);
    await sleep(250);
    await pressFixed("b", "KeyB", [0.15, 0.2, 0.2, 0.85, 0]);
    await sleep(350);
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
export async function storyAt(cdp: Cdp, at: number): Promise<false | undefined> {
  if (!(await evaluate<boolean>(cdp, "!!window.__adventure"))) return false;
  await evaluate(cdp, `(() => { const p = window.__adventure; p.paused = true; p.seek(${at}); return true; })()`);
  await sleep(2500);
}

/**
 * Jumps a Bewegungsabenteuer story `seconds` into the movement of step `step` (from 0; after the step's lead, where
 * the child joins in) and holds it there; false on a built site, which has no `__adventure`. Reads the player's step
 * starts and leads (`storyTimes`, `Story.lead`), so the moment stays the same when steps before it change length.
 */
export async function movementAt(cdp: Cdp, step: number, seconds: number): Promise<false | undefined> {
  if (!(await evaluate<boolean>(cdp, "!!window.__adventure"))) return false;
  await evaluate(
    cdp,
    `(() => { const p = window.__adventure; p.paused = true; p.seek(p.starts[${step}] + p.story.lead[${step}] + ${seconds}); return true; })()`,
  );
  await sleep(2500);
}

/** Skips a Bewegungsabenteuer story `steps` steps on (⏭) and waits until Tapsi is in the middle of the movement. */
export async function stepInto(cdp: Cdp, steps: number) {
  for (let i = 0; i < steps; i++) {
    await press(cdp, "ArrowRight");
    await sleep(300);
  }
  await sleep(7000);
}

/** Hangs every pair of `washes` washes and then all but one pair of the next, as a quick child would. */
export async function hangSocks(cdp: Cdp, washes: number) {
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
export async function until(cdp: Cdp, condition: string, ms = 20_000) {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(200)) if (await evaluate<boolean>(cdp, condition)) return;
  throw new Error(`Waited in vain for ${condition}`);
}

/** Taps the middle of the first element `selector` finds, as a mouse would. */
export async function tap(cdp: Cdp, selector: string) {
  const at = await evaluate<{ x: number; y: number } | null>(
    cdp,
    `(() => { const r = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect(); return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null; })()`,
  );
  if (!at) throw new Error(`Nothing to tap: ${selector}`);
  for (const type of ["mousePressed", "mouseReleased"]) await cdp.send("Input.dispatchMouseEvent", { type, ...at, button: "left", clickCount: 1 });
}

/** How long a game takes to stand after its card was tapped, in ms (the page's turn and the game's first moves). */
export const WAIT = 4500;

export const WAITS: Record<string, number> = {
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
export const HIDE_OVERLAYS = `(() => {
  const style = document.createElement("style");
  style.textContent = ".exit-corner, .play-options-corner, .play-fullscreen, .play-fullscreen-corner, .corner-choices, .zt-rows, .zt-look, .dev-tag, .picture-key, .sound-wait, .scene-prompt, .scene-keys, .scene-goal, .scene-keys-toggle, .adventure-controls, .run-space, .fg-words-text, .fg-day-text, .fg-caption, .fg-dots, .fg-go-on, .fg-next, .fg-back, .story-voice { visibility: hidden !important; }";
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
export const HIDE_ALSO: Record<string, string> = {
  // A story book's words, chapter line and turning buttons: the card is its picture alone – and its end with the trophy,
  // which comes over a cover that is the story's last page („The Big Dog“'s card once showed „Geschafft!“).
  // ◀ and ▶ are printed in the page's margin since 14 December 2026 and came into the long stories' cards.
  everyday: ".cb-words, .cb-chapter, .cb-turn, .cb-back, .cb-next, .cb-voice, .game-end",
  adventure: ".adventure-outline, .adventure-route",
  // The hand showing the marbles to tap lay over the first part of every marble run.
  marbles: ".tap-hint",
};

/**
 * An overlay cut out of the window at the same moment as the picture and set back smaller into its bottom right corner,
 * by `keyOf`: what it is (`selector`), its width as a share of the picture's, and its corners' radius in CSS pixels.
 * Die Schatzinsel's card and the outro's board show the dark dancer in its box so (user request, 28 November 2026: the
 * picture with the dancer, a little smaller than in the game), while `HIDE_ALSO` keeps it out of the cut itself.
 */
export const INSETS: Record<string, { selector: string; share: number; radius: number }> = {
  "adventure/schatzinsel": { selector: ".adventure-outline", share: 0.2, radius: 28 },
};

/** The overlay `INSETS` names for `key`, cut out of the window now as a png with its rounded corners clear; null if it isn't shown. */
export async function cutInset(cdp: Cdp, key: string): Promise<Buffer | null> {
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
export async function withInset(png: Buffer, inset: Buffer, share: number): Promise<Buffer> {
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
export const hideAlso = (selectors: string) =>
  `(() => { const style = document.createElement("style"); style.textContent = ${JSON.stringify(`${selectors} { visibility: hidden !important; }`)}; document.head.append(style); })()`;

/** A part of the window, in CSS pixels. */
export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Presses `key` (a letter, a digit or a named key like „ArrowRight“) as a child on a keyboard would. */
export async function press(cdp: Cdp, key: string) {
  const named = key.length > 1;
  const code = named ? key : /\d/.test(key) ? `Digit${key}` : `Key${key.toUpperCase()}`;
  await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", key, code, ...(named ? {} : { text: key }) });
  await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key, code });
}
