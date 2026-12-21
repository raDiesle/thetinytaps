import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, statSync } from "node:fs";
import sharp from "sharp";
import { levelPaths } from "@/content/levelPages";
import { PICTURE_QUEUE } from "@/content/pictureQueue";
import { isPublished, PREVIEW_IMAGE, PUBLISHED_PATHS, SEO_LANGUAGES, SEO_PATHS } from "@/content/seo";
import { type AltTexts, picturesOf, SHARE_SIZE, shareName, shareNames, WAITING_PAGES } from "@/content/sharePictures";
import { SHARE_SOURCES } from "../tools/shareSources";

// Every page for search engines shows a picture of its own where its link is shared, and two or three beside its words
// (idea V-10). A new page, scene or level needs one: a recipe in tools/shareSources.ts, `bun run share <name>`, a look
// at it, and what it shows in all seven languages (src/content/share/<lang>.ts).

const DIR = "src/content/share";
const NAMES = shareNames(PUBLISHED_PATHS);
const FILES = readdirSync(DIR).filter((file) => file.endsWith(".jpg"));
/** A messenger loads the picture before it shows the link, and all of them together are part of the site. */
const MAX_KB = 170;

const ALTS: Record<string, AltTexts> = Object.fromEntries(
  await Promise.all(SEO_LANGUAGES.map(async (language) => [language, (await import(`@/content/share/${language}`)).default])),
);

describe("the pictures of shared links", () => {
  test("every page has its own, and so has every level", () => {
    const own = PUBLISHED_PATHS.flatMap((path) => [path, ...levelPaths(path)]).filter((path) => path !== "/" && !WAITING_PAGES[path]);
    const names = own.map(shareName);
    expect(new Set(names).size).toBe(names.length);
    expect(names.filter((name) => !FILES.includes(`${name}.jpg`))).toEqual([]);
    expect(existsSync(`public${PREVIEW_IMAGE.path}`)).toBe(true);
  });

  // A long story is painted over several rounds of the queue (21 December 2026: half of „Tapsi at the Children's Doctor“
  // came in the first), so it borrows the game's picture until its last one is made, and its queue's `after` gives it its own.
  test("a page borrows its game's picture only while its own are not all painted", () => {
    const painted = readdirSync("src/games/everyday/bilder");
    for (const path of Object.keys(WAITING_PAGES)) {
      expect(SEO_PATHS, path).toContain(path);
      expect(isPublished(path), `${path} can be found now: give it a recipe in tools/shareSources.ts`).toBe(false);
      const story = path.split("/").at(-2);
      if (PICTURE_QUEUE.some((picture) => picture.id.startsWith(`${story}-`))) continue;
      expect(
        painted.filter((file) => file.startsWith(`${story}-`)),
        `${path} is painted: give it a recipe in tools/shareSources.ts`,
      ).toEqual([]);
    }
  });

  test("no two pages show the same picture", async () => {
    const seen = new Map<string, string>();
    const twice: string[] = [];
    for (const name of NAMES) {
      const hash = Bun.hash(await Bun.file(`${DIR}/${name}.jpg`).arrayBuffer()).toString();
      if (seen.has(hash)) twice.push(`${name} = ${seen.get(hash)}`);
      seen.set(hash, name);
    }
    expect(twice).toEqual([]);
  });

  test("each has the size its page names and few kilobytes", async () => {
    const wrong: string[] = [];
    for (const file of FILES) {
      const { width, height } = await sharp(`${DIR}/${file}`).metadata();
      const kb = Math.round(statSync(`${DIR}/${file}`).size / 1000);
      if (width !== SHARE_SIZE.width || height !== SHARE_SIZE.height || kb > MAX_KB) wrong.push(`${file}: ${width} × ${height}, ${kb} KB`);
    }
    expect(wrong).toEqual([]);
  });

  test("the folder holds exactly the pictures the pages use, each with a recipe whose sources exist", () => {
    expect(FILES.map((file) => file.replace(".jpg", "")).sort()).toEqual([...NAMES].sort());
    expect(Object.keys(SHARE_SOURCES).filter((name) => !NAMES.includes(name))).toEqual([]);
    const missing = NAMES.flatMap((name) => {
      const recipe = SHARE_SOURCES[name];
      if (!recipe) return [`${name}: no recipe`];
      const sources =
        "painted" in recipe
          ? [recipe.painted]
          : "grid" in recipe
            ? recipe.grid
            : "cover" in recipe
              ? [recipe.cover, ...recipe.beside]
              : "row" in recipe
                ? [recipe.ground, ...recipe.row]
                : [];
      return sources
        .map((source) => (source.startsWith("share:") ? `${DIR}/${source.slice("share:".length)}.jpg` : source))
        .filter((file) => !existsSync(file))
        .map((file) => `${name}: ${file}`);
    });
    expect(missing).toEqual([]);
  });

  test("the words of every page show two or three pictures", () => {
    for (const path of PUBLISHED_PATHS) {
      const pictures = picturesOf(path);
      expect(new Set(pictures).size, path).toBe(pictures.length);
      expect(pictures.length, path).toBeGreaterThanOrEqual(2);
      expect(pictures.length, path).toBeLessThanOrEqual(3);
    }
  });
});

describe("what the pictures show", () => {
  for (const language of SEO_LANGUAGES) {
    test(`every picture is told in ${language}, each in words of its own`, () => {
      const alts = ALTS[language];
      expect(NAMES.filter((name) => !alts[name])).toEqual([]);
      expect(Object.keys(alts).filter((name) => !NAMES.includes(name))).toEqual([]);
      expect(Object.entries(alts).filter(([, alt]) => alt !== alt.trim() || alt.length > 170 || alt.length < (language === "zh" ? 6 : 15))).toEqual([]);
      const texts = Object.values(alts);
      expect(texts.filter((alt, i) => texts.indexOf(alt) !== i)).toEqual([]);
    });
  }

  test("no Latin letters in Russian, Chinese, Hindi and Arabic but a letter the picture shows", () => {
    for (const language of ["ru", "zh", "hi", "ar"]) expect(Object.entries(ALTS[language]).filter(([, alt]) => /[A-Za-z]{2,}/.test(alt))).toEqual([]);
  });

  test("none names an age", () => {
    for (const language of SEO_LANGUAGES)
      expect(Object.entries(ALTS[language]).filter(([, alt]) => /\b(ages?|years? old|Jahre|лет|años)\b/i.test(alt))).toEqual([]);
  });
});

test("the build gives every page and level its own picture and keeps all of them out of the offline copy", async () => {
  const build = await Bun.file("tools/build.ts").text();
  expect(build).toContain("linkTags(path, one.language)");
  // Written after the bundle was walked, whose files alone the service worker and the offline copy know.
  expect(build.indexOf("const built = walkOut(site)")).toBeLessThan(build.indexOf("await writeSharePictures()"));
  expect(build).toContain("writeServiceWorker(built)");
  // index.html names the home page's three, which the worker's start would otherwise take with it.
  expect(build).toContain("!file.startsWith(`${SHARE_FOLDER}/`)");
  // The app loads them only near the screen, never with the start.
  expect(await Bun.file("src/components/SeoText.tsx").text()).not.toMatch(/^import .*(SeoPictures|sharePictures)/m);
});
