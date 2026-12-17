import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { PUBLISHED_PATHS } from "../src/content/seo";
import { SHARE_SIZE, shareNames } from "../src/content/sharePictures";
import { bestCut } from "./bestCut";
import { type Cdp, evaluate, launchChrome, open, siteUrl, sleep } from "./chrome";
import { HIDE_OVERLAYS, hideAlso, seedRandom, WAIT } from "./gameMoments";
import { type Book, type Grid, type Painted, type Recipe, type Row, SHARE_SOURCES, type Shot } from "./shareSources";

// Makes the pictures of the pages for search engines and shared links (idea V-10): src/content/share/<name>.jpg, by
// the recipes of tools/shareSources.ts, from pictures the app has already or a game pictured in headless Chrome. Free,
// nothing is asked of Gemini.
//
//   bun run share                  every picture that is missing (builds the site first where a game is pictured)
//   bun run share zaehne timer     the pictures whose name holds one of these words, made anew
//   bun run share --all            every picture anew
//   --no-build                     from the out/ that is there
//   --url http://localhost:3000    from a running server
//   --sheet <file.jpg>             besides, the pictures made as one sheet to look at
//
// Look at every picture before committing it: the whole subject in sight, nothing of the game's controls on it.

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const option = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const filters = args.filter((a, i) => !a.startsWith("--") && !["--url", "--sheet"].includes(args[i - 1]));

const DIR = "src/content/share";
const { width: W, height: H } = SHARE_SIZE;
/** How many windows picture games side by side. */
const WINDOWS = 5;
/** The paper between and round the pictures of a grid or a book. */
const PAPER = "#fdf6e7";
const GAP = 10;

const fileOf = (name: string) => join(DIR, `${name}.jpg`);
/** A source's file: another share picture (`share:<name>`) or a file of the app. */
const sourceFile = (source: string) => (source.startsWith("share:") ? fileOf(source.slice("share:".length)) : source);

const write = (picture: Buffer, name: string) =>
  sharp(picture).flatten({ background: PAPER }).resize(W, H).jpeg({ quality: 78, mozjpeg: true }).toFile(fileOf(name));

/** An svg as wide as `width` whose paint fades out over `fade` pixels at its left and right, to cut a picture's sides with. */
const fadedSides = (width: number, height: number, fade: number) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="f"><stop offset="0" stop-opacity="0"/><stop offset="${fade / width}" stop-opacity="1"/><stop offset="${1 - fade / width}" stop-opacity="1"/><stop offset="1" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#f)"/></svg>`,
  );

/**
 * `picture` whole in the wide shape: as tall as it, and where that leaves room at its sides, its own outermost strip
 * drawn out and blurred, so the wall, the meadow or the night goes on instead of a band of colour beside it.
 */
async function whole(picture: Buffer | string, inset = 0): Promise<Buffer> {
  const { width = 1, height = 1 } = await sharp(picture).metadata();
  const [dx, dy] = [Math.round(width * inset), Math.round(height * inset)];
  const cut = { left: dx, top: dy, width: width - 2 * dx, height: height - 2 * dy };
  const pw = Math.round((cut.width / cut.height) * H);
  const image = sharp(await sharp(picture).extract(cut).flatten({ background: "#fff" }).png().toBuffer());
  // As wide as the shape or wider: its top and bottom go, never its sides' width.
  if (pw >= W - 4) return image.resize(W, H, { fit: "cover" }).png().toBuffer();
  const png = await image.resize(pw, H, { fit: "fill" }).png().toBuffer();
  const side = Math.ceil((W - pw) / 2);
  const strip = Math.round(pw * 0.045);
  const edge = (left: number) =>
    sharp(png)
      .extract({ left, top: 0, width: strip, height: H })
      .resize(side + strip, H, { fit: "fill" })
      .png()
      .toBuffer();
  const paper = await sharp({ create: { width: pw + 2 * side, height: H, channels: 3, background: "#fff" } })
    .composite([
      { input: png, left: side, top: 0 },
      { input: await edge(0), left: 0, top: 0 },
      { input: await edge(pw - strip), left: side + pw - strip, top: 0 },
    ])
    .png()
    .toBuffer();
  const back = await sharp(paper).blur(20).png().toBuffer();
  const faded = await sharp(png)
    .ensureAlpha()
    .composite([{ input: fadedSides(pw, H, strip), blend: "dest-in" }])
    .png()
    .toBuffer();
  return sharp(back)
    .composite([{ input: faded, left: side, top: 0 }])
    .png()
    .toBuffer();
}

/** `source` filling a cell, with rounded corners, laid at `left`/`top`. */
async function cell(source: string, left: number, top: number, width: number, height: number) {
  const corners = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" rx="14"/></svg>`);
  const filled = await sharp(sourceFile(source)).resize(width, height, { fit: "cover" }).flatten({ background: "#fff" }).png().toBuffer();
  const input = await sharp(filled)
    .ensureAlpha()
    .composite([{ input: corners, blend: "dest-in" }])
    .png()
    .toBuffer();
  return { input, left, top };
}

const onPaper = (laid: { input: Buffer; left: number; top: number }[]) =>
  sharp({ create: { width: W, height: H, channels: 3, background: PAPER } })
    .composite(laid)
    .png()
    .toBuffer();

async function gridOf({ grid, columns }: Grid) {
  const rows = Math.ceil(grid.length / columns);
  const [w, h] = [Math.floor((W - GAP * (columns + 1)) / columns), Math.floor((H - GAP * (rows + 1)) / rows)];
  return onPaper(await Promise.all(grid.map((source, i) => cell(source, GAP + (i % columns) * (w + GAP), GAP + Math.floor(i / columns) * (h + GAP), w, h))));
}

async function bookOf({ cover, beside }: Book) {
  const h = Math.floor((H - 3 * GAP) / 2);
  const left = H - GAP + GAP;
  return onPaper([
    await cell(cover, GAP, GAP, H - 2 * GAP, H - 2 * GAP),
    ...(await Promise.all(beside.map((source, i) => cell(source, left, GAP + i * (h + GAP), W - left - GAP, h)))),
  ]);
}

/** The stickers side by side, all as tall as the widest row allows, their feet on one line. */
async function rowOf({ ground, row }: Row) {
  const things = await Promise.all(row.map(async (file) => ({ file, ...(await sharp(file).metadata()) })));
  const [roomW, roomH] = [W * 0.86, H * 0.62];
  // Each in a box of its own share of the width, as tall as it fits there.
  const box = roomW / things.length;
  const laid = await Promise.all(
    things.map(async ({ file, width = 1, height = 1 }, i) => {
      const f = Math.min((box * 0.94) / width, roomH / height);
      const [w, h] = [Math.round(width * f), Math.round(height * f)];
      const input = await sharp(file).resize(w, h).png().toBuffer();
      return { input, left: Math.round((W - roomW) / 2 + box * (i + 0.5) - w / 2), top: Math.round(H * 0.5 - h / 2) };
    }),
  );
  const under = await sharp(ground).resize(W, H, { fit: "cover" }).png().toBuffer();
  return sharp(under).composite(laid).png().toBuffer();
}

/** The app's own page furniture a shared picture has no use for: the book's paper frame and the marks of what to tap. */
const FRAME = ".book-frame, .tap-hint, .scene-count, .game-end";

async function shotOf(cdp: Cdp, base: string, shot: Shot): Promise<Buffer> {
  const unseed = await seedRandom(cdp, shot.seed);
  const stored = Object.entries(shot.storage ?? {});
  try {
    // A clean device that plays in English, the language a picture with letters on it has in every page's language.
    await evaluate(
      cdp,
      `localStorage.clear(); localStorage.setItem("tinytaps.applanguage.v1", "en"); ${stored.map(([key, value]) => `localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(JSON.stringify(value))});`).join(" ")} true`,
    );
    await open(cdp, `${base}${shot.shoot}`);
    // Set anew for every shot, since the one before it may have played in a smaller window.
    const near = shot.near ?? 1;
    const view = { width: Math.round(W / near), height: Math.round(H / near), deviceScaleFactor: 2 * near, mobile: false };
    await cdp.send("Emulation.setDeviceMetricsOverride", view);
    await untilDrawn(cdp);
    await sleep(shot.wait ?? WAIT);
    await shot.play?.(cdp);
    await evaluate(cdp, HIDE_OVERLAYS);
    await evaluate(cdp, hideAlso(shot.hide ? `${FRAME}, ${shot.hide}` : FRAME));
    await sleep(200);
    const { data } = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png" });
    const png = Buffer.from(data, "base64");
    if (!shot.close) return png;
    const { width = 1, height = 1 } = await sharp(png).metadata();
    const at = shot.close;
    if (typeof at === "number")
      return sharp(png)
        .extract(await bestCut(png, { smallest: at, biggest: at }, W / H))
        .png()
        .toBuffer();
    const [w, h] = [Math.round(width * at.size), Math.round(height * at.size)];
    const left = Math.round(Math.max(0, Math.min(at.x * width - w / 2, width - w)));
    const top = Math.round(Math.max(0, Math.min(at.y * height - h / 2, height - h)));
    return sharp(png).extract({ left, top, width: w, height: h }).png().toBuffer();
  } finally {
    await unseed();
  }
}

/**
 * Waits until the page shows itself instead of the loading paper (`.boot`, also round a line still on its way): counted
 * from the address alone, a busy machine pictured the paper, and a trail's keys fell before the child could walk.
 */
async function untilDrawn(cdp: Cdp) {
  for (let tries = 0; tries < 60; tries++) {
    if (await evaluate(cdp, `!document.querySelector(".boot, .boot-wait") && !!document.querySelector("#root > *")`)) return;
    await sleep(250);
  }
  throw new Error("still loading after 15 s");
}

/** Pictures every game of `shots`, several windows side by side. */
async function shootAll(shots: [string, Shot][]) {
  const site = await siteUrl({ url: option("url"), build: !flag("no-build") });
  const left = [...shots];
  const failed: string[] = [];
  const work = async () => {
    const { cdp, stop } = await launchChrome({ width: W, height: H, scale: 2 });
    try {
      await cdp.send("Page.enable");
      await cdp.send("Runtime.enable");
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 2, mobile: false });
      // A game that had a key pressed asks before its page is left: leave anyway.
      cdp.on("Page.javascriptDialogOpening", () => void cdp.send("Page.handleJavaScriptDialog", { accept: true }));
      // The storage belongs to an address: a plain page of the site first.
      await open(cdp, `${site.url}/impressum/`);
      for (let next = left.shift(); next; next = left.shift()) {
        const [name, shot] = next;
        try {
          await write(await shotOf(cdp, site.url, shot), name);
          console.log(`  ${name}`);
        } catch (error) {
          failed.push(name);
          console.error(`  ${name} failed: ${error instanceof Error ? error.message : error}`);
        }
      }
    } finally {
      stop();
    }
  };
  try {
    await Promise.all(Array.from({ length: Math.min(WINDOWS, shots.length) }, work));
  } finally {
    site.stop();
  }
  if (failed.length) throw new Error(`Not made: ${failed.join(", ")}`);
}

const isShot = (recipe: Recipe): recipe is Shot => "shoot" in recipe;
const sourcesOf = (recipe: Recipe) => ("grid" in recipe ? recipe.grid : "beside" in recipe ? recipe.beside : []);

const compose = (recipe: Painted | Grid | Book | Row) =>
  "painted" in recipe ? whole(recipe.painted, recipe.inset) : "grid" in recipe ? gridOf(recipe) : "cover" in recipe ? bookOf(recipe) : rowOf(recipe);

/** The made pictures on one sheet, each with its name, to look at them all at once. */
async function sheet(names: string[], file: string) {
  const [columns, w, h, label] = [5, 360, 189, 20];
  const tiles = await Promise.all(
    names.map(async (name, i) => {
      const [left, top] = [(i % columns) * (w + 6), Math.floor(i / columns) * (h + label + 4)];
      const text = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${label}"><text x="2" y="15" font-size="14" font-family="sans-serif">${name}</text></svg>`,
      );
      return [
        { input: text, left, top },
        { input: await sharp(fileOf(name)).resize(w, h).toBuffer(), left, top: top + label },
      ];
    }),
  );
  await sharp({ create: { width: columns * (w + 6), height: Math.ceil(names.length / columns) * (h + label + 4), channels: 3, background: "#fff" } })
    .composite(tiles.flat())
    .jpeg({ quality: 80 })
    .toFile(file);
}

mkdirSync(DIR, { recursive: true });
const names = shareNames(PUBLISHED_PATHS);
const unknown = names.filter((name) => !SHARE_SOURCES[name]);
if (unknown.length) throw new Error(`No recipe in tools/shareSources.ts for ${unknown.join(", ")}`);
const wanted = names.filter((name) => (filters.length ? filters.some((f) => name.includes(f)) : flag("all") || !existsSync(fileOf(name))));
console.log(`${wanted.length} of ${names.length} pictures`);
const shots = wanted.map((name): [string, Recipe] => [name, SHARE_SOURCES[name]]).filter((one): one is [string, Shot] => isShot(one[1]));
if (shots.length) await shootAll(shots);
// What is made of other share pictures comes last.
const composed = wanted.filter((name) => !isShot(SHARE_SOURCES[name]));
const usesOthers = (name: string) => sourcesOf(SHARE_SOURCES[name]).some((source) => source.startsWith("share:"));
for (const later of [false, true]) {
  for (const name of composed.filter((n) => usesOthers(n) === later)) {
    await write(await compose(SHARE_SOURCES[name] as Painted | Grid | Book | Row), name);
    console.log(`  ${name}`);
  }
}
const sheetFile = option("sheet");
if (sheetFile) {
  rmSync(sheetFile, { force: true });
  await sheet(
    wanted.filter((name) => existsSync(fileOf(name))),
    sheetFile,
  );
}
